import React, { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import ScrollToTopButton from './ScrollToTopButton';
import { useI18n } from '../i18n/I18nContext';

const Layout = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const { pathname, search } = useLocation();
  const { t } = useI18n();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  return (
    <div className="min-h-screen">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-night"
      >
        {t('nav.skip')}
      </a>
      <Sidebar open={menuOpen} onClose={closeMenu} />
      <TopBar onMenu={() => setMenuOpen(true)} />
      <main id="contenido" key={pathname} className="animate-page-in pb-24">
        <Outlet />
      </main>
      <footer className="flex flex-col gap-3 border-t border-line px-5 py-8 text-caption text-muted sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:px-8 lg:px-12">
        <p className="max-w-2xl">
          {t('footer.data')}{' '}
          <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" className="underline hover:text-white">
            The Movie Database (TMDB)
          </a>
          . {t('footer.disclaimer')}
        </p>
        <p className="shrink-0 text-soft">{t('footer.credit')}</p>
      </footer>
      <ScrollToTopButton />
    </div>
  );
};

export default Layout;
