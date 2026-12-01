'use client';

import { useState, useEffect } from 'react';
import StarRating from '@/components/ui/StarRating';
import SectionHead from '@/components/ui/SectionHead';

interface Review {
  id: string;
  order_id: string;
  rating: number;
  comment: string;
  customer_name: string;
  created_at: string;
}

// Warna avatar deterministik dari nama (tampil "random" tapi konsisten)
const AVATAR_COLORS = [
  'bg-primary text-white',
  'bg-accent text-secondary',
  'bg-emerald-500 text-white',
  'bg-sky-500 text-white',
  'bg-violet-500 text-white',
  'bg-amber-500 text-white',
  'bg-rose-500 text-white',
  'bg-indigo-500 text-white',
];

function colorFromName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function TestimoniSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reviews/latest')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.reviews)) setReviews(data.reviews);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Sembunyikan section jika loading selesai dan tidak ada review dengan komentar
  if (loading || reviews.length === 0) return null;

  return (
    <section className="bg-gray-50 py-16 dark:bg-gray-900 sm:py-24">
      <div className="max-w-6xl mx-auto px-4">
        <SectionHead label="Testimoni" title="Apa kata mereka?" />
        <p className="mt-4 max-w-xl text-sm text-gray-600 dark:text-gray-400 sm:text-base">
          Testimoni dari pelanggan yang sudah pesan geprek di JASPREK
        </p>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-3">
          {reviews.map((review) => (
            <figure
              key={review.id}
              className="card-lift hairline group flex h-full flex-col gap-4 pt-6 transition-colors hover:border-primary"
            >
              {/* Quote icon */}
              <svg
                className="h-7 w-7 shrink-0 text-primary/40 transition-colors group-hover:text-primary"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M7.17 6A5.17 5.17 0 002 11.17V18h6.5v-6.5H5.5c0-1.93 1.57-3.5 3.5-3.5V6H7.17zm9.66 0A5.17 5.17 0 0011.66 11.17V18h6.5v-6.5h-3c0-1.93 1.57-3.5 3.5-3.5V6h-1.83z" />
              </svg>

              <StarRating rating={review.rating} size="w-4 h-4" />

              <blockquote className="flex-1 text-base italic leading-relaxed text-secondary sm:text-lg dark:text-gray-200">
                &ldquo;{review.comment}&rdquo;
              </blockquote>

              <figcaption className="flex items-center gap-3 border-t border-secondary/10 pt-4 dark:border-white/10">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${colorFromName(
                    review.customer_name
                  )}`}
                  aria-hidden="true"
                >
                  {getInitials(review.customer_name)}
                </div>
                <div className="min-w-0">
                  <p className="title-lg truncate text-sm text-secondary dark:text-white">{review.customer_name}</p>
                  <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{formatDate(review.created_at)}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
