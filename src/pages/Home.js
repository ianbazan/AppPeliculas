import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiPlay, HiXMark } from 'react-icons/hi2';
import { img, pickTrailer, runtime, score, year } from '../api/tmdb';
import { useI18n } from '../i18n/I18nContext';
import { useDocumentTitle, useTmdb } from '../hooks/useTmdb';
import MovieRow from '../components/MovieRow';
import SaveButtons from '../components/SaveButtons';

const ROWS = [
  { title: 'nav.popular', path: 'movie/popular', to: '/explorar/populares' },
  { title: 'nav.nowPlaying', path: 'movie/now_playing', to: '/explorar/en-cines' },
  { title: 'nav.topRated', path: 'movie/top_rated', to: '/explorar/mejor-valoradas' },
  { title: 'nav.upcoming', path: 'movie/upcoming', to: '/explorar/proximamente' },
];

function Row({ title, path, to }) {
  const { t } = useI18n();
  const { data, isLoading } = useTmdb(path);
  return <MovieRow title={t(title)} movies={data?.results} isLoading={isLoading} seeAllTo={to} />;
}

const circle =
  'grid h-14 w-14 place-items-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/80';

function Hero() {
  const { t } = useI18n();
  const { data: trending, error } = useTmdb('trending/movie/week');
  const picks = (trending?.results || []).filter((m) => m.backdrop_path).slice(0, 5);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const featured = picks[index];

  const { data: details } = useTmdb(featured ? `movie/${featured.id}` : null, {
    append_to_response: 'videos',
    include_video_language: 'es,en,null',
  });
  const trailer = pickTrailer(details?.videos?.results);
  const movie = details || featured;

  useEffect(() => {
    if (!playing) return undefined;
    const onKey = (e) => e.key === 'Escape' && setPlaying(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playing]);

  if (error) {
    return (
      <div className="px-5 pb-10 pt-32 sm:px-8 lg:px-12">
        <p className="text-soft">{t('hero.error')}</p>
      </div>
    );
  }

  if (!movie) return <div className="h-[100svh] bg-night" aria-hidden="true" />;

  const meta = [year(movie.release_date), runtime(details?.runtime)].filter(Boolean);

  return (
    <section aria-label={t('hero.label')} className="relative isolate h-[100svh] min-h-[540px] overflow-hidden">
      <img
        key={`backdrop-${movie.id}`}
        src={img(movie.backdrop_path, 'original')}
        alt=""
        className="absolute inset-0 -z-10 h-full w-full animate-fade-in object-cover"
      />
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage: 'linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.2) 55%, rgba(0,0,0,0.45))',
          boxShadow: 'inset 2000px 0 2000px -900px rgba(0,0,0,0.7)',
        }}
      />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-night to-transparent" />

      {playing && trailer ? (
        <div className="absolute inset-0 z-10 bg-black">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`}
            title={t('movie.trailerOf', { title: movie.title })}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
          <button
            type="button"
            onClick={() => setPlaying(false)}
            aria-label={t('hero.closeTrailer')}
            className={`${circle} absolute left-5 top-24 sm:left-8 lg:left-12`}
          >
            <HiXMark className="h-7 w-7" />
          </button>
        </div>
      ) : (
        <div key={movie.id} className="absolute bottom-[9%] left-0 w-full animate-hero-in px-5 sm:px-8 lg:px-12">
          <div className="max-w-3xl">
            {trailer && (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label={t('hero.playTrailer', { title: movie.title })}
                className={`${circle} mb-7`}
              >
                <HiPlay className="ml-0.5 h-7 w-7" />
              </button>
            )}
            <h1 className="text-balance text-[clamp(2.75rem,6.2vw,5.5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-white">
              {movie.title}
            </h1>
            <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums text-white/70">
              {meta.map((m) => (
                <span key={m}>{m}</span>
              ))}
              <span>{t('hero.rating', { score: score(movie.vote_average) })}</span>
            </p>
            <p className="mt-4 line-clamp-3 max-w-2xl text-base leading-relaxed text-white/85 sm:text-[1.0625rem]">
              {movie.overview}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <SaveButtons movie={movie} compact />
              <Link
                to={`/pelicula/${movie.id}`}
                className="ml-1 text-sm font-medium text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                {t('hero.moreInfo')}
              </Link>
            </div>
          </div>
        </div>
      )}

      {!playing && picks.length > 1 && (
        <div
          className="absolute bottom-[9%] right-5 hidden gap-2 sm:right-8 md:flex lg:right-12"
          role="group"
          aria-label={t('hero.picks')}
        >
          {picks.map((pick, i) => (
            <button
              key={pick.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={pick.title}
              aria-current={i === index}
              className="group py-3"
            >
              <span
                className={`block h-0.5 w-8 rounded-full transition-colors ${
                  i === index ? 'bg-white' : 'bg-white/30 group-hover:bg-white/60'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

const Home = () => {
  useDocumentTitle('');
  return (
    <>
      <Hero />
      <div className="mt-8 space-y-14 sm:space-y-16">
        {ROWS.map((row) => (
          <Row key={row.path} {...row} />
        ))}
      </div>
    </>
  );
};

export default Home;
