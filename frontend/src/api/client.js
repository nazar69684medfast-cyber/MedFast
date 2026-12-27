import axios from 'axios';
import {
  getAccessToken,
  setAccessToken,
  getRefreshToken,
  setRefreshToken,
  clearTokens,
} from '../auth/tokenStorage';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const api = axios.create({ baseURL });

// Attach the access token to every request.
api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Turn a backend error (ResponseWrapper.error) into a flat, predictable shape.
export function normalizeError(error) {
  const resp = error.response;
  const err = resp && resp.data && resp.data.error;
  return {
    status: resp ? resp.status : undefined,
    message: (err && err.message) || error.message || 'Something went wrong',
    code: err && err.errorCode,
    fieldErrors: (err && err.validationErrors) || [],
    original: error,
  };
}

// Single-flight refresh: concurrent 401s share one refresh call.
let refreshPromise = null;

async function refreshTokens() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error('No refresh token');
  // Bare axios call so it does not go through these interceptors.
  const res = await axios.post(`${baseURL}/auth/refresh`, { refreshToken });
  const data = res.data && res.data.data ? res.data.data : res.data;
  setAccessToken(data.accessToken);
  setRefreshToken(data.refreshToken);
  return data.accessToken;
}

export async function refreshSession() {
  return refreshTokens();
}

const isAuthEndpoint = (url = '') => url.includes('/auth/');

api.interceptors.response.use(
  // Unwrap ResponseWrapper: resolve to the payload directly.
  (response) => {
    const body = response.data;
    if (body && typeof body === 'object' && 'data' in body && 'statusCode' in body) {
      return body.data;
    }
    return body;
  },
  async (error) => {
    const { response, config } = error;
    if (
      response &&
      response.status === 401 &&
      config &&
      !config.__isRetry &&
      !isAuthEndpoint(config.url) &&
      getRefreshToken()
    ) {
      try {
        if (!refreshPromise) {
          refreshPromise = refreshTokens().finally(() => {
            refreshPromise = null;
          });
        }
        const newToken = await refreshPromise;
        config.__isRetry = true;
        config.headers.Authorization = `Bearer ${newToken}`;
        return api(config);
      } catch {
        clearTokens();
        window.dispatchEvent(new Event('medfast:logout'));
      }
    }
    return Promise.reject(normalizeError(error));
  }
);
