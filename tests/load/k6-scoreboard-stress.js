import http from 'k6/http';
import { check, group, sleep } from 'k6';

/**
 * k6 Load & Stress Test — Versport Backend (NFR-02, NFR-06, T30)
 *
 * Target Production SLA:
 * - 500 Concurrent Virtual Users across 5 Active Events & 20 Live Matches
 * - REST p95 <= 500ms, p99 <= 1000ms
 * - HTTP Error Rate < 1%
 *
 * Usage:
 *   API_BASE_URL=http://localhost:4000 \
 *   EVENT_SLUGS=su-games-2026,cu-open-2026 \
 *   DIVISION_ID=<uuid> MATCH_ID=<uuid> OBS_TOKEN=<256-bit-token> \
 *   k6 run tests/load/k6-scoreboard-stress.js
 */
const FAST_PROFILE = __ENV.K6_PROFILE === 'fast';

export const options = {
  scenarios: {
    public_spectators: {
      executor: 'ramping-vus',
      startVUs: 20,
      stages: FAST_PROFILE
        ? [
            { duration: '10s', target: 150 },
            { duration: '15s', target: 450 },
            { duration: '15s', target: 450 },
            { duration: '5s', target: 0 },
          ]
        : [
            { duration: '1m', target: 150 },
            { duration: '2m', target: 450 },
            { duration: '2m', target: 450 },
            { duration: '1m', target: 0 },
          ],
      exec: 'spectatorFlow',
    },
    obs_broadcast_pollers: {
      executor: 'constant-vus',
      vus: 50,
      duration: FAST_PROFILE ? '45s' : '6m',
      exec: 'obsOverlayFlow',
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<=500', 'p(99)<=1000'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

const BASE_URL = (__ENV.API_BASE_URL || 'http://localhost:4000').replace(/\/+$/, '');
const EVENT_SLUGS = (__ENV.EVENT_SLUGS || 'su-games-2026')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const DIVISION_ID = __ENV.DIVISION_ID || '';
const MATCH_ID = __ENV.MATCH_ID || '';
const OBS_TOKEN = __ENV.OBS_TOKEN || '';

export function spectatorFlow() {
  const slug = EVENT_SLUGS[__VU % EVENT_SLUGS.length];

  group('Health & Public Event Profile', () => {
    const health = http.get(`${BASE_URL}/health`, { tags: { endpoint: 'health' } });
    check(health, { 'health 200': (r) => r.status === 200 });

    const profile = http.get(`${BASE_URL}/api/v1/public/e/${slug}`, {
      tags: { endpoint: 'public_event' },
    });
    check(profile, {
      'event profile 200 or 404': (r) => r.status === 200 || r.status === 404,
    });
  });

  group('Scoreboard Hot Reads (Medals, Matches, Tickers, News)', () => {
    const responses = http.batch([
      ['GET', `${BASE_URL}/api/v1/public/e/${slug}/medals`, null, { tags: { endpoint: 'medals' } }],
      [
        'GET',
        `${BASE_URL}/api/v1/public/e/${slug}/matches`,
        null,
        { tags: { endpoint: 'matches' } },
      ],
      [
        'GET',
        `${BASE_URL}/api/v1/public/e/${slug}/tickers`,
        null,
        { tags: { endpoint: 'tickers' } },
      ],
      ['GET', `${BASE_URL}/api/v1/public/e/${slug}/news`, null, { tags: { endpoint: 'news' } }],
    ]);

    for (const res of responses) {
      check(res, {
        'hot read not 5xx': (r) => r.status < 500,
      });
    }
  });

  if (DIVISION_ID) {
    group('Division Bracket & Standings', () => {
      const [bracket, standings] = http.batch([
        [
          'GET',
          `${BASE_URL}/api/v1/public/e/${slug}/divisions/${DIVISION_ID}/bracket`,
          null,
          { tags: { endpoint: 'bracket' } },
        ],
        [
          'GET',
          `${BASE_URL}/api/v1/public/e/${slug}/divisions/${DIVISION_ID}/standings`,
          null,
          { tags: { endpoint: 'standings' } },
        ],
      ]);
      check(bracket, { 'bracket < 500': (r) => r.status < 500 });
      check(standings, { 'standings < 500': (r) => r.status < 500 });
    });
  }

  if (MATCH_ID) {
    group('Live Match REST Polling Fallback', () => {
      const live = http.get(`${BASE_URL}/api/v1/public/e/${slug}/matches/${MATCH_ID}/live`, {
        tags: { endpoint: 'match_live' },
      });
      check(live, { 'live match < 500': (r) => r.status < 500 });
    });
  }

  sleep(1);
}

export function obsOverlayFlow() {
  if (!OBS_TOKEN) {
    const res = http.get(`${BASE_URL}/health`, { tags: { endpoint: 'obs_idle_health' } });
    check(res, { 'health 200': (r) => r.status === 200 });
    sleep(2);
    return;
  }

  const res = http.get(`${BASE_URL}/obs/overlay/${OBS_TOKEN}`, {
    tags: { endpoint: 'obs_overlay' },
  });
  check(res, {
    'obs overlay 200': (r) => r.status === 200,
    'obs frame-ancestors header present': (r) =>
      String(r.headers['Content-Security-Policy'] || '').includes('frame-ancestors *'),
  });
  sleep(1);
}
