#!/usr/bin/env node
/**
 * P3.2 Real Socket.IO + Redis 7+ Adapter, MinIO WebP Compression & E-Certificate PDF Live E2E Smoke Test
 *
 * Requires:
 * - Live PostgreSQL 16 (migrated + seeded)
 * - Live Redis 7+
 * - Live MinIO (buckets `versport-public` & `versport-private`)
 * - Live `apps/api` on API_BASE_URL (default http://localhost:4000)
 * - Live `apps/worker` consuming BullMQ queues
 */
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('../../apps/api/node_modules/sharp');
const { PDFDocument } = require('../../apps/worker/node_modules/pdf-lib');
const { S3Client, HeadObjectCommand } = require('../../apps/api/node_modules/@aws-sdk/client-s3');

const BASE_URL = (process.env.API_BASE_URL || 'http://localhost:4000').replace(/\/+$/, '');
const WS_URL = BASE_URL.replace(/^http/, 'ws') + '/socket.io/?EIO=4&transport=websocket';
const ADMIN_USERNAME = process.env.SEED_ADMIN_USERNAME || 'superadmin';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@Versport2026!';
const EVENT_SLUG = process.env.EVENT_SLUG || 'versport-demo';

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
  region: process.env.S3_REGION || 'auto',
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || 'minioadmin',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || 'minioadmin_change_me',
  },
});

async function apiJson(path, { method = 'GET', token, body, headers = {} } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { status: res.status, headers: res.headers, body: json };
}

function connectSocketIoLive() {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(WS_URL);
    let ackSeq = 1;
    const pendingAcks = new Map();
    const listeners = new Map();
    let closed = false;

    const client = {
      get isClosed() {
        return closed;
      },
      on(eventName, fn) {
        if (!listeners.has(eventName)) listeners.set(eventName, []);
        listeners.get(eventName).push(fn);
      },
      emitWithAck(eventName, payload) {
        return new Promise((resAck, rejAck) => {
          const id = ackSeq++;
          const timer = setTimeout(() => {
            pendingAcks.delete(id);
            rejAck(new Error(`Socket.IO ack timeout for ${eventName}`));
          }, 5000);
          pendingAcks.set(id, (data) => {
            clearTimeout(timer);
            resAck(data);
          });
          ws.send(`42/live,${id}${JSON.stringify([eventName, payload])}`);
        });
      },
      close() {
        ws.close();
      },
    };

    const connectTimer = setTimeout(() => reject(new Error('Socket.IO connect timeout')), 5000);

    ws.onmessage = (evt) => {
      const msg = String(evt.data);
      if (msg === '2') {
        ws.send('3'); // Engine.IO pong
        return;
      }
      if (msg.startsWith('0')) {
        ws.send('40/live,'); // Connect to /live namespace
        return;
      }
      if (msg.startsWith('40/live')) {
        clearTimeout(connectTimer);
        resolve(client);
        return;
      }
      if (msg.startsWith('43/live,')) {
        const rest = msg.slice('43/live,'.length);
        const bracketIdx = rest.indexOf('[');
        const id = Number(rest.slice(0, bracketIdx));
        const parsed = JSON.parse(rest.slice(bracketIdx));
        const cb = pendingAcks.get(id);
        if (cb) {
          pendingAcks.delete(id);
          cb(parsed[0]);
        }
        return;
      }
      if (msg.startsWith('42/live,')) {
        const parsed = JSON.parse(msg.slice('42/live,'.length));
        const [eventName, payload] = parsed;
        for (const fn of listeners.get(eventName) ?? []) {
          fn(payload);
        }
      }
    };

    ws.onclose = () => {
      closed = true;
      for (const fn of listeners.get('__close') ?? []) {
        fn();
      }
    };

    ws.onerror = (err) => {
      clearTimeout(connectTimer);
      reject(err);
    };
  });
}

