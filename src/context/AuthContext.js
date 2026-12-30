import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { account, auth, authorizeUrl } from '../api/tmdb';
import { useToast } from './ToastContext';
import { useI18n } from '../i18n/I18nContext';

const SESSION_KEY = 'pilecola.session';
const RETURN_KEY = 'pilecola.returnTo';
const MAX_PAGES = 10; // hasta 200 películas por lista

const AuthContext = createContext(null);

// Borra los datos de la versión anterior (usuarios y contraseñas guardados en el navegador).
function clearLegacyData() {
  localStorage.removeItem('users');
  localStorage.removeItem('favorites');
  document.cookie = 'user=; Max-Age=0; path=/';
}

async function loadList(accountId, sessionId, kind, language) {
  const first = await account.list(accountId, sessionId, kind, language, 1);
  const pages = Math.min(first.total_pages || 1, MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: pages - 1 }, (_, i) => account.list(accountId, sessionId, kind, language, i + 2))
  );
  return [first, ...rest].flatMap((page) => page.results || []);
}

// Evita crear dos sesiones con el mismo token (StrictMode ejecuta los efectos dos veces).
const pendingSessions = new Map();

export function AuthProvider({ children }) {
  const [sessionId, setSessionId] = useState(() => localStorage.getItem(SESSION_KEY));
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(sessionId ? 'loading' : 'guest');
  const [lists, setLists] = useState({ favorite: [], watchlist: [] });
  const [listsLoading, setListsLoading] = useState(false);
  const { tmdbLang } = useI18n();

  useEffect(clearLegacyData, []);

  // 1) Cuenta del usuario a partir de la sesión.
  useEffect(() => {
    let cancelled = false;
    if (!sessionId) {
      setUser(null);
      setLists({ favorite: [], watchlist: [] });
      setStatus('guest');
      return undefined;
    }
    setStatus('loading');
    auth
      .getAccount(sessionId)
      .then((acc) => {
        if (cancelled) return;
        setUser(acc);
        setStatus('authenticated');
      })
      .catch((error) => {
        if (cancelled) return;
        if (error.status === 401) {
          localStorage.removeItem(SESSION_KEY);
          setSessionId(null);
        } else {
          // Error de red: se conserva la sesión para reintentar en la próxima visita.
          setStatus('guest');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  // 2) Listas en el idioma actual (se vuelven a pedir al cambiar de idioma).
  const accountId = user?.id;
  useEffect(() => {
    if (!accountId || !sessionId) return undefined;
    let cancelled = false;
    setListsLoading(true);
    Promise.all([
      loadList(accountId, sessionId, 'favorite', tmdbLang),
      loadList(accountId, sessionId, 'watchlist', tmdbLang),
    ])
      .then(([favorite, watchlist]) => !cancelled && setLists({ favorite, watchlist }))
      .catch(() => {})
      .finally(() => !cancelled && setListsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [accountId, sessionId, tmdbLang]);

  /** Pide un token a TMDB y redirige al usuario para que apruebe el acceso. */
  const startLogin = useCallback(async (returnTo = '/') => {
    const { request_token: token } = await auth.createRequestToken();
    sessionStorage.setItem(RETURN_KEY, returnTo);
    window.location.assign(authorizeUrl(token));
  }, []);

  /** Convierte el token aprobado en una sesión. Devuelve la ruta a la que volver. */
  const completeLogin = useCallback(async (requestToken) => {
    if (!pendingSessions.has(requestToken)) {
      pendingSessions.set(requestToken, auth.createSession(requestToken));
    }
    const { session_id: newSession } = await pendingSessions.get(requestToken);
    localStorage.setItem(SESSION_KEY, newSession);
    setSessionId(newSession);
    const returnTo = sessionStorage.getItem(RETURN_KEY) || '/';
    sessionStorage.removeItem(RETURN_KEY);
    return returnTo;
  }, []);

  const logout = useCallback(async () => {
    const current = sessionId;
    localStorage.removeItem(SESSION_KEY);
    setSessionId(null);
    if (current) auth.deleteSession(current).catch(() => {});
  }, [sessionId]);

  const isSaved = useCallback(
    (kind, movieId) => lists[kind].some((m) => m.id === movieId),
    [lists]
  );

  /** Agrega o quita una película de una lista (actualización optimista). */
  const toggle = useCallback(
    async (kind, movie) => {
      const add = !lists[kind].some((m) => m.id === movie.id);
      const previous = lists;
      setLists((l) => ({
        ...l,
        [kind]: add ? [movie, ...l[kind]] : l[kind].filter((m) => m.id !== movie.id),
      }));
      try {
        await account.mark(user.id, sessionId, kind, movie.id, add);
      } catch (error) {
        setLists(previous);
        throw error;
      }
      return add;
    },
    [lists, user, sessionId]
  );

  const value = useMemo(
    () => ({
      user,
      sessionId,
      status,
      favorites: lists.favorite,
      watchlist: lists.watchlist,
      listsLoading,
      startLogin,
      completeLogin,
      logout,
      isSaved,
      toggle,
    }),
    [user, sessionId, status, lists, listsLoading, startLogin, completeLogin, logout, isSaved, toggle]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

/** Devuelve una función para guardar/quitar una película con avisos para el usuario. */
export function useToggleSaved() {
  const { user, toggle } = useAuth();
  const { t } = useI18n();
  const toast = useToast();

  return useCallback(
    async (kind, movie) => {
      if (!user) {
        toast.show({
          message: t(kind === 'favorite' ? 'toast.loginFavorite' : 'toast.loginWatchlist'),
          action: { label: t('account.login'), to: '/login' },
        });
        return;
      }
      try {
        const added = await toggle(kind, movie);
        toast.show({ message: t(added ? 'toast.added' : 'toast.removed', { list: t(`list.${kind}`) }) });
      } catch {
        toast.show({ message: t('toast.saveError') });
      }
    },
    [user, toggle, toast, t]
  );
}
