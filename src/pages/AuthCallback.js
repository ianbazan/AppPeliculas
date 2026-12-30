import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { useDocumentTitle } from '../hooks/useTmdb';
import EmptyState from '../components/EmptyState';
import { pageClass, primaryButton } from './ListPages';

/** TMDB redirige aquí con ?request_token=...&approved=true (o &denied=true). */
const AuthCallback = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { completeLogin } = useAuth();
  const { t } = useI18n();
  const token = params.get('request_token');
  const denied = params.get('denied') === 'true' || !token;
  const [error, setError] = useState(null);
  useDocumentTitle(t('callback.title'));

  useEffect(() => {
    if (denied) return;
    completeLogin(token)
      .then((returnTo) => navigate(returnTo, { replace: true }))
      .catch(() => setError(true));
  }, [denied, token, completeLogin, navigate]);

  if (denied || error) {
    return (
      <div className={pageClass}>
        <EmptyState
          title={t(denied ? 'callback.deniedTitle' : 'callback.errorTitle')}
          action={
            <Link to="/login" className={primaryButton}>
              {t('callback.retry')}
            </Link>
          }
        >
          {t(denied ? 'callback.deniedHint' : 'callback.errorHint')}
        </EmptyState>
      </div>
    );
  }

  return (
    <div className={`${pageClass} flex flex-col items-center py-24 text-center`} role="status">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-white" aria-hidden="true" />
      <p className="mt-5 text-sm text-soft">{t('callback.connecting')}</p>
    </div>
  );
};

export default AuthCallback;
