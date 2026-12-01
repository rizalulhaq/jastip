'use client';

import { useId } from 'react';

const STAR_PATH =
  'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z';

const ACCENT_COLOR = '#FFD60A';

interface StarRatingProps {
  /** Rating 0 sampai 5 (boleh desimal untuk bintang setengah) */
  rating: number;
  /** Class Tailwind untuk ukuran bintang, contoh: "w-4 h-4" atau "w-6 h-6" */
  size?: string;
  /** Tampilkan nilai rating angka di sebelah bintang */
  showValue?: boolean;
}

export default function StarRating({ rating, size = 'w-5 h-5', showValue = false }: StarRatingProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const safeRating = Math.min(Math.max(rating, 0), 5);

  return (
    <span
      className="inline-flex items-center gap-1"
      role="img"
      aria-label={`Rating ${safeRating.toFixed(1)} dari 5 bintang`}
    >
      <span className="inline-flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const fill = Math.min(Math.max(safeRating - (star - 1), 0), 1);
          const gradientId = `${uid}-star-${star}`;
          const isFull = fill >= 1;
          const isEmpty = fill <= 0;

          return (
            <svg
              key={star}
              className={`${size} ${isEmpty ? 'text-gray-300 dark:text-gray-600' : 'text-accent'}`}
              viewBox="0 0 24 24"
              fill={isFull ? ACCENT_COLOR : isEmpty ? 'none' : `url(#${gradientId})`}
              stroke={isEmpty ? 'currentColor' : ACCENT_COLOR}
              strokeWidth={1.5}
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {!isFull && !isEmpty && (
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                    <stop offset={`${fill * 100}%`} stopColor={ACCENT_COLOR} />
                    <stop offset={`${fill * 100}%`} stopColor={ACCENT_COLOR} stopOpacity="0" />
                  </linearGradient>
                </defs>
              )}
              <path d={STAR_PATH} />
            </svg>
          );
        })}
      </span>
      {showValue && (
        <span className="font-bold text-sm text-gray-700 dark:text-gray-200">
          {safeRating.toFixed(1)}
        </span>
      )}
    </span>
  );
}
