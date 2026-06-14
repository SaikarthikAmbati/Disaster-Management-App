import { api, unwrap } from './client';

export const analyticsApi = {
  summary: () => api.get('/analytics/summary').then((res) => unwrap(res, 'analytics')),
  zone: (zone) => api.get(`/analytics/zone/${zone}`).then((res) => unwrap(res, 'analytics')),
};
