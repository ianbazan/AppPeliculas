import React, { useEffect, useRef } from 'react';
import { HiXMark } from 'react-icons/hi2';
import { useI18n } from '../i18n/I18nContext';

const TrailerModal = ({ trailer, title, onClose }) => {
  const closeRef = useRef(null);
  const { t } = useI18n();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCloseRef.current();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!trailer) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('movie.trailerOf', { title })}
      className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-10"
      onClick={onClose}
    >
      <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute -top-12 right-0 inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-ink hover:text-accent"
        >
          <HiXMark className="h-5 w-5" /> {t('movie.close')}
        </button>
        <div className="aspect-video overflow-hidden rounded-xl bg-black shadow-2xl">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`}
            title={t('movie.trailerOf', { title })}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};

export default TrailerModal;
