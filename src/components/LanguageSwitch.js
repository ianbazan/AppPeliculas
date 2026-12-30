import React from 'react';
import { LANGUAGES, useI18n } from '../i18n/I18nContext';

/** Selector de idioma segmentado: ES | EN */
const LanguageSwitch = ({ className = '' }) => {
  const { lang, setLang, t } = useI18n();

  return (
    <div role="group" aria-label={t('nav.language')} className={`inline-flex rounded-full border border-line p-0.5 ${className}`}>
      {Object.entries(LANGUAGES).map(([code, { short, label }]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          title={label}
          onClick={() => setLang(code)}
          className={`h-7 min-w-[2.5rem] rounded-full px-2.5 text-caption font-medium transition-colors ${
            lang === code ? 'bg-white text-night' : 'text-muted hover:text-ink'
          }`}
        >
          {short}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitch;
