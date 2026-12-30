import React, { useEffect, useState } from 'react';
import { HiArrowUp } from 'react-icons/hi2';
import { useI18n } from '../i18n/I18nContext';

const ScrollToTopButton = () => {
  const [visible, setVisible] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 1200);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={t('scrollTop')}
      className="fixed bottom-6 right-6 z-30 grid h-12 w-12 animate-fade-in place-items-center rounded-full bg-black/70 backdrop-blur transition hover:bg-black"
    >
      <HiArrowUp className="h-5 w-5" />
    </button>
  );
};

export default ScrollToTopButton;
