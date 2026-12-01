'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
import { Review } from '@/types';

function StarDisplay({ rating, size = 18 }: { rating: number; size?: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={star <= rating ? 'text-accent' : 'text-black/15 dark:text-white/20'}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={star <= rating ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
          />
        </svg>
      ))}
    </div>
  );
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  async function fetchReviews() {
    try {
      const res = await fetch('/api/reviews');
      const data = await res.json();
      if (data.success) {
        setReviews(data.reviews);
      }
    } catch (error) {
      console.error('Gagal memuat data review:', error);
    } finally {
      setLoading(false);
    }
  }

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '0.0';

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  return (
    <AdminGuard>
      <div className="flex flex-col md:flex-row min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-w-0">
          <div className="mb-6">
            <p className="eyebrow text-primary mb-3">Umpan Balik Pelanggan</p>
            <h1 className="display-lg text-3xl sm:text-4xl text-secondary dark:text-white">Review &amp; Rating</h1>
          </div>
          <div className="hairline mb-6" />

          {/* Ringkasan Rating */}
          <div className="grid md:grid-cols-2 gap-4 lg:gap-6 mb-8">
            <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6">
              <div className="hairline pt-3 mb-5">
                <p className="eyebrow text-gray-500 dark:text-gray-400">Distribusi Rating</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center shrink-0">
                  <p className="display-lg text-4xl text-primary">
                    {averageRating}
                  </p>
                  <StarDisplay rating={Math.round(parseFloat(averageRating))} size={20} />
                  <p className="eyebrow text-[0.55rem] text-gray-400 dark:text-gray-500 mt-2">
                    {reviews.length} review
                  </p>
                </div>
                <div className="flex-1 space-y-2 min-w-0">
                  {ratingCounts.map(({ star, count }) => (
                    <div key={star} className="flex items-center gap-2">
                      <span className="eyebrow text-[0.6rem] text-gray-500 dark:text-gray-400 w-4">{star}</span>
                      <svg
                        className="w-4 h-4 text-accent shrink-0"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      <div className="flex-1 bg-black/10 dark:bg-white/15 rounded-full h-1.5 min-w-0">
                        <div
                          className="bg-accent h-1.5 rounded-full transition-all"
                          style={{
                            width:
                              reviews.length > 0
                                ? `${(count / reviews.length) * 100}%`
                                : '0%',
                          }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 w-8 text-right">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6">
              <div className="hairline pt-3 mb-5">
                <p className="eyebrow text-gray-500 dark:text-gray-400">Statistik</p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="text-center p-4 bg-black/5 dark:bg-white/5 rounded">
                  <p className="display-lg text-2xl text-secondary dark:text-white">
                    {reviews.length}
                  </p>
                  <p className="eyebrow text-[0.55rem] text-gray-500 dark:text-gray-400 mt-1.5">Total Review</p>
                </div>
                <div className="text-center p-4 bg-black/5 dark:bg-white/5 rounded">
                  <p className="display-lg text-2xl text-accent-dark dark:text-accent">
                    {averageRating}
                  </p>
                  <p className="eyebrow text-[0.55rem] text-gray-500 dark:text-gray-400 mt-1.5">Rata-rata Rating</p>
                </div>
                <div className="text-center p-4 bg-black/5 dark:bg-white/5 rounded">
                  <p className="display-lg text-2xl text-status-selesai">
                    {reviews.filter((r) => r.rating >= 4).length}
                  </p>
                  <p className="eyebrow text-[0.55rem] text-gray-500 dark:text-gray-400 mt-1.5">Rating Bagus (4-5)</p>
                </div>
                <div className="text-center p-4 bg-black/5 dark:bg-white/5 rounded">
                  <p className="display-lg text-2xl text-status-dibatalkan">
                    {reviews.filter((r) => r.rating <= 2).length}
                  </p>
                  <p className="eyebrow text-[0.55rem] text-gray-500 dark:text-gray-400 mt-1.5">Rating Buruk (1-2)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Daftar Review */}
          <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg overflow-hidden">
            <div className="px-4 py-3.5 border-b border-black/10 dark:border-white/10">
              <h2 className="eyebrow text-gray-500 dark:text-gray-400">Semua Review</h2>
            </div>
            <div className="divide-y divide-black/5 dark:divide-white/10">
              {loading ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  Memuat data review...
                </div>
              ) : reviews.length === 0 ? (
                <div className="p-8 text-center">
                  <svg
                    className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  <p className="eyebrow text-gray-500 dark:text-gray-400">Belum ada review</p>
                </div>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-3 mb-1.5">
                          <h4 className="title-lg text-sm text-secondary dark:text-white">{review.customer_name}</h4>
                          <StarDisplay rating={review.rating} size={14} />
                        </div>
                        <p className="text-xs text-gray-400 dark:text-gray-500 font-mono mb-2">
                          {review.order_id}
                        </p>
                        {review.comment && (
                          <p className="text-sm text-gray-600 dark:text-gray-300 bg-black/5 dark:bg-white/5 p-3 rounded">
                            {review.comment}
                          </p>
                        )}
                      </div>
                      <p className="eyebrow text-[0.55rem] text-gray-400 dark:text-gray-500 whitespace-nowrap">
                        {new Date(review.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
