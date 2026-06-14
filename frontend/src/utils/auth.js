export const decodeJwt = (token) => {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(normalized));
  } catch {
    return null;
  }
};

export const roleLabel = (role) => (role || '').replaceAll('_', ' ');

export const canManage = (role) => ['ADMIN', 'TEHSIL_OFFICER'].includes(role);
