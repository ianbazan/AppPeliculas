import { useEffect } from 'react';
import useSWR from 'swr';
import useSWRInfinite from 'swr/infinite';
import { swrFetcher } from '../api/tmdb';
import { useI18n } from '../i18n/I18nContext';

const options = { revalidateOnFocus: false, dedupingInterval: 5 * 60 * 1000 };

/**
 * Consulta un endpoint de TMDB en el idioma actual. Pasa path = null para no consultar.
 * Si params trae `language`, ese valor manda.
 */
export function useTmdb(path, params = {}) {
  const { tmdbLang } = useI18n();
  return useSWR(path ? [path, { language: tmdbLang, ...params }] : null, swrFetcher, options);
}

/** Lista paginada con "Cargar más". */
export function useTmdbPages(path, params = {}) {
  const { tmdbLang } = useI18n();
  const { data, error, size, setSize, isLoading, isValidating } = useSWRInfinite(
    (index, previous) => {
      if (!path) return null;
      if (previous && previous.page >= previous.total_pages) return null;
      return [path, { language: tmdbLang, ...params, page: index + 1 }];
    },
    swrFetcher,
    { ...options, revalidateFirstPage: false }
  );

  const movies = data ? data.flatMap((page) => page.results || []) : [];
  const last = data?.[data.length - 1];
  const hasMore = last ? last.page < Math.min(last.total_pages, 500) : false;
  const loadingMore = isValidating && size > (data?.length || 0);

  return {
    movies,
    total: data?.[0]?.total_results ?? 0,
    error,
    isLoading,
    hasMore,
    loadingMore,
    loadMore: () => setSize(size + 1),
  };
}

/** Lista de géneros (cacheada para toda la app). */
export function useGenres() {
  const { data } = useTmdb('genre/movie/list');
  return data?.genres || [];
}

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} – Pilecola` : 'Pilecola';
  }, [title]);
}
