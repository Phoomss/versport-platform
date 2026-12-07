import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * k6 Load & Stress Test Template (NFR-02, NFR-06, T30)
 * Target SLA: 500 concurrent users, p95 <= 500ms, HTTP error rate < 1%.
 */
export const options = {
  stages: [
    { duration: '1m', target: 100 },
    { duration: '2m', target: 500 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<=500'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:4000';

export default function () {
  const res = http.get(`${BASE_URL}/health`);
  check(res, {
    'status is 200': (r) => r.status === 200,
  });
  sleep(1);
}
