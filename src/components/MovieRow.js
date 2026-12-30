import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi2';
import MovieCard, { MovieCardSkeleton } from './MovieCard';
import { useI18n } from '../i18n/I18nContext';

/** Fila horizontal de películas con desplazamiento. */
const MovieRow = ({ title, movies, isLoading, seeAllTo, children }) => {
  const scroller = useRef(null);
  const { t } = useI18n();

  const scroll = (direction) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  if (!isLoading && !movies?.length && !children) return null;

  return (
    <section className="group/row relative">
      <div className="mb-5 flex items-baseline justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <h2 className="text-heading font-semibold text-white">{title}</h2>
        {seeAllTo && (
          <Link to={seeAllTo} className="shrink-0 text-sm text-muted transition-colors hover:text-white">
            {t('row.seeAll')}
          </Link>
        )}
      </div>

      <div className="relative">
        <div
          ref={scroller}
          className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:scroll-px-8 sm:px-8 lg:scroll-px-12 lg:px-12"
        >
          {children ||
            (isLoading
              ? Array.from({ length: 8 }, (_, i) => <MovieCardSkeleton key={i} className="w-36 shrink-0 sm:w-44" />)
              : movies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} className="w-36 shrink-0 snap-start sm:w-44" />
                )))}
        </div>

        {[-1, 1].map((dir) => (
          <button
            key={dir}
            type="button"
            onClick={() => scroll(dir)}
            aria-label={t(dir < 0 ? 'row.prev' : 'row.next', { title })}
            className={`absolute top-[38%] hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/70 opacity-0 backdrop-blur transition hover:bg-black focus-visible:opacity-100 group-hover/row:opacity-100 md:grid ${
              dir < 0 ? 'left-3' : 'right-3'
            }`}
          >
            {dir < 0 ? <HiChevronLeft className="h-5 w-5" /> : <HiChevronRight className="h-5 w-5" />}
          </button>
        ))}
      </div>
    </section>
  );
};

export default MovieRow;
