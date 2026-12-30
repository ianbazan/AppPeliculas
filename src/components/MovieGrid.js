import React from 'react';
import MovieCard, { MovieCardSkeleton } from './MovieCard';

const gridClass =
  'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6';

const MovieGrid = ({ movies = [], isLoading, skeletons = 12 }) => (
  <div className={gridClass}>
    {movies.map((movie) => (
      <MovieCard key={movie.id} movie={movie} />
    ))}
    {isLoading && Array.from({ length: skeletons }, (_, i) => <MovieCardSkeleton key={`s${i}`} />)}
  </div>
);

export default MovieGrid;
