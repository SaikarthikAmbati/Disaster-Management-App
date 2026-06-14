import { api, unwrap } from './client';

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((res) => unwrap(res)),
  me: () => api.get('/auth/me').then((res) => unwrap(res, 'user')),
};
