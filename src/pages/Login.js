import React, { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { img } from '../api/tmdb';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { useDocumentTitle, useTmdb } from '../hooks/useTmdb';

const Login = () => {
  const { status, startLogin } = useAuth();
  const { t } = useI18n();
  const location = useLocation();
  const [error, setError] = useState(null);
  const [redirecting, setRedirecting] = useState(false);
  const { data } = useTmdb('movie/top_rated');
  const posters = (data?.results || []).filter((m) => m.poster_path).slice(0, 18);
  useDocumentTitle(t('account.login'));

  const from = location.state?.from || '/';

  if (status === 'authenticated') return <Navigate to={from} replace />;

  const onLogin = async () => {
    setError(null);
    setRedirecting(true);
    try {
      await startLogin(from);
    } catch {
      setRedirecting(false);
      setError(t('login.error'));
    }
  };

  const link = 'font-medium text-white underline underline-offset-4 hover:text-white/80';

  return (
    <div className="relative isolate flex min-h-[calc(100vh-5rem)] items-center overflow-hidden px-5 pb-10 pt-28 sm:px-8 lg:px-12">
      {/* Pared de pósters de fondo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 grid rotate-[-6deg] scale-125 grid-cols-4 gap-3 opacity-20 grayscale sm:grid-cols-6"
      >
        {posters.map((m) => (
          <img key={m.id} src={img(m.poster_path, 'w185')} alt="" className="aspect-[2/3] w-full rounded-md object-cover" />
        ))}
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/90 to-night/60" />

      <div className="w-full max-w-lg">
        <h1 className="text-display font-semibold text-white">{t('login.title')}</h1>
        <p className="mt-5 text-[1.0625rem] leading-relaxed text-soft">{t('login.lead')}</p>

        <ol className="mt-8 space-y-3 text-ink">
          {['login.step1', 'login.step2', 'login.step3'].map((step, i) => (
            <li key={step} className="flex gap-4 text-[0.9375rem]">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/25 text-caption tabular-nums text-soft">
                {i + 1}
              </span>
              <span>{t(step)}</span>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={onLogin}
          disabled={redirecting}
          className="mt-10 inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-8 text-[0.9375rem] font-medium text-night transition-colors hover:bg-white/85 disabled:opacity-70 sm:w-auto"
        >
          {redirecting ? t('login.redirecting') : t('login.cta')}
        </button>
        {error && (
          <p role="alert" className="mt-4 text-sm text-love">
            {error}
          </p>
        )}

        <p className="mt-8 text-sm text-muted">{t('login.password')}</p>
        <p className="mt-2 text-sm text-muted">
          {t('login.noAccount')}{' '}
          <a href="https://www.themoviedb.org/signup" target="_blank" rel="noreferrer" className={link}>
            {t('login.signup')}
          </a>{' '}
          {t('login.or')}{' '}
          <Link to="/" className={link}>
            {t('login.guest')}
          </Link>
          .
        </p>
      </div>
    </div>
  );
};

export default Login;
