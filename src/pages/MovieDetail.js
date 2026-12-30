import React, { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import useSWR from 'swr';
import { HiOutlineChatBubbleLeftRight, HiOutlineFilm, HiOutlineLanguage, HiPlay, HiStar } from 'react-icons/hi2';
import { account, img, pickTrailer, runtime, score, year } from '../api/tmdb';
import { detectLanguage, translateText } from '../api/translate';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n/I18nContext';
import { useDocumentTitle, useTmdb } from '../hooks/useTmdb';
import MovieRow from '../components/MovieRow';
import SaveButtons from '../components/SaveButtons';
import RatingStars from '../components/RatingStars';
import TrailerModal from '../components/TrailerModal';
import EmptyState from '../components/EmptyState';
import { PosterFallback } from '../components/MovieCard';
import { pageClass, primaryButton } from './ListPages';

const sectionTitle = 'text-heading font-semibold text-white';

function UserRating({ movieId }) {
  const { sessionId, status } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const location = useLocation();
  const [saving, setSaving] = useState(false);
  const { data: states, mutate } = useSWR(
    status === 'authenticated' ? ['account_states', movieId, sessionId] : null,
    () => account.states(movieId, sessionId),
    { revalidateOnFocus: false }
  );
  const value = states?.rated ? states.rated.value : 0;

  if (status !== 'authenticated') {
    return (
      <p className="text-sm text-soft">
        <Link to="/login" state={{ from: location.pathname }} className="font-medium text-white underline-offset-4 hover:underline">
          {t('rating.loginLink')}
        </Link>{' '}
        {t('rating.loginRest')}
      </p>
    );
  }

  const save = async (next) => {
    setSaving(true);
    const previous = states;
    mutate({ ...states, rated: next ? { value: next } : false }, false);
    try {
      if (next) await account.rate(movieId, sessionId, next);
      else await account.unrate(movieId, sessionId);
      toast.show({ message: next ? t('rating.saved', { n: next }) : t('rating.removed') });
    } catch {
      mutate(previous, false);
      toast.show({ message: t('rating.error') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <RatingStars value={value} onRate={save} disabled={saving || !states} />
      <span className="text-sm text-soft">
        {value ? (
          <>
            <span className="font-medium tabular-nums text-white">{value}/10</span>
            <button type="button" onClick={() => save(0)} className="ml-3 hover:text-white hover:underline">
              {t('rating.remove')}
            </button>
          </>
        ) : (
          t('rating.none')
        )}
      </span>
    </div>
  );
}

function WhereToWatch({ movieId }) {
  const { t, region } = useI18n();
  const { data } = useTmdb(`movie/${movieId}/watch/providers`);
  if (!data) return null;
  const info = data.results?.[region];
  const groups = [
    ['flatrate', t('movie.stream')],
    ['rent', t('movie.rent')],
    ['buy', t('movie.buy')],
  ].filter(([key]) => info?.[key]?.length);

  return (
    <section className="max-w-3xl px-5 sm:px-8 lg:px-12">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className={sectionTitle}>{t('movie.whereToWatch')}</h2>
        <span className="text-caption text-muted">
          {t('movie.providersSource')} ({region})
        </span>
      </div>
      {groups.length === 0 ? (
        <p className="text-sm text-soft">{t('movie.noProviders')}</p>
      ) : (
        <div className="flex flex-wrap gap-x-10 gap-y-5">
          {groups.map(([key, label]) => (
            <div key={key}>
              <h3 className="mb-2.5 text-caption text-muted">{label}</h3>
              <ul className="flex flex-wrap gap-2">
                {info[key].map((p) => (
                  <li key={p.provider_id}>
                    <a href={info.link} target="_blank" rel="noreferrer" title={p.provider_name} className="block">
                      <img
                        src={img(p.logo_path, 'w92')}
                        alt={p.provider_name}
                        className="h-11 w-11 rounded-lg ring-1 ring-white/10 transition hover:ring-white/50"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Review({ review }) {
  const { t, lang, locale } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [translation, setTranslation] = useState(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [state, setState] = useState('idle'); // idle | loading | error
  const foreign = review.lang !== lang;
  const text = showTranslation && translation ? translation : review.content;
  const long = text.length > 480;
  const avatar = review.author_details?.avatar_path;
  const rating = review.author_details?.rating;

  const onTranslate = async () => {
    if (translation) {
      setShowTranslation(!showTranslation);
      return;
    }
    setState('loading');
    try {
      const result = await translateText(review.content, review.lang, lang);
      setTranslation(result);
      setShowTranslation(true);
      setState('idle');
    } catch {
      setState('error');
    }
  };

  return (
    <article className="border-t border-line py-7 first:border-t-0 first:pt-0">
      <header className="mb-3 flex items-center gap-3">
        {avatar && !avatar.startsWith('/http') ? (
          <img src={img(avatar, 'w45')} alt="" className="h-9 w-9 rounded-full object-cover" />
        ) : (
          <span className="grid h-9 w-9 place-items-center rounded-full bg-raised text-sm font-medium text-soft">
            {review.author.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">{review.author}</p>
          <p className="text-caption text-muted">
            {new Date(review.created_at).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {rating && (
          <span className="inline-flex items-center gap-1 text-sm tabular-nums text-soft">
            <HiStar className="h-4 w-4 text-white" aria-hidden="true" />
            {rating}
          </span>
        )}
      </header>

      {showTranslation && translation && (
        <p className="mb-2 text-caption text-muted">
          {t('reviews.translatedFrom', { lang: t(`reviews.lang.${review.lang}`) })}
        </p>
      )}
      <p
        lang={showTranslation && translation ? lang : review.lang}
        className={`whitespace-pre-line text-[0.9375rem] leading-relaxed text-ink/90 ${!expanded && long ? 'line-clamp-5' : ''}`}
      >
        {text}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        {long && (
          <button type="button" onClick={() => setExpanded(!expanded)} className="font-medium text-white underline-offset-4 hover:underline">
            {expanded ? t('reviews.readLess') : t('reviews.readMore')}
          </button>
        )}
        {foreign && (
          <button
            type="button"
            onClick={onTranslate}
            disabled={state === 'loading'}
            className="inline-flex items-center gap-1.5 text-soft transition-colors hover:text-white disabled:opacity-60"
          >
            <HiOutlineLanguage className="h-4 w-4" aria-hidden="true" />
            {state === 'loading'
              ? t('reviews.translating')
              : showTranslation && translation
              ? t('reviews.showOriginal')
              : t('reviews.translate')}
          </button>
        )}
        {state === 'error' && (
          <span role="alert" className="text-love">
            {t('reviews.translateError')}
          </span>
        )}
      </div>
    </article>
  );
}

function Reviews({ movieId }) {
  const { t, lang } = useI18n();
  // Las reseñas en español son escasas: se piden en ambos idiomas y se marcan con su idioma.
  const { data: es } = useTmdb(`movie/${movieId}/reviews`, { language: 'es-ES' });
  const { data: en } = useTmdb(`movie/${movieId}/reviews`, { language: 'en-US' });
  const [limit, setLimit] = useState(4);
  const loading = !es || !en;
  // TMDB no siempre filtra bien por idioma: se detecta el idioma real de cada reseña.
  const all = [
    ...(es?.results || []).map((r) => ({ ...r, lang: detectLanguage(r.content, 'es') })),
    ...(en?.results || []).map((r) => ({ ...r, lang: detectLanguage(r.content, 'en') })),
  ]
    .filter((r, i, list) => list.findIndex((x) => x.id === r.id) === i)
    // Primero las reseñas en el idioma de la interfaz.
    .sort((x, y) => (x.lang === lang ? 0 : 1) - (y.lang === lang ? 0 : 1));

  return (
    <section className="max-w-3xl">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className={sectionTitle}>
          {t('reviews.title')}
          {all.length > 0 && <span className="ml-2 text-base font-normal tabular-nums text-muted">{all.length}</span>}
        </h2>
        <a
          href={`https://www.themoviedb.org/movie/${movieId}/reviews`}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-muted transition-colors hover:text-white"
        >
          {t('reviews.write')}
        </a>
      </div>
      {loading && <div className="h-40 animate-pulse rounded-lg bg-surface" aria-hidden="true" />}
      {!loading && all.length === 0 && (
        <div className="rounded-lg border border-dashed border-line p-8 text-center text-sm text-soft">
          <HiOutlineChatBubbleLeftRight className="mx-auto mb-3 h-7 w-7 text-muted" aria-hidden="true" />
          {t('reviews.empty')}
        </div>
      )}
      {all.slice(0, limit).map((review) => (
        <Review key={review.id} review={review} />
      ))}
      {all.length > limit && (
        <button
          type="button"
          onClick={() => setLimit(limit + 4)}
          className="mt-2 h-11 rounded-full border border-white/20 px-6 text-sm font-medium transition-colors hover:border-white/60"
        >
          {t('reviews.more', { n: all.length - limit })}
        </button>
      )}
    </section>
  );
}

function Cast({ cast }) {
  const { t } = useI18n();
  if (!cast?.length) return null;
  return (
    <MovieRow title={t('movie.cast')}>
      {cast.slice(0, 15).map((person) => (
        <div key={person.credit_id} className="w-28 shrink-0 snap-start sm:w-32">
          <div className="aspect-[3/4] overflow-hidden rounded-md bg-surface">
            {person.profile_path ? (
              <img src={img(person.profile_path, 'w185')} alt="" loading="lazy" className="h-full w-full object-cover" />
            ) : (
              <span className="grid h-full place-items-center text-2xl text-muted">{person.name.charAt(0)}</span>
            )}
          </div>
          <p className="mt-2.5 text-sm font-medium leading-snug text-ink">{person.name}</p>
          <p className="line-clamp-2 text-caption text-muted">{person.character}</p>
        </div>
      ))}
    </MovieRow>
  );
}

const MovieDetail = () => {
  const { id } = useParams();
  const { t, locale } = useI18n();
  const [showTrailer, setShowTrailer] = useState(false);
  const { data: movie, error } = useTmdb(`movie/${id}`, {
    append_to_response: 'videos,credits,recommendations',
    include_video_language: 'es,en,null',
  });
  useDocumentTitle(movie?.title);

  if (error) {
    return (
      <div className={pageClass}>
        <EmptyState
          icon={HiOutlineFilm}
          title={error.status === 404 ? t('movie.notFound') : t('movie.error')}
          action={
            <Link to="/" className={primaryButton}>
              {t('movie.backHome')}
            </Link>
          }
        />
      </div>
    );
  }

  if (!movie) return <div className="h-[70vh] animate-pulse bg-surface" aria-hidden="true" />;

  const trailer = pickTrailer(movie.videos?.results);
  const director = movie.credits?.crew?.find((p) => p.job === 'Director');
  const poster = img(movie.poster_path, 'w500');
  const showOriginal = movie.original_title && movie.original_title !== movie.title;

  return (
    <article>
      <section className="relative isolate overflow-hidden">
        {movie.backdrop_path && (
          <img
            src={img(movie.backdrop_path, 'w1280')}
            alt=""
            className="absolute inset-0 -z-10 h-full w-full animate-fade-in object-cover object-top opacity-50"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/85 to-night/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-transparent to-night/60" />

        <div className="flex flex-col gap-8 px-5 pb-16 pt-28 sm:px-8 sm:pt-32 md:flex-row md:items-end lg:gap-12 lg:px-12 lg:pb-20">
          <div className="w-40 shrink-0 overflow-hidden rounded-lg shadow-2xl shadow-black/60 ring-1 ring-white/10 sm:w-52 lg:w-60">
            <div className="aspect-[2/3]">
              {poster ? (
                <img src={poster} alt={t('movie.poster', { title: movie.title })} className="h-full w-full object-cover" />
              ) : (
                <PosterFallback title={movie.title} />
              )}
            </div>
          </div>

          <div className="max-w-3xl animate-hero-in">
            <h1 className="text-balance text-display font-semibold text-white">{movie.title}</h1>
            {movie.tagline && <p className="mt-3 text-lg text-soft">{movie.tagline}</p>}

            <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm tabular-nums text-soft">
              <span className="inline-flex items-center gap-1.5 font-medium text-white">
                <HiStar className="h-4 w-4" aria-hidden="true" />
                {score(movie.vote_average)}
                <span className="font-normal text-muted">
                  ({t('movie.votes', { n: movie.vote_count.toLocaleString(locale) })})
                </span>
              </span>
              {movie.release_date && <span>{year(movie.release_date)}</span>}
              {movie.runtime > 0 && <span>{runtime(movie.runtime)}</span>}
              {director && <span>{t('movie.directedBy', { name: director.name })}</span>}
            </p>

            {movie.genres?.length > 0 && (
              <p className="mt-4 flex flex-wrap gap-2">
                {movie.genres.map((g) => (
                  <Link
                    key={g.id}
                    to={`/genero/${g.id}`}
                    className="rounded-full border border-white/20 px-3 py-1 text-caption text-ink transition-colors hover:border-white/60"
                  >
                    {g.name}
                  </Link>
                ))}
              </p>
            )}

            <p className="mt-6 max-w-[65ch] text-base leading-relaxed text-ink/90 sm:text-[1.0625rem]">
              {movie.overview || t('movie.noOverview')}
            </p>
            {showOriginal && (
              <p className="mt-3 text-caption text-muted">
                {t('movie.originalTitle')}: <span className="text-soft">{movie.original_title}</span>
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              {trailer && (
                <button
                  type="button"
                  onClick={() => setShowTrailer(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-night transition-colors hover:bg-white/85"
                >
                  <HiPlay className="h-5 w-5" aria-hidden="true" /> {t('movie.trailer')}
                </button>
              )}
              <SaveButtons movie={movie} />
            </div>

            <div className="mt-8">
              <h2 className="mb-2 text-caption text-muted">{t('rating.title')}</h2>
              <UserRating movieId={movie.id} />
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-16">
        <WhereToWatch movieId={movie.id} />
        <Cast cast={movie.credits?.cast} />
        <div className="px-5 sm:px-8 lg:px-12">
          <Reviews movieId={movie.id} />
        </div>
        <MovieRow title={t('movie.recommendations')} movies={movie.recommendations?.results} />
      </div>

      {showTrailer && <TrailerModal trailer={trailer} title={movie.title} onClose={() => setShowTrailer(false)} />}
    </article>
  );
};

export default MovieDetail;
