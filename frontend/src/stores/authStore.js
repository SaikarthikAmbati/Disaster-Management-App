import { create } from 'zustand';
import { authApi } from '../api/auth';
import { decodeJwt } from '../utils/auth';

const savedToken = localStorage.getItem('disasterlink_token');
const savedUser = localStorage.getItem('disasterlink_user');

let _logoutTimer = null;

const clearLogoutTimer = () => {
  if (_logoutTimer) {
    clearTimeout(_logoutTimer);
    _logoutTimer = null;
  }
};

const scheduleAutoLogout = (token) => {
  clearLogoutTimer();
  if (!token) return;
  // handle tokens prefixed with 'Bearer '
  const rawToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
  const claims = decodeJwt(rawToken);
  if (!claims || !claims.exp) return;
  const expiresAt = claims.exp * 1000;
  const now = Date.now();
  const ms = expiresAt - now;
  if (ms <= 1) {
    // token already expired — perform immediate logout
    try {
      const store = useAuthStore.getState();
      store.logout();
      if (typeof window !== 'undefined') window.location.href = '/login';
    } catch (e) {
      console.error('Auto logout (immediate) failed', e);
    }
    return;
  }

  // clamp ms to a safe setTimeout maximum
  const MAX_TIMEOUT = 0x7fffffff; // ~24.8 days
  const timeoutMs = ms > MAX_TIMEOUT ? MAX_TIMEOUT : ms;

  // schedule logout
  _logoutTimer = setTimeout(() => {
    try {
      const store = useAuthStore.getState();
      store.logout();
      // redirect to login page so user knows they were logged out
      if (typeof window !== 'undefined') window.location.href = '/login';
    } catch (e) {
      console.error('Auto logout failed', e);
    }
  }, timeoutMs);
};

export const useAuthStore = create((set, get) => ({
  token: savedToken,
  claims: decodeJwt(savedToken),
  user: savedUser ? JSON.parse(savedUser) : null,
  loading: false,
  login: async (credentials) => {
    set({ loading: true });
    try {
      const data = await authApi.login(credentials);
      localStorage.setItem('disasterlink_token', data.token);
      localStorage.setItem('disasterlink_user', JSON.stringify(data.user));
      set({ token: data.token, claims: decodeJwt(data.token), user: data.user, loading: false });
      scheduleAutoLogout(data.token);
      return data.user;
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  hydrateUser: async () => {
    if (!get().token) return null;
    const user = await authApi.me();
    localStorage.setItem('disasterlink_user', JSON.stringify(user));
    set({ user });
    // ensure auto-logout is scheduled when hydrating
    scheduleAutoLogout(get().token);
    return user;
  },
  logout: () => {
    clearLogoutTimer();
    localStorage.removeItem('disasterlink_token');
    localStorage.removeItem('disasterlink_user');
    set({ token: null, claims: null, user: null });
  },
}));

// schedule on initialization if token exists
if (savedToken) scheduleAutoLogout(savedToken);
