import React, { useState } from 'react';
import { HiOutlineStar, HiStar } from 'react-icons/hi2';
import { useI18n } from '../i18n/I18nContext';

/**
 * Calificación de 1 a 10 representada con 5 estrellas (cada media estrella = 1 punto).
 * TMDB acepta valores de 0.5 a 10.
 */
const RatingStars = ({ value = 0, onRate, disabled }) => {
  const [hover, setHover] = useState(0);
  const { t } = useI18n();
  const shown = hover || value;

  return (
    <div
      role="radiogroup"
      aria-label={t('rating.title')}
      className="inline-flex items-center"
      onMouseLeave={() => setHover(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = shown >= star * 2 ? 1 : shown >= star * 2 - 1 ? 0.5 : 0;
        return (
          <span key={star} className="relative h-8 w-8">
            <HiOutlineStar className="absolute inset-0 h-8 w-8 text-muted/70" aria-hidden="true" />
            {fill > 0 && (
              <HiStar
                className="absolute inset-0 h-8 w-8 text-accent"
                style={fill === 0.5 ? { clipPath: 'inset(0 50% 0 0)' } : undefined}
                aria-hidden="true"
              />
            )}
            {[star * 2 - 1, star * 2].map((points, half) => (
              <button
                key={points}
                type="button"
                role="radio"
                aria-checked={value === points}
                aria-label={t('rating.outOf', { n: points })}
                disabled={disabled}
                onMouseEnter={() => setHover(points)}
                onFocus={() => setHover(points)}
                onBlur={() => setHover(0)}
                onClick={() => onRate(points)}
                className={`absolute inset-y-0 w-1/2 rounded-sm disabled:cursor-not-allowed ${
                  half ? 'right-0' : 'left-0'
                }`}
              />
            ))}
          </span>
        );
      })}
    </div>
  );
};

export default RatingStars;
