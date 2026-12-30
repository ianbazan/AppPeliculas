import React from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { HiMagnifyingGlass } from 'react-icons/hi2';
import { useI18n } from '../i18n/I18nContext';
import { useDocumentTitle, useGenres, useTmdbPages } from '../hooks/useTmdb';
import MovieGrid from '../components/MovieGrid';
import EmptyState from '../components/EmptyState';

export const CATEGORIES = {
  populares: { title: 'nav.popular', description: 'category.popular.desc', path: 'movie/popular' },
  'mejor-valoradas': { title: 'nav.topRated', description: 'category.topRated.desc', path: 'movie/top_rated' },
  'en-cines': { title: 'nav.nowPlaying', description: 'category.nowPlaying.desc', path: 'movie/now_playing' },
  proximamente: { title: 'nav.upcoming', description: 'category.upcoming.desc', path: 'movie/upcoming' },
};

export function PageHeader({ title, children }) {
  return (
    <header className="mb-12 max-w-2xl">
      <h1 className="text-title font-semibold text-white">{title}</h1>
      {children && <p className="mt-3 text-base text-soft sm:text-[1.0625rem]">{children}</p>}
    </header>
  );
}

export const pageClass = 'px-5 pt-28 sm:px-8 sm:pt-32 lg:px-12';

export const primaryButton =
  'inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-medium text-night transition-colors hover:bg-white/85';

function PagedList({ path, params, empty }) {
  const { t } = useI18n();
  const { movies, error, isLoading, hasMore, loadingMore, loadMore } = useTmdbPages(path, params);

  if (error) {
    return <EmptyState title={t('list.error')}>{t('list.errorHint')}</EmptyState>;
  }
  if (!isLoading && movies.length === 0) return empty || null;

  return (
    <>
      <MovieGrid movies={movies} isLoading={isLoading || loadingMore} />
      {hasMore && !isLoading && (
        <div className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loadingMore}
            className="h-11 rounded-full border border-white/20 px-8 text-sm font-medium transition-colors hover:border-white/60 disabled:opacity-50"
          >
            {loadingMore ? t('list.loading') : t('list.loadMore')}
          </button>
        </div>
      )}
    </>
  );
}

export function CategoryPage() {
  const { category } = useParams();
  const { t } = useI18n();
  const config = CATEGORIES[category];
  useDocumentTitle(config ? t(config.title) : '');
  if (!config) return <Navigate to="/" replace />;

  return (
    <div className={pageClass}>
      <PageHeader title={t(config.title)}>{t(config.description)}</PageHeader>
      <PagedList key={category} path={config.path} />
    </div>
  );
}

export function GenrePage() {
  const { id } = useParams();
  const { t, lang } = useI18n();
  const genres = useGenres();
  const genre = genres.find((g) => String(g.id) === id);
  const name = genre?.name || t('genre.fallback');
  useDocumentTitle(name);

  return (
    <div className={pageClass}>
      <PageHeader title={name}>
        {genre && t('genre.desc', { genre: lang === 'es' ? genre.name.toLowerCase() : genre.name })}
      </PageHeader>
      <PagedList
        key={id}
        path="discover/movie"
        params={{ with_genres: id, sort_by: 'popularity.desc', 'vote_count.gte': 50 }}
      />
    </div>
  );
}

export function SearchPage() {
  const [params] = useSearchParams();
  const { t } = useI18n();
  const q = (params.get('q') || '').trim();
  useDocumentTitle(q ? t('search.resultsFor', { q }) : t('search.submit'));

  return (
    <div className={pageClass}>
      {q ? (
        <>
          <PageHeader title={`“${q}”`}>{t('search.results')}</PageHeader>
          <PagedList
            key={q}
            path="search/movie"
            params={{ query: q, include_adult: false }}
            empty={
              <EmptyState icon={HiMagnifyingGlass} title={t('search.noResults', { q })}>
                {t('search.noResultsHint')}
              </EmptyState>
            }
          />
        </>
      ) : (
        <EmptyState
          icon={HiMagnifyingGlass}
          title={t('search.emptyTitle')}
          action={
            <Link to="/explorar/populares" className={primaryButton}>
              {t('search.seePopular')}
            </Link>
          }
        >
          {t('search.emptyHint')}
        </EmptyState>
      )}
    </div>
  );
}
