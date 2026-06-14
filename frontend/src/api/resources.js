import { api, unwrap } from './client';

export const resourcesApi = {
  getAll: (params) => api.get('/resources', { params }).then((res) => unwrap(res, 'resources')),
  create: (payload) => api.post('/resources', payload).then((res) => unwrap(res, 'resource')),
  update: (id, payload) => api.patch(`/resources/${id}`, payload).then((res) => unwrap(res, 'resource')),
  remove: (id) => api.delete(`/resources/${id}`).then((res) => unwrap(res)),
};
