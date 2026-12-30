import React, { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  HiOutlineArrowRightOnRectangle,
  HiOutlineBookmark,
  HiOutlineCalendarDays,
  HiOutlineFilm,
  HiOutlineFire,
  HiOutlineHeart,
  HiOutlineHome,
  HiOutlineStar,
  HiXMark,
} from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { useGenres } from '../hooks/useTmdb';
import Avatar from './Avatar';
import LanguageSwitch from './LanguageSwitch';

const EXPLORE = [
  { to: '/', label: 'nav.home', icon: HiOutlineHome, end: true },
  { to: '/explorar/populares', label: 'nav.popular', icon: HiOutlineFire },
  { to: '/explorar/mejor-valoradas', label: 'nav.topRated', icon: HiOutlineStar },
  { to: '/explorar/en-cines', label: 'nav.nowPlaying', icon: HiOutlineFilm },
  { to: '/explorar/proximamente', label: 'nav.upcoming', icon: HiOutlineCalendarDays },
];

function NavItem({ to, label, icon: Icon, end, count }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `relative flex items-center gap-3 rounded-md px-3 py-2.5 text-[0.9375rem] transition-colors ${
          isActive
            ? 'bg-raised font-medium text-white before:absolute before:-left-4 before:bottom-2 before:top-2 before:w-0.5 before:rounded-r before:bg-white'
            : 'text-soft hover:bg-white/[0.03] hover:text-white'
        }`
      }
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="flex-1">{label}</span>
      {count > 0 && <span className="text-caption tabular-nums text-muted">{count}</span>}
    </NavLink>
  );
}

function Group({ title, children }) {
  return (
    <div className="mt-8">
      <h2 className="mb-2 px-3 text-caption text-muted">{title}</h2>
      {children}
    </div>
  );
}

const Sidebar = ({ open, onClose }) => {
  const { user, status, favorites, watchlist, logout } = useAuth();
  const { t } = useI18n();
  const genres = useGenres();
  const location = useLocation();
  const closeRef = useRef(null);

  // Cerrar al navegar, con Escape, y enfocar el botón de cierre al abrir.
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        aria-label={t('nav.main')}
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-line bg-night transition-[transform,visibility] duration-300 ${
          open ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex h-20 shrink-0 items-center justify-between px-7">
          <Link to="/" className="text-2xl font-semibold tracking-tight text-white">
            Pilecola
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('nav.closeMenu')}
            className="-mr-2 grid h-10 w-10 place-items-center rounded-full text-muted hover:text-white"
          >
            <HiXMark className="h-6 w-6" />
          </button>
        </div>

        <nav className="no-scrollbar flex-1 overflow-y-auto px-4 pb-6">
          <div className="space-y-0.5">
            {EXPLORE.map((item) => (
              <NavItem key={item.to} {...item} label={t(item.label)} />
            ))}
          </div>

          <Group title={t('nav.yourList')}>
            <div className="space-y-0.5">
              <NavItem to="/favoritas" label={t('list.favorite')} icon={HiOutlineHeart} count={favorites.length} />
              <NavItem to="/ver-despues" label={t('list.watchlist')} icon={HiOutlineBookmark} count={watchlist.length} />
            </div>
          </Group>

          {genres.length > 0 && (
            <Group title={t('nav.genres')}>
              <div className="flex flex-wrap gap-1.5 px-2">
                {genres.map((genre) => (
                  <NavLink
                    key={genre.id}
                    to={`/genero/${genre.id}`}
                    className={({ isActive }) =>
                      `rounded-full border px-3 py-1 text-[0.8125rem] transition-colors ${
                        isActive
                          ? 'border-white bg-white font-medium text-night'
                          : 'border-line text-soft hover:border-muted hover:text-white'
                      }`
                    }
                  >
                    {genre.name}
                  </NavLink>
                ))}
              </div>
            </Group>
          )}
        </nav>

        <div className="shrink-0 space-y-4 border-t border-line p-4">
          {status === 'loading' && <div className="h-12 animate-pulse rounded-md bg-surface" />}
          {status === 'authenticated' && user && (
            <div className="flex items-center gap-3 px-1">
              <Avatar user={user} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{user.name || user.username}</p>
                <p className="truncate text-caption text-muted">@{user.username}</p>
              </div>
              <button
                type="button"
                onClick={logout}
                aria-label={t('account.logout')}
                title={t('account.logout')}
                className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-raised hover:text-white"
              >
                <HiOutlineArrowRightOnRectangle className="h-5 w-5" />
              </button>
            </div>
          )}
          {status === 'guest' && (
            <div className="px-1">
              <p className="mb-3 text-sm leading-snug text-soft">{t('account.guestPitch')}</p>
              <Link
                to="/login"
                state={{ from: location.pathname + location.search }}
                className="block rounded-full bg-white px-4 py-2.5 text-center text-sm font-medium text-night transition-colors hover:bg-white/85"
              >
                {t('account.login')}
              </Link>
            </div>
          )}
          <div className="flex items-center justify-between px-1">
            <span className="text-caption text-muted">{t('nav.language')}</span>
            <LanguageSwitch />
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
