import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HiOutlineBookmark, HiOutlineHeart } from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { useDocumentTitle } from '../hooks/useTmdb';
import MovieGrid from '../components/MovieGrid';
import EmptyState from '../components/EmptyState';
import { PageHeader, pageClass, primaryButton } from './ListPages';

const ICONS = { favorite: HiOutlineHeart, watchlist: HiOutlineBookmark };

const SavedPage = ({ kind }) => {
  const { status, favorites, watchlist, listsLoading } = useAuth();
  const { t } = useI18n();
  const location = useLocation();
  const movies = kind === 'favorite' ? favorites : watchlist;
  const title = t(`list.${kind}`);
  useDocumentTitle(title);

  let content;
  if (status === 'guest') {
    content = (
      <EmptyState
        icon={ICONS[kind]}
        title={t('saved.guestTitle')}
        action={
          <Link to="/login" state={{ from: location.pathname }} className={primaryButton}>
            {t('saved.guestCta')}
          </Link>
        }
      >
        {t('saved.guestHint')}
      </EmptyState>
    );
  } else if (status === 'loading' || (listsLoading && movies.length === 0)) {
    content = <MovieGrid isLoading skeletons={10} />;
  } else if (movies.length === 0) {
    content = (
      <EmptyState
        icon={ICONS[kind]}
        title={t(`saved.${kind}.empty`)}
        action={
          <Link to="/explorar/populares" className={primaryButton}>
            {t('saved.explore')}
          </Link>
        }
      >
        {t(`saved.${kind}.emptyHint`)}
      </EmptyState>
    );
  } else {
    content = <MovieGrid movies={movies} />;
  }

  const count =
    status === 'authenticated' && movies.length > 0
      ? `${t(movies.length === 1 ? 'saved.count.one' : 'saved.count.other', { n: movies.length })} `
      : '';

  return (
    <div className={pageClass}>
      <PageHeader title={title}>
        {count}
        {t(`saved.${kind}.desc`)}
      </PageHeader>
      {content}
    </div>
  );
};

export default SavedPage;
