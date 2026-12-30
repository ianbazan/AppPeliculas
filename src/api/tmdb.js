// Cliente mínimo para la API v3 de The Movie Database (TMDB).
// Documentación: https://developer.themoviedb.org/reference/intro/getting-started

const API_URL = (process.env.REACT_APP_API_URL || 'https://api.themoviedb.org/3/').replace(/\/?$/, '/');
const API_KEY = process.env.REACT_APP_API_KEY;
const IMAGE_URL = 'https://image.tmdb.org/t/p/';

export class TmdbError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/** Devuelve la URL de una imagen de TMDB o null si no hay ruta. */
export const img = (path, size = 'w342') => (path ? `${IMAGE_URL}${size}${path}` : null);

function buildUrl(path, params = {}) {
  const url = new URL(path.replace(/^\//, ''), API_URL);
  url.searchParams.set('api_key', API_KEY);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  });
  return url.toString();
}

export async function request(path, { params, method = 'GET', body } = {}) {
  const res = await fetch(buildUrl(path, params), {
    method,
    headers: {
      accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json;charset=utf-8' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new TmdbError(data.status_message || `Error ${res.status}`, res.status);
  }
  return data;
}

/** Fetcher para SWR. La key es [path, params] (params ya incluye el idioma). */
export const swrFetcher = ([path, params]) => request(path, { params });

// --- Autenticación (flujo de request token de TMDB) ---------------------------

export const auth = {
  createRequestToken: () => request('authentication/token/new'),
  createSession: (requestToken) =>
    request('authentication/session/new', { method: 'POST', body: { request_token: requestToken } }),
  deleteSession: (sessionId) =>
    request('authentication/session', { method: 'DELETE', body: { session_id: sessionId } }),
  getAccount: (sessionId) => request('account', { params: { session_id: sessionId } }),
};

/** URL de TMDB donde el usuario aprueba el acceso; vuelve a /auth/callback. */
export const authorizeUrl = (requestToken) => {
  const redirect = `${window.location.origin}${process.env.PUBLIC_URL || ''}/auth/callback`;
  return `https://www.themoviedb.org/authenticate/${requestToken}?redirect_to=${encodeURIComponent(redirect)}`;
};

// --- Cuenta: favoritas, ver después y calificaciones --------------------------

export const account = {
  /** kind: 'favorite' | 'watchlist' */
  list: (accountId, sessionId, kind, language, page = 1) =>
    request(`account/${accountId}/${kind}/movies`, {
      params: { session_id: sessionId, page, language, sort_by: 'created_at.desc' },
    }),
  mark: (accountId, sessionId, kind, movieId, value) =>
    request(`account/${accountId}/${kind}`, {
      method: 'POST',
      params: { session_id: sessionId },
      body: { media_type: 'movie', media_id: movieId, [kind]: value },
    }),
  states: (movieId, sessionId) =>
    request(`movie/${movieId}/account_states`, { params: { session_id: sessionId } }),
  rate: (movieId, sessionId, value) =>
    request(`movie/${movieId}/rating`, { method: 'POST', params: { session_id: sessionId }, body: { value } }),
  unrate: (movieId, sessionId) =>
    request(`movie/${movieId}/rating`, { method: 'DELETE', params: { session_id: sessionId } }),
};

// --- Utilidades de presentación ---------------------------------------------

export const year = (date) => (date ? date.slice(0, 4) : '');

export const score = (value) => (value ? value.toFixed(1) : '–');

export const runtime = (minutes) => {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} h ${m} min` : `${m} min`;
};

/** Elige el mejor tráiler de YouTube: tráiler oficial en español, luego en inglés. */
export function pickTrailer(videos = []) {
  const youtube = videos.filter((v) => v.site === 'YouTube');
  const rank = (v) =>
    (v.type === 'Trailer' ? 0 : v.type === 'Teaser' ? 10 : 20) +
    (v.iso_639_1 === 'es' ? 0 : 3) +
    (v.official ? 0 : 1);
  return [...youtube].sort((a, b) => rank(a) - rank(b))[0] || null;
}
