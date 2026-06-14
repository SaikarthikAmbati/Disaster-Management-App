import { api, unwrap } from './client';

export const incidentsApi = {
  getAll: (params) => api.get('/incidents', { params }).then((res) => unwrap(res, 'incidents')),
  getById: (id) => api.get(`/incidents/${id}`).then((res) => unwrap(res, 'incident')),
  create: (payload) => api.post('/incidents', payload).then((res) => unwrap(res, 'incident')),
  createPublic: (payload) => api.post('/incidents/public', payload).then((res) => unwrap(res, 'incident')),
  update: (id, payload) => api.patch(`/incidents/${id}`, payload).then((res) => unwrap(res, 'incident')),
  remove: (id) => api.delete(`/incidents/${id}`).then((res) => unwrap(res)),
};
