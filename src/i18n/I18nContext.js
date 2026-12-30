import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import strings from './strings';

export const LANGUAGES = {
  es: { label: 'Español', short: 'ES', tmdb: 'es-ES', locale: 'es-ES' },
  en: { label: 'English', short: 'EN', tmdb: 'en-US', locale: 'en-US' },
};

const STORAGE_KEY = 'pilecola.lang';
const I18nContext = createContext(null);

function initialLang() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && LANGUAGES[saved]) return saved;
  const browser = (navigator.language || 'es').slice(0, 2);
  return LANGUAGES[browser] ? browser : 'es';
}

/** País del navegador (p. ej. "CL" de "es-CL"); se usa para "Dónde verla". */
function detectRegion(lang) {
  const tag = (navigator.languages || [navigator.language]).find((l) => /-[A-Z]{2}$/i.test(l));
  if (tag) return tag.slice(-2).toUpperCase();
  return lang === 'en' ? 'US' : 'ES';
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);

  const setLang = useCallback((next) => {
    if (!LANGUAGES[next]) return;
    localStorage.setItem(STORAGE_KEY, next);
    setLangState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback(
    (key, vars) => {
      const template = strings[lang][key] ?? strings.es[key] ?? key;
      return vars ? template.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '') : template;
    },
    [lang]
  );

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      tmdbLang: LANGUAGES[lang].tmdb,
      locale: LANGUAGES[lang].locale,
      region: detectRegion(lang),
    }),
    [lang, setLang, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
