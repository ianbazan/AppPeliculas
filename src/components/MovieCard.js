import React from 'react';
import { Link } from 'react-router-dom';
import { HiHeart, HiOutlineHeart, HiStar } from 'react-icons/hi2';
import { img, score, year } from '../api/tmdb';
import { useAuth, useToggleSaved } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

export function PosterFallback({ title }) {
  return (
    <div className="flex h-full w-full items-end bg-gradient-to-br from-surface to-raised p-3">
      <span className="text-base font-medium leading-tight text-muted">{title}</span>
    </div>
  );
}

const MovieCard = ({ movie, className = '' }) => {
  const { isSaved } = useAuth();
  const { t } = useI18n();
  const toggleSaved = useToggleSaved();
  const favorite = isSaved('favorite', movie.id);
  const poster = img(movie.poster_path, 'w342');

  const onFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSaved('favorite', movie);
  };

  return (
    <Link to={`/pelicula/${movie.id}`} className={`group relative block ${className}`}>
      <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-surface ring-1 ring-white/[0.04] transition duration-300 group-hover:ring-white/40 group-focus-visible:ring-2 group-focus-visible:ring-white">
        {poster ? (
          <img
            src={poster}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <PosterFallback title={movie.title} />
        )}
        <button
          type="button"
          onClick={onFavorite}
          aria-pressed={favorite}
          aria-label={t(favorite ? 'card.removeFavorite' : 'card.addFavorite', { title: movie.title })}
          className={`absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/55 backdrop-blur transition hover:bg-black/80 ${
            favorite ? 'text-love' : 'text-white/90'
          }`}
        >
          {favorite ? <HiHeart className="h-[18px] w-[18px]" /> : <HiOutlineHeart className="h-[18px] w-[18px]" />}
        </button>
      </div>
      <div className="mt-3 px-0.5">
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-ink">{movie.title}</h3>
        <p className="mt-1 flex items-center gap-3 text-caption tabular-nums text-muted">
          {movie.release_date && <span>{year(movie.release_date)}</span>}
          <span className="inline-flex items-center gap-1">
            <HiStar className="h-3 w-3 text-soft" aria-hidden="true" />
            <span className="sr-only">{t('card.score')}</span>
            {score(movie.vote_average)}
          </span>
        </p>
      </div>
    </Link>
  );
};

export function MovieCardSkeleton({ className = '' }) {
  return (
    <div className={className} aria-hidden="true">
      <div className="aspect-[2/3] animate-pulse rounded-md bg-surface" />
      <div className="mt-3 h-3.5 w-3/4 animate-pulse rounded bg-surface" />
      <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-surface" />
    </div>
  );
}

export default MovieCard;