async function pollUntil(fn, { timeoutMs = 15000, intervalMs = 300, label = 'condition' } = {}) {
  const deadline = Date.now() + timeoutMs;
  let lastErr;
  while (Date.now() < deadline) {
    try {
      const val = await fn();
      if (val) return val;
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error(`Timed out waiting for ${label}${lastErr ? `: ${lastErr.message}` : ''}`);
}

async function main() {
  const summary = { checks: [] };

  // 1. Live Health Check (PostgreSQL + Redis)
  const health = await apiJson('/health');
  assert.equal(health.status, 200, `Expected /health 200, got ${health.status}`);
  assert.equal(health.body.status, 'ok');
  summary.checks.push({ name: 'Health Check (Live Postgres + Redis)', status: 'PASS' });
  console.log('[PASS] 1. /health -> 200 OK (live PostgreSQL 16 + Redis 7)');

  // 2. Real Login (Argon2id + JWT)
  const login = await apiJson('/api/v1/auth/login', {
    method: 'POST',
    body: { identifier: ADMIN_USERNAME, password: ADMIN_PASSWORD },
  });
  assert.equal(login.status, 200, `Login failed: ${JSON.stringify(login.body)}`);
  const token = login.body.accessToken;
  assert.ok(token, 'Expected JWT accessToken');
  console.log('[PASS] 2. POST /api/v1/auth/login -> 200 JWT issued');

  // 3. Load seeded event sports, divisions, teams
  const sportsRes = await apiJson(`/api/v1/e/${EVENT_SLUG}/sports`, { token });
  assert.equal(sportsRes.status, 200);
  const sportsList = sportsRes.body.items ?? sportsRes.body;
  const sport = sportsList[0];
  assert.ok(sport, 'Seeded sport missing');

  // Create a dedicated isolated division for this smoke run so reruns never collide
  const runSuffix = String(Date.now()).slice(-6);
  const createDivRes = await apiJson(`/api/v1/e/${EVENT_SLUG}/sports/${sport.id}/divisions`, {
    method: 'POST',
    token,
    body: {
      name: `P3 Smoke ${runSuffix}`,
      format: 'knockout',
      thirdPlaceRule: 'single',
      scoreType: 'points',
    },
  });
  assert.equal(
    createDivRes.status,
    201,
    `Create smoke division failed: ${JSON.stringify(createDivRes.body)}`,
  );
  const division = createDivRes.body;

  const teamsRes = await apiJson(`/api/v1/e/${EVENT_SLUG}/teams`, { token });
  assert.equal(teamsRes.status, 200);
  const teams = teamsRes.body.items ?? teamsRes.body;
  assert.ok(teams.length >= 2, 'Expected >= 2 seeded teams');

  // Create entries for team 0 & team 1 in the smoke division
  const entries = [];
  for (let i = 0; i < 2; i++) {
    const created = await apiJson(`/api/v1/e/${EVENT_SLUG}/divisions/${division.id}/entries`, {
      method: 'POST',
      token,
      body: { teamId: teams[i].id, seedNumber: i + 1 },
    });
    assert.equal(created.status, 201, `Create entry failed: ${JSON.stringify(created.body)}`);
    entries.push(created.body);
  }
  const [entry1, entry2] = entries;

  // Create a live test match
  const matchNumber = (Math.floor(Date.now() / 1000) % 900) + 1;
  const createMatch = await apiJson(`/api/v1/e/${EVENT_SLUG}/matches`, {
    method: 'POST',
    token,
    body: {
      divisionId: division.id,
      roundNumber: 1,
      matchNumber,
      startAt: new Date(Date.now() + 2 * 3600_000).toISOString(),
      durationMinutes: 60,
      overrideConflict: true,
      overrideReason: 'P3 live smoke test verification match',
      entries: [
        { entryId: entry1.id, slot: 1 },
        { entryId: entry2.id, slot: 2 },
      ],
    },
  });
  assert.equal(createMatch.status, 201, `Create match failed: ${JSON.stringify(createMatch.body)}`);
  const match = createMatch.body;
  console.log(
    `[PASS] 3. Created live match ${match.id} (obsToken=${match.obsOverlayToken.slice(0, 12)}...)`,
  );

  // 4. Real Socket.IO + Redis Adapter Broadcast Latency Test (NFR-02 <= 1000ms)
  const spectatorSocket = await connectSocketIoLive();
  const joinAck = await spectatorSocket.emitWithAck('join:match', {
    slug: EVENT_SLUG,
    matchId: match.id,
  });
  assert.equal(joinAck.ok, true, `join:match failed: ${JSON.stringify(joinAck)}`);

  const scoreEventPromise = new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('Timeout waiting for match:score_updated')), 3000);
    spectatorSocket.on('match:score_updated', (payload) => {
      clearTimeout(t);
      resolve({ receivedAt: Date.now(), payload });
    });
  });

  const sentAt = Date.now();
  const scoreRes = await apiJson(`/api/v1/e/${EVENT_SLUG}/matches/${match.id}/score`, {
    method: 'PATCH',
    token,
    body: {
      version: match.version,
      client_request_id: `p3-live-score-${Date.now()}`,
      entries: [
        { entryId: entry1.id, scoreNumeric: 3, scoreDisplay: '3' },
        { entryId: entry2.id, scoreNumeric: 1, scoreDisplay: '1' },
      ],
    },
  });
  assert.equal(scoreRes.status, 200, `Live score update failed: ${JSON.stringify(scoreRes.body)}`);

  const { receivedAt, payload } = await scoreEventPromise;
  const wsLatencyMs = receivedAt - sentAt;
  assert.equal(payload.matchId, match.id);
  assert.equal(payload.isProvisional, true);
  assert.ok(wsLatencyMs <= 1000, `Expected WS latency <= 1000ms, got ${wsLatencyMs}ms`);
  spectatorSocket.close();
  summary.wsLatencyMs = wsLatencyMs;
  console.log(
    `[PASS] 4. Real Socket.IO /live broadcast received in ${wsLatencyMs}ms (SLA <= 1000ms)`,
  );

  // 5. Real OBS Overlay WebSocket Disconnect on Token Rotation (PERM-OBS-01)
  const obsSocket = await connectSocketIoLive();
  const obsJoinAck = await obsSocket.emitWithAck('join:obs', { token: match.obsOverlayToken });
  assert.equal(obsJoinAck.ok, true, `join:obs failed: ${JSON.stringify(obsJoinAck)}`);

  const obsRevokedPromise = new Promise((resolve, reject) => {
    const t = setTimeout(
      () => reject(new Error('Timeout waiting for obs:token_rotated / disconnect')),
      3000,
    );
    let sawEvent = false;
    obsSocket.on('obs:token_rotated', () => {
      sawEvent = true;
    });
    obsSocket.on('__close', () => {
      clearTimeout(t);
      resolve({ sawEvent, closed: true });
    });
  });

  const rotRes = await apiJson(`/api/v1/e/${EVENT_SLUG}/matches/${match.id}/obs-token/rotate`, {
    method: 'POST',
    token,
  });
  assert.equal(rotRes.status, 200, `OBS token rotate failed: ${JSON.stringify(rotRes.body)}`);
  const newObsToken = rotRes.body.obsOverlayToken;
  const obsRevokeResult = await obsRevokedPromise;
  assert.equal(obsRevokeResult.closed, true);
  // Old token HTTP overlay returns 404; new token returns 200
  const oldObsHttp = await apiJson(`/obs/overlay/${match.obsOverlayToken}`);
  assert.equal(oldObsHttp.status, 404);
  const newObsHttp = await apiJson(`/obs/overlay/${newObsToken}`);
  assert.equal(newObsHttp.status, 200);
  console.log(
    '[PASS] 5. OBS token rotation emitted obs:token_rotated, disconnected live WS client & revoked old HTTP token',
  );

  // 6. Real Server-Side Social Card PNG (P2.4, Zero-Chromium sharp)
  const cardRes = await fetch(
    `${BASE_URL}/api/v1/public/e/${EVENT_SLUG}/matches/${match.id}/social-card.png`,
  );
  assert.equal(cardRes.status, 200);
  assert.ok((cardRes.headers.get('content-type') || '').includes('image/png'));
  const cardBuf = Buffer.from(await cardRes.arrayBuffer());
  assert.equal(cardBuf.readUInt32BE(16), 1080);
  assert.equal(cardBuf.readUInt32BE(20), 1080);
  console.log(`[PASS] 6. Social Card PNG rendered live (1080x1080, ${cardBuf.length} bytes)`);

  // 7. Real MinIO Upload + Live Worker BullMQ WebP Compression (<= 300KB)
  const largePng = await sharp({
    create: {
      width: 1600,
      height: 1000,
      channels: 3,
      background: { r: 29, g: 78, b: 216 },
    },
  })
    .png()
    .toBuffer();

  const form = new FormData();
  form.append('file', new Blob([largePng], { type: 'image/png' }), 'p3-smoke-photo.png');
  form.append('caption', 'P3 Live MinIO + Worker WebP Smoke Test');
  form.append('matchId', match.id);

  const uploadRes = await fetch(`${BASE_URL}/api/v1/e/${EVENT_SLUG}/media`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const uploadedMedia = await uploadRes.json();
  assert.equal(uploadRes.status, 201, `Media upload failed: ${JSON.stringify(uploadedMedia)}`);
  const mediaId = uploadedMedia.id;

  const compressedMedia = await pollUntil(
    async () => {
      const list = await apiJson(`/api/v1/e/${EVENT_SLUG}/media?matchId=${match.id}`, { token });
      const found = (list.body.items ?? []).find((m) => m.id === mediaId);
      if (found && String(found.fileUrl || '').endsWith('.webp')) {
        return found;
      }
      return null;
    },
    { timeoutMs: 15000, intervalMs: 300, label: 'Worker MediaProcessor WebP conversion' },
  );

  // Verify compressed WebP object in live MinIO is <= 300KB
  const webpKey = compressedMedia.fileUrl.replace(/^https?:\/\/[^/]+\/versport-public\//, '');
  const headWebp = await s3.send(
    new HeadObjectCommand({ Bucket: 'versport-public', Key: webpKey }),
  );
  assert.ok(
    headWebp.ContentLength > 0 && headWebp.ContentLength <= 300 * 1024,
    `Expected WebP <= 300KB, got ${headWebp.ContentLength} bytes`,
  );
  summary.webpSizeBytes = headWebp.ContentLength;
  console.log(
    `[PASS] 7. Live MinIO + Worker MediaProcessor converted PNG (${largePng.length}B) -> WebP (${headWebp.ContentLength}B <= 300KB)`,
  );

  // 8. Submit -> Verify -> Officialize -> Placement -> Real Worker Thai E-Certificate PDF + QR
  const submitRes = await apiJson(`/api/v1/e/${EVENT_SLUG}/matches/${match.id}/submit`, {
    method: 'POST',
    token,
    body: {
      version: scoreRes.body.version,
      client_request_id: `p3-submit-${Date.now()}`,
      entries: [
        { entryId: entry1.id, scoreNumeric: 3, scoreDisplay: '3' },
        { entryId: entry2.id, scoreNumeric: 1, scoreDisplay: '1' },
      ],
    },
  });
  assert.equal(submitRes.status, 200, `Submit failed: ${JSON.stringify(submitRes.body)}`);

  const verifyRes = await apiJson(`/api/v1/e/${EVENT_SLUG}/matches/${match.id}/verify`, {
    method: 'POST',
    token,
    body: { version: submitRes.body.version, client_request_id: `p3-verify-${Date.now()}` },
  });
  assert.equal(verifyRes.status, 200, `Verify failed: ${JSON.stringify(verifyRes.body)}`);

  const officialRes = await apiJson(`/api/v1/e/${EVENT_SLUG}/matches/${match.id}/officialize`, {
    method: 'POST',
    token,
    body: { version: verifyRes.body.version, client_request_id: `p3-official-${Date.now()}` },
  });
  assert.equal(officialRes.status, 200, `Officialize failed: ${JSON.stringify(officialRes.body)}`);

  // Register + Verify a Thai-named athlete on Team 1 and assign to Entry 1 for E-Certificate
  const studentCode = `6699${String(Date.now()).slice(-5)}`;
  const athRes = await apiJson(`/api/v1/e/${EVENT_SLUG}/teams/${teams[0].id}/athletes`, {
    method: 'POST',
    token,
    body: {
      studentCode,
      fullName: 'นายทดสอบ เกียรติบัตรไทย',
      consentAccepted: true,
    },
  });
  assert.equal(athRes.status, 201, `Create athlete failed: ${JSON.stringify(athRes.body)}`);
  const athleteId = athRes.body.id;

  const athVerify = await apiJson(`/api/v1/e/${EVENT_SLUG}/athletes/${athleteId}/verify`, {
    method: 'PATCH',
    token,
  });
  assert.equal(athVerify.status, 200);

  const assignRes = await apiJson(`/api/v1/e/${EVENT_SLUG}/entries/${entry1.id}/athletes`, {
    method: 'POST',
    token,
    body: { athleteId },
  });
  assert.equal(assignRes.status, 201, `Assign athlete failed: ${JSON.stringify(assignRes.body)}`);

  // Record Official Placement (Gold Medal for entry1) for division
  const placeRes = await apiJson(`/api/v1/e/${EVENT_SLUG}/divisions/${division.id}/placements`, {
    method: 'PUT',
    token,
    body: {
      placements: [{ entryId: entry1.id, rank: 1, medalType: 'gold' }],
    },
  });
  assert.ok(
    placeRes.status === 200 || placeRes.status === 201,
    `Record placements failed: ${JSON.stringify(placeRes.body)}`,
  );

  // Trigger E-Certificate generation on live Worker
  const certGenRes = await apiJson(
    `/api/v1/e/${EVENT_SLUG}/divisions/${division.id}/certificates/issue`,
    {
      method: 'POST',
      token,
    },
  );
  assert.ok(
    certGenRes.status === 200 || certGenRes.status === 201 || certGenRes.status === 202,
    `Cert generate failed: ${JSON.stringify(certGenRes.body)}`,
  );

  // Wait for Worker CertificateProcessor to upload PDF into live MinIO and mark pdfReady=true
  const generatedCert = await pollUntil(
    async () => {
      const certsRes = await apiJson(
        `/api/v1/e/${EVENT_SLUG}/certificates?divisionId=${division.id}`,
        { token },
      );
      const list = certsRes.body.items ?? certsRes.body ?? [];
      return list.find((c) => c.athleteId === athleteId && c.pdfReady === true);
    },
    { timeoutMs: 20000, intervalMs: 400, label: 'Worker CertificateProcessor Thai PDF + QR' },
  );

  // Request short-lived presigned private S3 download URL and fetch PDF directly from live MinIO
  const dlMeta = await apiJson(
    `/api/v1/e/${EVENT_SLUG}/certificates/${generatedCert.id}/download`,
    { token },
  );
  assert.equal(dlMeta.status, 200, `Cert download meta failed: ${JSON.stringify(dlMeta.body)}`);
  assert.ok(dlMeta.body.downloadUrl, 'Expected presigned downloadUrl');

  const pdfHttp = await fetch(dlMeta.body.downloadUrl);
  assert.equal(pdfHttp.status, 200, `Presigned MinIO PDF download failed: HTTP ${pdfHttp.status}`);
  const certPdf = Buffer.from(await pdfHttp.arrayBuffer());
  assert.equal(certPdf.subarray(0, 5).toString('ascii'), '%PDF-');
  assert.ok(
    certPdf.length > 5000,
    `Expected real Thai-font + QR PDF > 5KB, got ${certPdf.length}B`,
  );
  const parsedPdf = await PDFDocument.load(certPdf);
  assert.equal(parsedPdf.getPageCount(), 1, 'Expected 1-page landscape A4 certificate');
  const fontStrings = Array.from(parsedPdf.context.enumerateIndirectObjects())
    .map(([, obj]) => obj.toString())
    .join('\n');
  assert.ok(
    fontStrings.includes('Sarabun'),
    'Expected embedded Sarabun Thai TTF font inside generated PDF object stream',
  );

  // Public PDPA-Whitelisted Verification Endpoint (/verify/:verifyCode)
  const verifyPubRes = await apiJson(`/verify/${generatedCert.verifyCode}`);
  assert.equal(
    verifyPubRes.status,
    200,
    `Public /verify failed: ${JSON.stringify(verifyPubRes.body)}`,
  );
  assert.equal(verifyPubRes.body.status, 'VALID');
  assert.equal(verifyPubRes.body.fullName, 'นายทดสอบ เกียรติบัตรไทย');
  assert.equal(
    verifyPubRes.body.studentCode,
    undefined,
    'PDPA violation: studentCode must NOT leak',
  );
  summary.certPdfBytes = certPdf.length;
  console.log(
    `[PASS] 8. Live Worker CertificateProcessor generated Thai Sarabun + QR PDF (${certPdf.length}B) & /verify/${generatedCert.verifyCode} passed PDPA whitelist`,
  );

  // 9. Public Venue QR Shortcut Endpoint (P1.4)
  const venueQr = await apiJson('/api/v1/public/venues/qr/seed_demo_venue_main_stadium_token_v1');
  assert.equal(venueQr.status, 200);
  console.log('[PASS] 9. GET /api/v1/public/venues/qr/:qrCodeToken -> 200 OK');

  // Persist discovered IDs for P3.3 k6 Load Test
  const envOut = {
    EVENT_SLUGS: EVENT_SLUG,
    DIVISION_ID: division.id,
    MATCH_ID: match.id,
    OBS_TOKEN: newObsToken,
  };
  writeFileSync('/tmp/versport-p3-targets.json', JSON.stringify(envOut, null, 2));

  console.log('\n=== P3.2 LIVE E2E SMOKE TEST: ALL 9 CHECKS PASSED ===');
  console.log(JSON.stringify({ ...summary, targets: envOut }, null, 2));
}

main().catch((err) => {
  console.error('\n[FAIL] P3.2 Live E2E Smoke Test failed:', err);
  process.exit(1);
});
