import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = 'http://localhost:8000/api/v1';
const REQUEST_TIMEOUT_MS = 10000;

// ---------------------------------------------------------------------------
// Error helpers
// ---------------------------------------------------------------------------

/**
 * Extract a human-readable message from any backend error shape:
 *   { error: { code, message, details } }   ← our custom handler
 *   { detail: '...' }                        ← DRF default
 *   { field: ['msg', ...], ... }             ← DRF validation (non-wrapped)
 */
const extractErrorMessage = (json) => {
  // Our standardised format
  if (json?.error) {
    const { code, message, details } = json.error;

    // Validation errors — pull the first field-level message out of `details`
    if (code === 'VALIDATION_ERROR' && details) {
      for (const [field, msgs] of Object.entries(details)) {
        if (field === 'detail') continue;
        const msg = Array.isArray(msgs) ? msgs[0] : msgs;
        if (msg) return String(msg);
      }
    }

    return message || 'An error occurred';
  }

  // DRF default `{ detail: '...' }`
  if (json?.detail) return String(json.detail);

  // Bare DRF validation dict `{ email: ['...'], password: ['...'] }`
  if (json && typeof json === 'object') {
    const first = Object.values(json)[0];
    if (first) return String(Array.isArray(first) ? first[0] : first);
  }

  return 'Something went wrong';
};

/**
 * Build a typed Error with extra metadata so the UI can
 * render different styles for different failure modes.
 */
const makeError = (message, { code = 'API_ERROR', isNetwork = false, statusCode = null } = {}) => {
  const err = new Error(message);
  err.code = code;
  err.isNetworkError = isNetwork;
  err.statusCode = statusCode;
  return err;
};

// ---------------------------------------------------------------------------
// Token storage
// ---------------------------------------------------------------------------
export const saveTokens = async (accessToken, refreshToken) => {
  await SecureStore.setItemAsync('access_token', accessToken);
  await SecureStore.setItemAsync('refresh_token', refreshToken);
};

export const getAccessToken = () => SecureStore.getItemAsync('access_token');
export const getRefreshToken = () => SecureStore.getItemAsync('refresh_token');

export const clearTokens = async () => {
  await SecureStore.deleteItemAsync('access_token');
  await SecureStore.deleteItemAsync('refresh_token');
};

// ---------------------------------------------------------------------------
// Session-expiry callback
// AuthContext registers this so the API layer can trigger a logout
// when the refresh token itself is expired/invalid.
// ---------------------------------------------------------------------------
let _onSessionExpired = null;

export const setSessionExpiredHandler = (handler) => {
  _onSessionExpired = handler;
};

// ---------------------------------------------------------------------------
// Token refresh
// simplejwt's TokenRefreshView uses `access` / `refresh` keys
// and rotates the refresh token (ROTATE_REFRESH_TOKENS = True)
// ---------------------------------------------------------------------------
let _isRefreshing = false;

const refreshAccessToken = async () => {
  if (_isRefreshing) return false;
  _isRefreshing = true;

  try {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) return false;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response;
    try {
      response = await fetch(`${API_BASE_URL}/auth/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) return false;

    const json = await response.json();
    await saveTokens(json.access, json.refresh);
    return true;
  } catch {
    return false;
  } finally {
    _isRefreshing = false;
  }
};

// ---------------------------------------------------------------------------
// Core request helper
// ---------------------------------------------------------------------------
const request = async (method, endpoint, data = null, requiresAuth = true) => {
  const headers = { 'Content-Type': 'application/json' };

  if (requiresAuth) {
    const token = await getAccessToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const config = { method, headers };
  if (data) config.body = JSON.stringify(data);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, { ...config, signal: controller.signal });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw makeError('Request timed out. Please check your connection and try again.', { isNetwork: true });
    }
    throw makeError('No internet connection. Please check your network and try again.', { isNetwork: true });
  } finally {
    clearTimeout(timeoutId);
  }

  // On 401, attempt a token refresh and retry once
  if (response.status === 401 && requiresAuth) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      const newToken = await getAccessToken();
      headers['Authorization'] = `Bearer ${newToken}`;
      response = await fetch(`${API_BASE_URL}${endpoint}`, { ...config, headers });
    } else {
      // Refresh token also expired — end the session
      await clearTokens();
      if (_onSessionExpired) _onSessionExpired();
      throw new Error('SESSION_EXPIRED');
    }
  }

  let json;
  try {
    json = await response.json();
  } catch {
    json = {};
  }

  if (!response.ok) {
    throw makeError(extractErrorMessage(json), {
      code: json?.error?.code,
      statusCode: response.status,
    });
  }

  return json;
};

// ---------------------------------------------------------------------------
// Groups API
// ---------------------------------------------------------------------------
export const groupsAPI = {
  list: () => request('GET', '/groups/'),
  get: (id) => request('GET', `/groups/${id}/`),
};

// ---------------------------------------------------------------------------
// Members API
// ---------------------------------------------------------------------------
export const membersAPI = {
  /** List members; optionally filter by group id or status */
  list: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v != null))
    ).toString();
    return request('GET', `/members/${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request('GET', `/members/${id}/`),
};

// ---------------------------------------------------------------------------
// Attendance API
// ---------------------------------------------------------------------------
export const attendanceAPI = {
  /** Mark attendance for all members in a group on a given date */
  mark: (data) => request('POST', '/attendance/mark/', data),

  /** List attendance reports; filter by group */
  listReports: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v != null))
    ).toString();
    return request('GET', `/attendance-reports/${qs ? `?${qs}` : ''}`);
  },

  /** Get a single attendance report by id */
  getReport: (id) => request('GET', `/attendance-reports/${id}/`),

  /** List individual attendance records; filter by group, date, service_type */
  listRecords: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v != null))
    ).toString();
    return request('GET', `/attendance/${qs ? `?${qs}` : ''}`);
  },

  /** Members absent from the most recent meeting for a group */
  getMissing: (groupId) => request('GET', `/attendance/missing/?group=${groupId}`),
};

// ---------------------------------------------------------------------------
// Follow-ups API
// ---------------------------------------------------------------------------
export const followupsAPI = {
  /** List follow-ups; filter by group, status, member */
  list: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v != null))
    ).toString();
    return request('GET', `/followups/${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request('GET', `/followups/${id}/`),
  create: (data) => request('POST', '/followups/', data),
  update: (id, data) => request('PATCH', `/followups/${id}/`, data),
  complete: (id, data) => request('POST', `/followups/${id}/complete/`, data),
  delete: (id) => request('DELETE', `/followups/${id}/`),
};

// ---------------------------------------------------------------------------
// Auth API
// ---------------------------------------------------------------------------
export const authAPI = {
  login: (email, password) =>
    request('POST', '/auth/login/', { email, password }, false),

  me: () => request('GET', '/auth/me/'),

  forgotPassword: (email) =>
    request('POST', '/auth/forgot-password/', { email }, false),

  verifyOTP: (email, otp) =>
    request('POST', '/auth/verify-otp/', { email, otp }, false),

  resetPassword: (email, otp, new_password) =>
    request('POST', '/auth/reset-password/', { email, otp, new_password }, false),
};
