import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { HiBars3, HiMagnifyingGlass, HiOutlineUserCircle } from 'react-icons/hi2';
import { img, year } from '../api/tmdb';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { useTmdb } from '../hooks/useTmdb';
import Avatar from './Avatar';
import LanguageSwitch from './LanguageSwitch';

/** Cierra un panel al hacer clic fuera o con Escape. */
function useDismiss(ref, open, onClose) {
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && onClose();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [ref, open, onClose]);
}

function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function AccountMenu({ onOpenChange }) {
  const { user, status, logout } = useAuth();
  const { t } = useI18n();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(ref, open, () => setOpen(false));

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => onOpenChange(open), [open, onOpenChange]);

  const item = 'block w-full px-4 py-2.5 text-left text-sm text-soft transition-colors hover:bg-raised hover:text-white';

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t('account.menu')}
        className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-white/10"
      >
        {user ? <Avatar user={user} className="h-8 w-8 text-sm" /> : <HiOutlineUserCircle className="h-7 w-7" />}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 animate-toast-in overflow-hidden rounded-lg border border-line bg-surface py-1 shadow-2xl shadow-black/60"
        >
          {status === 'authenticated' && user ? (
            <>
              <p className="truncate border-b border-line px-4 pb-2.5 pt-2 text-caption text-muted">@{user.username}</p>
              <Link role="menuitem" to="/favoritas" className={item}>
                {t('list.favorite')}
              </Link>
              <Link role="menuitem" to="/ver-despues" className={item}>
                {t('list.watchlist')}
              </Link>
              <button role="menuitem" type="button" onClick={logout} className={`${item} border-t border-line`}>
                {t('account.logout')}
              </button>
            </>
          ) : (
            <>
              <Link role="menuitem" to="/login" state={{ from: location.pathname + location.search }} className={item}>
                {t('account.login')}
              </Link>
              <Link role="menuitem" to="/favoritas" className={item}>
                {t('list.favorite')}
              </Link>
            </>
          )}
          <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
            <span className="text-caption text-muted">{t('nav.language')}</span>
            <LanguageSwitch />
          </div>
        </div>
      )}
    </div>
  );
}

function SearchBox({ onOpenChange }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useI18n();
  const [params] = useSearchParams();
  const currentQuery = location.pathname === '/buscar' ? params.get('q') || '' : '';
  const [query, setQuery] = useState(currentQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const ref = useRef(null);
  const debounced = useDebounced(query.trim());
  useDismiss(ref, open, () => setOpen(false));

  useEffect(() => setQuery(currentQuery), [currentQuery]);
  useEffect(() => setOpen(false), [location.pathname, location.search]);
  useEffect(() => onOpenChange(open), [open, onOpenChange]);

  const { data, isLoading } = useTmdb(debounced.length >= 2 ? 'search/movie' : null, {
    query: debounced,
    include_adult: false,
  });
  const suggestions = (data?.results || []).slice(0, 6);
  const showPanel = open && debounced.length >= 2 && (suggestions.length > 0 || !isLoading);
  // Opciones navegables: sugerencias + "Ver todos los resultados".
  const optionCount = suggestions.length + 1;

  useEffect(() => setActive(-1), [debounced]);

  const goToResults = () => {
    const q = query.trim();
    if (q) navigate(`/buscar?q=${encodeURIComponent(q)}`);
    setOpen(false);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (active >= 0 && active < suggestions.length) navigate(`/pelicula/${suggestions[active].id}`);
    else goToResults();
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (!showPanel) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % optionCount);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? optionCount - 1 : i - 1));
    }
  };

  return (
    <form ref={ref} role="search" onSubmit={onSubmit} className="relative mx-auto w-full max-w-md">
      <label htmlFor="search" className="sr-only">
        {t('search.label')}
      </label>
      <input
        id="search"
        type="search"
        role="combobox"
        aria-expanded={showPanel}
        aria-controls="search-suggestions"
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `suggestion-${active}` : undefined}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={t('search.placeholder')}
        autoComplete="off"
        className="h-10 w-full rounded-none border-0 border-b border-white/60 bg-transparent px-0 pr-10 text-[0.9375rem] text-white placeholder:text-white/50 focus:border-b-2 focus:border-white focus:outline-none focus-visible:outline-none"
      />
      <button
        type="submit"
        aria-label={t('search.submit')}
        className="absolute right-0 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full hover:bg-white/10"
      >
        <HiMagnifyingGlass className="h-5 w-5" />
      </button>

      {showPanel && (
        <div
          id="search-suggestions"
          role="listbox"
          className="absolute inset-x-0 top-full mt-3 animate-toast-in overflow-hidden rounded-lg border border-line bg-surface py-1.5 shadow-2xl shadow-black/60"
        >
          {suggestions.length === 0 && <p className="px-4 py-3 text-sm text-muted">{t('search.noSuggestions')}</p>}
          {suggestions.map((movie, i) => (
            <Link
              key={movie.id}
              id={`suggestion-${i}`}
              role="option"
              aria-selected={active === i}
              to={`/pelicula/${movie.id}`}
              onMouseEnter={() => setActive(i)}
              className={`flex items-center gap-3 px-3 py-2 transition-colors ${active === i ? 'bg-raised' : ''}`}
            >
              <span className="h-12 w-8 shrink-0 overflow-hidden rounded-sm bg-raised">
                {movie.poster_path && <img src={img(movie.poster_path, 'w92')} alt="" className="h-full w-full object-cover" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-white">{movie.title}</span>
                <span className="block text-caption tabular-nums text-muted">{year(movie.release_date)}</span>
              </span>
            </Link>
          ))}
          <button
            id={`suggestion-${suggestions.length}`}
            role="option"
            aria-selected={active === suggestions.length}
            type="button"
            onClick={goToResults}
            onMouseEnter={() => setActive(suggestions.length)}
            className={`mt-1 block w-full border-t border-line px-4 py-2.5 text-left text-sm text-soft transition-colors hover:text-white ${
              active === suggestions.length ? 'bg-raised text-white' : ''
            }`}
          >
            {t('search.seeAll')}
          </button>
        </div>
      )}
    </form>
  );
}

const TopBar = ({ onMenu }) => {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [panelOpen, setPanelOpen] = useState({ search: false, account: false });
  const anyPanelOpen = panelOpen.search || panelOpen.account;
  const setSearchOpen = useRef((open) => setPanelOpen((p) => ({ ...p, search: open }))).current;
  const setAccountOpen = useRef((open) => setPanelOpen((p) => ({ ...p, account: open }))).current;

  // Fondo al hacer scroll; se oculta al bajar y reaparece al subir.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 240);
        lastY = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 transition-[transform,background-color] duration-300 ${
        scrolled ? 'bg-night/90 backdrop-blur-md' : 'bg-transparent'
      } ${hidden && !anyPanelOpen ? '-translate-y-full' : 'translate-y-0'}`}
    >
      <div className="flex h-20 items-center gap-4 px-5 sm:px-8 lg:px-12">
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onMenu}
            aria-label={t('nav.openMenu')}
            className="-ml-2 grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-white/10"
          >
            <HiBars3 className="h-6 w-6" />
          </button>
          <Link to="/" className="hidden text-xl font-semibold tracking-tight text-white sm:block">
            Pilecola
          </Link>
        </div>

        <SearchBox onOpenChange={setSearchOpen} />
        <AccountMenu onOpenChange={setAccountOpen} />
      </div>
    </header>
  );
};

export default TopBar;
