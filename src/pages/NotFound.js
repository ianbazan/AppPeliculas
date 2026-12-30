import React from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineFilm } from 'react-icons/hi2';
import { useI18n } from '../i18n/I18nContext';
import { useDocumentTitle } from '../hooks/useTmdb';
import EmptyState from '../components/EmptyState';
import { pageClass, primaryButton } from './ListPages';

const NotFound = () => {
  const { t } = useI18n();
  useDocumentTitle(t('notFound.title'));
  return (
    <div className={pageClass}>
      <EmptyState
        icon={HiOutlineFilm}
        title={t('notFound.title')}
        action={
          <Link to="/" className={primaryButton}>
            {t('movie.backHome')}
          </Link>
        }
      >
        {t('notFound.hint')}
      </EmptyState>
    </div>
  );
};

export default NotFound;
