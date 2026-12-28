// Run against a disposable, seeded local stack. Creates a new event and fixtures on each run.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { connectSocketIoLive } from './live-socket.mjs';

const base = new URL(process.env.API_BASE_URL);
assert.ok(['localhost', '127.0.0.1'].includes(base.hostname) && base.protocol === 'http:');
assert.equal(process.env.ALLOW_LOCAL_COMPETITION_TEST, '1');
const slug = 'qa-' + Date.now();
const path = '/api/v1/e/' + slug;
const publicPath = '/api/v1/public/e/' + slug;
const sockets = [];
const secrets = new Set();
function safe(value) {
  const raw = JSON.stringify(value);
  assert.ok(!raw.includes('obsOverlayToken') && !raw.includes('qrCodeToken'));
  for (const secret of secrets)
    assert.ok(!raw.includes(secret), 'Unexpected credential in response');
}
async function call(url, auth, method = 'GET', body, status = 200) {
  const response = await fetch(base.origin + url, {
    method,
    redirect: 'error',
    headers: {
      ...(auth && { authorization: 'Bearer ' + auth }),
      ...(body && { 'content-type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
  });
  const result = await response.json();
  const label = url.startsWith('/obs/') ? '/obs/overlay' : url;
  assert.equal(
    response.status,
    status,
    method + ' ' + label + ' got ' + response.status + ' ' + (result.error?.code ?? ''),
  );
  if (status === 200 && url.includes('/competition/'))
    assert.match(response.headers.get('cache-control'), /no-store/);
  return result;
}
async function login(identifier) {
  const password =
    identifier === 'superadmin' ? process.env.SEED_ADMIN_PASSWORD : process.env.SEED_STAFF_PASSWORD;
  assert.ok(password);
  const data = await call('/api/v1/auth/login', null, 'POST', { identifier, password });
  assert.ok(data.accessToken);
  return data;
}
async function join(name, body, allowed = true) {
  const socket = await connectSocketIoLive(
    base.origin.replace(/^http/, 'ws') + '/socket.io/?EIO=4&transport=websocket',
  );
  sockets.push(socket);
  const ack = await socket.emitWithAck('join:' + name, body);
  assert.equal(ack.ok, allowed);
  safe(ack);
  return socket;
}
function next(socket, name) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Missing ' + name)), 5000);
    socket.on(name, (data) => {
      clearTimeout(timer);
      resolve(data);
    });
  });
}
async function run() {
  const { accessToken: root } = await login('superadmin');
  const { accessToken: admin, user } = await login('eventadmin');
  const { accessToken: scorer } = await login('scorekeeper');
  const { accessToken: manager } = await login('teammanager');
  const event = await call(
    '/api/v1/admin/events',
    root,
    'POST',
    {
      slug,
      institutionName: 'Local QA',
      name: 'Private competition QA',
      isPublic: false,
      initialEventAdminUserId: user.id,
    },
    201,
  );
  await call('/api/v1/admin/events/' + event.id + '/status', root, 'PATCH', { status: 'active' });
  const create = (route, body) => call(path + route, admin, 'POST', body, 201);
  const teams = [];
  for (const name of ['Blue', 'Red', 'Green']) teams.push(await create('/teams', { name }));
  async function setup(name, sides) {
    const venue = await create('/venues', { name });
    const sport = await create('/sports', { name, slug: name, defaultVenueId: venue.id });
    const division = await create('/sports/' + sport.id + '/divisions', {
      name,
      format: 'round_robin',
    });
    const entries = [];
    for (const side of sides) {
      const entry = await create('/divisions/' + division.id + '/entries', {
        teamId: teams[side].id,
      });
      entries.push({ entryId: entry.id, slot: entries.length + 1 });
    }
    const match = await create('/matches', {
      divisionId: division.id,
      venueId: venue.id,
      roundNumber: 1,
      matchNumber: 1,
      entries,
    });
    assert.ok(match.obsOverlayToken);
    secrets.add(match.obsOverlayToken);
    return { sport, division, match };
  }
  const own = await setup('football', [0, 1]);
  const other = await setup('basketball', [1, 2]);
  const { membership } = await create('/memberships', {
    role: 'scorekeeper',
    username: 'scorekeeper',
    sportIds: [own.sport.id],
  });
  const teamId = teams[0].id;
  await create('/memberships', { role: 'team_manager', username: 'teammanager', teamId });
  const id = own.match.id;
  const matchPath = path + '/matches/' + id;
  const teamPath = path + '/competition/teams/';
  const skPath = path + '/competition/scorekeeper';
  await call(publicPath + '/matches', null, 'GET', undefined, 404);
  await join('event', { slug }, false);
  await call(skPath, null, 'GET', undefined, 401);
  await call(skPath, manager, 'GET', undefined, 403);
  await call(teamPath + teams[1].id, manager, 'GET', undefined, 403);
  for (const token of [manager, scorer]) {
    const list = await call(path + '/matches', token);
    safe(list);
    assert.deepEqual(
      list.map((m) => m.id),
      [id],
    );
    safe(await call(matchPath, token));
    await call('/api/v1/e/versport-demo/matches/' + id, token, 'GET', undefined, 404);
    await call(path + '/matches/' + other.match.id, token, 'GET', undefined, 404);
    const filtered = await call(path + '/matches?sportId=' + other.sport.id, token);
    assert.equal(filtered.length, 0);
    await call(matchPath + '/obs-token/rotate', token, 'POST', {}, 403);
  }
  const sk = await call(skPath, scorer);
  const team = await call(teamPath + teamId, manager);
  assert.equal(sk.profile.isPublic, false);
  for (const workspace of [sk, team]) {
    safe(workspace);
    assert.deepEqual(
      workspace.sports.map((s) => s.id),
      [own.sport.id],
    );
    assert.deepEqual(
      workspace.venues.map((v) => v.id),
      [own.match.venueId],
    );
  }
  const table = await call(path + '/divisions/' + own.division.id + '/standings', manager);
  assert.deepEqual(
    table.groups.flatMap((g) => g.rows.map((r) => r.teamId)),
    [teamId],
  );
  // The private division is now cached. A public slug in another tenant still cannot read it.
  await call(
    '/api/v1/public/e/versport-demo/divisions/' + own.division.id + '/standings',
    null,
    'GET',
    undefined,
    404,
  );
  for (const token of [scorer, manager]) {
    await call(
      path + '/divisions/' + other.division.id + '/standings',
      token,
      'GET',
      undefined,
      404,
    );
  }
  assert.equal(team.entries.length, 1);
  assert.equal(team.standings.length, 1);
  assert.deepEqual(
    team.matches.map((m) => m.id),
    [id],
  );
  assert.equal(team.teams.length, 2);
  assert.ok((await call(matchPath, admin)).obsOverlayToken);
  assert.ok((await call(matchPath, root)).obsOverlayToken);
  console.log('PASS private workspaces, direct reads, filters, role and event isolation');
  const entries = own.match.entries.map(({ entryId }, i) => ({ entryId, scoreNumeric: 2 - i }));
  const batch = (target, version) =>
    call(target + '/score/sync-batch', scorer, 'POST', {
      operations: [{ clientRequestId: randomUUID(), action: 'update_score', version, entries }],
    });
  const denied = await batch(path + '/matches/' + other.match.id, 1);
  assert.equal(denied.latestMatch, null);
  const stale = await batch(matchPath, 99);
  safe(stale);
  assert.equal(stale.latestMatch.id, id);
  const old = own.match.obsOverlayToken;
  const obs = await join('obs', { token: old });
  safe(await call('/obs/overlay/' + old));
  const obsScore = next(obs, 'match:score_updated');
  const saved = await batch(matchPath, own.match.version);
  safe(saved);
  assert.equal(saved.appliedCount, 1);
  safe(await obsScore);
  const disconnected = next(obs, '__close');
  const rotated = await call(matchPath + '/obs-token/rotate', admin, 'POST', {});
  await disconnected;
  await call('/obs/overlay/' + old, null, 'GET', undefined, 404);
  await join('obs', { token: old }, false);
  const replacement = rotated.obsOverlayToken;
  secrets.add(replacement);
  safe(await call('/obs/overlay/' + replacement));
  await call(matchPath + '/obs-token/rotate', root, 'POST', {});
  await call('/obs/overlay/' + replacement, null, 'GET', undefined, 404);
  console.log('PASS private scoring, batch reconciliation, OBS delivery, rotation and revocation');
  await call(path + '/settings', admin, 'PATCH', { isPublic: true });
  const spectator = await join('event', { slug });
  let version = saved.latestMatch.version;
  let replayInput;
  for (const [action, method, message] of [
    ['score', 'PATCH', 'match:score_updated'],
    ['submit', 'POST', 'match:status_changed'],
    ['verify', 'POST', 'match:result_verified'],
    ['officialize', 'POST', 'match:result_verified'],
  ]) {
    const scoring = action === 'score' || action === 'submit';
    const input = { version, client_request_id: randomUUID(), ...(scoring && { entries }) };
    const broadcast = next(spectator, message);
    const result = await call(matchPath + '/' + action, scoring ? scorer : admin, method, input);
    if (scoring) {
      if (action === 'score') replayInput = input;
      safe(result);
      const replay = await call(matchPath + '/' + action, scorer, method, input);
      safe(replay);
      assert.equal(replay.version, result.version);
    }
    const update = await broadcast;
    safe(update);
    assert.equal(update.matchId, id);
    version = result.version;
  }
  const published = await call(publicPath + '/matches');
  safe(published);
  assert.equal(published.find((m) => m.id === id).resultStatus, 'official');
  safe(await call(publicPath + '/divisions/' + own.division.id + '/bracket'));
  await call(path + '/memberships/' + membership.id + '/sports/' + own.sport.id, admin, 'DELETE');
  assert.equal((await call(path + '/matches', scorer)).length, 0);
  await call(matchPath, scorer, 'GET', undefined, 404);
  await call(matchPath + '/score', scorer, 'PATCH', replayInput, 403);
  assert.equal((await call(skPath, scorer)).sports.length, 0);
  const matchViewer = await join('match', { slug, matchId: id });
  await matchViewer.emitWithAck('leave:event', { eventId: event.id });
  const closed = Promise.all([next(spectator, '__close'), next(matchViewer, '__close')]);
  await call(path + '/settings', admin, 'PATCH', { isPublic: false });
  await closed;
  await call(publicPath + '/matches', null, 'GET', undefined, 404);
  await join('match', { slug, matchId: id }, false);
  await create('/memberships/' + membership.id + '/sports', { sportIds: [own.sport.id] });
  console.log('PASS unpublishing disconnects public event and match subscribers');
  console.log('PASS assignment revocation blocks list, detail, metadata and previous replay');
  console.log(
    'PASS save, submit, replay, verification, official public result and live subscriber',
    slug,
  );
}
try {
  await run();
} finally {
  for (const socket of sockets) socket.close();
}
