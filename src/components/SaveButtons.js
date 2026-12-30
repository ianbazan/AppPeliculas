import React from 'react';
import { HiBookmark, HiHeart, HiOutlineBookmark, HiOutlineHeart } from 'react-icons/hi2';
import { useAuth, useToggleSaved } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

const base = 'inline-flex h-11 shrink-0 items-center gap-2 rounded-full border text-sm font-medium transition-colors';

/** Botones "Favorita" y "Ver después". compact = solo icono (para el hero). */
const SaveButtons = ({ movie, compact }) => {
  const { isSaved } = useAuth();
  const { t } = useI18n();
  const toggleSaved = useToggleSaved();
  const favorite = isSaved('favorite', movie.id);
  const later = isSaved('watchlist', movie.id);

  const items = [
    {
      kind: 'favorite',
      active: favorite,
      label: t('list.favoriteOne'),
      Icon: favorite ? HiHeart : HiOutlineHeart,
      activeClass: 'border-love/50 bg-black/50 text-love',
    },
    {
      kind: 'watchlist',
      active: later,
      label: t('list.watchlist'),
      Icon: later ? HiBookmark : HiOutlineBookmark,
      activeClass: 'border-white bg-white text-night',
    },
  ];

  return items.map(({ kind, active, label, Icon, activeClass }) => (
    <button
      key={kind}
      type="button"
      aria-pressed={active}
      aria-label={compact ? label : undefined}
      title={compact ? label : undefined}
      onClick={() => toggleSaved(kind, movie)}
      className={`${base} ${compact ? 'w-11 justify-center' : 'px-5'} ${
        active
          ? activeClass
          : compact
          ? 'border-transparent bg-black/50 text-white hover:bg-black/80'
          : 'border-white/20 text-ink hover:border-white/60'
      }`}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
      {!compact && label}
    </button>
  ));
};

export default SaveButtons;
