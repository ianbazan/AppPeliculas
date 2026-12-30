import React from 'react';
import { img } from '../api/tmdb';

const Avatar = ({ user, className = 'h-10 w-10' }) => {
  const path = user?.avatar?.tmdb?.avatar_path;
  const name = user?.name || user?.username || '?';
  if (path) return <img src={img(path, 'w185')} alt="" className={`${className} rounded-full object-cover`} />;
  return (
    <span
      aria-hidden="true"
      className={`${className} grid place-items-center rounded-full bg-accent font-bold text-night`}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
};

export default Avatar;
