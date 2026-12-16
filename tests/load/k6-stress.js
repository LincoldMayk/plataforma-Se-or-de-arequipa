import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '15s', target: 25 },
    { duration: '30s', target: 60 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<350'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.API_URL || 'http://localhost:8000';

export default function () {
  const res = http.get(`${BASE_URL}/api/c2/recursos`);
  check(res, {
    'status es 200': (r) => r.status === 200,
    'tiempo menor a 350ms': (r) => r.timings.duration < 350,
  });
  sleep(1);
}