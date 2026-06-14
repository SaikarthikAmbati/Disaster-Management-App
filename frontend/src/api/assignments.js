import { api, unwrap } from './client';

export const assignmentsApi = {
  getAll: () => api.get('/assignments').then((res) => unwrap(res, 'assignments')),
  create: (payload) => api.post('/assignments', payload).then((res) => unwrap(res, 'assignment')),
  updateStatus: (id, payload) => api.patch(`/assignments/${id}/status`, payload).then((res) => unwrap(res, 'assignment')),
};
