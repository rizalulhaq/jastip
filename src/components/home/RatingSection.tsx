'use client';

import { useEffect, useState } from 'react';
import StarRating from '@/components/ui/StarRating';
import SectionHead from '@/components/ui/SectionHead';

interface RatingData {
  success: boolean;
  average: number;
  total: number;
  distribution: Record<string, number>;
}

const STAR_LEVELS = [5, 4, 3, 2, 1];

export default function RatingSection() {
  const [data, setData] = useState<RatingData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/rating')
      .then((res) => res.json())
      .then((result: RatingData) => {
        if (result.success) setData(result);
      })
      .catch((error) => {
        console.error('Gagal memuat rating:', error);
      })
      .finally(() => setLoading(false));
  }, []);

  // Sembunyikan section selama loading atau jika belum ada review
  if (loading || !data || data.total === 0) return null;

  const { average, total, distribution } = data;

  return (
    <section className="bg-gray-50 py-16 dark:bg-gray-900 sm:py-24" aria-labelledby="rating-heading">
      <div className="max-w-6xl mx-auto px-4">
        <div id="rating-heading">
          <SectionHead label="Rating Publik" title="Rating dari pelanggan" />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2 md:items-start">
          {/* Rating rata-rata */}
          <div className="flex flex-col gap-3">
            <p
              className="display-xl text-[clamp(4rem,14vw,8rem)] leading-none text-primary"
              aria-label={`Rating rata-rata ${average.toFixed(1)} dari 5`}
            >
              {average.toFixed(1)}
            </p>
            <StarRating rating={average} size="w-7 h-7" />
            <p className="text-sm text-gray-500 dark:text-gray-400">dari {total} review</p>
          </div>

          {/* Distribusi rating */}
          <div className="card-lift hairline space-y-3 pt-6" aria-label="Distribusi rating">
            {STAR_LEVELS.map((star) => {
              const count = distribution[String(star)] ?? 0;
              const percent = Math.round((count / total) * 100);

              return (
                <div key={star} className="flex items-center gap-3">
                  <span className="flex w-10 shrink-0 items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                    {star}
                    <svg
                      className="h-3.5 w-3.5 text-accent"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                  </span>
                  <div
                    className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
                    role="progressbar"
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${star} bintang: ${percent}%`}
                  >
                    <div
                      className="h-full rounded-full bg-accent transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right text-xs text-gray-500 dark:text-gray-400">
                    {percent}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
