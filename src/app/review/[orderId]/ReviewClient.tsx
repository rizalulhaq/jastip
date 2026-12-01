'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Order } from '@/types';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';

function StarIcon({ filled, size = 32 }: { filled: boolean; size?: number }) {
  return (
    <svg
      className={`transition-colors ${
        filled ? 'text-accent' : 'text-neutral-300 dark:text-neutral-700'
      } hover:text-accent`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
      />
    </svg>
  );
}

export default function ReviewPage() {
  const { orderId } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [existingReview, setExistingReview] = useState<boolean>(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      // Fetch order
      const orderRes = await fetch(`/api/payment/${orderId}`);
      const orderData = await orderRes.json();

      if (orderData.success) {
        setOrder(orderData.order);
        setCustomerName(orderData.order.customer_name || '');
        setCustomerPhone(orderData.order.customer_phone || '');

        // Cek apakah sudah ada review
        const reviewRes = await fetch(`/api/reviews/${orderId}`);
        if (reviewRes.ok) {
          const reviewData = await reviewRes.json();
          if (reviewData.success) {
            setExistingReview(true);
          }
        }
      }
    } catch (err) {
      console.error('Gagal memuat data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (rating === 0) {
      setError('Pilih rating bintang terlebih dahulu');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          rating,
          comment,
          customerName,
          customerPhone,
        }),
      });

      const data = await res.json();

      if (data.success) {
        router.push(`/nota/${orderId}`);
      } else {
        setError(data.error || 'Gagal mengirim review');
      }
    } catch (err) {
      setError('Terjadi kesalahan, coba lagi');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="space-y-6" aria-busy="true" aria-label="Memuat formulir review">
          <Skeleton className="mx-auto h-4 w-40" />
          <Skeleton className="mx-auto h-9 w-48" />
          <div className="flex justify-center gap-2 pt-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-11 w-11" />
            ))}
          </div>
          <div className="space-y-4 pt-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24 text-center">
        <p className="eyebrow text-primary">Review</p>
        <h1 className="display-lg mt-4 text-3xl text-secondary dark:text-white">
          Order Tidak Ditemukan
        </h1>
        <Link href="/" className="btn btn-outline mt-8">
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  if (order.status !== 'selesai') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <Reveal delay={1}>
        <div className="border border-neutral-200 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-900">
          <svg
            className="mx-auto h-14 w-14 text-neutral-400 dark:text-neutral-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="eyebrow mt-6 text-neutral-500 dark:text-neutral-400">Belum Selesai</p>
          <h1 className="display-lg mt-3 text-2xl text-secondary dark:text-white sm:text-3xl">
            Belum Bisa Direview
          </h1>
          <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-400">
            Pesanan harus selesai terlebih dahulu sebelum bisa diberi review.
          </p>
          <Link href={`/nota/${orderId}`} className="btn btn-primary mt-6 w-full">
            Lihat Nota
          </Link>
        </div>
        </Reveal>
      </div>
    );
  }

  if (existingReview) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <Reveal delay={1}>
        <div className="border border-neutral-200 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-900">
          <svg
            className="mx-auto h-14 w-14 text-status-selesai"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="eyebrow mt-6 text-neutral-500 dark:text-neutral-400">Terima Kasih</p>
          <h1 className="display-lg mt-3 text-2xl text-secondary dark:text-white sm:text-3xl">
            Sudah Direview
          </h1>
          <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-400">
            Anda sudah memberikan review untuk pesanan ini.
          </p>
          <Link href={`/nota/${orderId}`} className="btn btn-primary mt-6 w-full">
            Lihat Nota
          </Link>
        </div>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <Reveal delay={1}>
      <div className="border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
        <header className="text-center">
          <p className="eyebrow text-primary">Review Pesanan</p>
          <h1 className="display-lg mt-3 text-3xl text-secondary dark:text-white">Beri Rating</h1>
          <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-400">
            Bagaimana pengalaman Anda dengan pesanan ini?
          </p>
          <p className="mt-2 font-mono text-xs text-neutral-400 dark:text-neutral-500">
            {order.order_id}
          </p>
        </header>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {/* Star Rating */}
          <div>
            <p className="eyebrow text-center text-neutral-500 dark:text-neutral-400">
              Rating Pesanan
            </p>
            <div className="mt-4 flex justify-center gap-1 sm:gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="flex min-h-11 min-w-11 items-center justify-center p-1 transition-transform hover:scale-110 active:scale-95"
                  aria-label={`Beri rating ${star} bintang`}
                >
                  <StarIcon filled={star <= (hoverRating || rating)} size={44} />
                </button>
              ))}
            </div>
            <p className="mt-3 text-center text-sm text-neutral-500 dark:text-neutral-400">
              {rating === 0 && 'Klik bintang untuk memberi rating'}
              {rating === 1 && 'Sangat Buruk'}
              {rating === 2 && 'Buruk'}
              {rating === 3 && 'Cukup'}
              {rating === 4 && 'Bagus'}
              {rating === 5 && 'Sangat Bagus'}
            </p>
          </div>

          {/* Nama */}
          <div>
            <label
              htmlFor="review-name"
              className="eyebrow block text-neutral-500 dark:text-neutral-400"
            >
              Nama Lengkap
            </label>
            <input
              id="review-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-2 min-h-11 w-full border-b border-neutral-300 bg-transparent px-1 py-3 text-secondary outline-none transition-colors placeholder:text-neutral-400 focus:border-primary dark:border-neutral-700 dark:text-white"
              placeholder="Masukkan nama Anda"
              required
            />
          </div>

          {/* No. HP */}
          <div>
            <label
              htmlFor="review-phone"
              className="eyebrow block text-neutral-500 dark:text-neutral-400"
            >
              Nomor Telepon
            </label>
            <input
              id="review-phone"
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="mt-2 min-h-11 w-full border-b border-neutral-300 bg-transparent px-1 py-3 text-secondary outline-none transition-colors placeholder:text-neutral-400 focus:border-primary dark:border-neutral-700 dark:text-white"
              placeholder="08xxxxxxxxxx"
              required
            />
          </div>

          {/* Komentar */}
          <div>
            <label
              htmlFor="review-comment"
              className="eyebrow block text-neutral-500 dark:text-neutral-400"
            >
              Komentar{' '}
              <span className="font-normal normal-case tracking-normal text-neutral-400">
                (opsional)
              </span>
            </label>
            <textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="mt-2 w-full resize-none border-b border-neutral-300 bg-transparent px-1 py-3 text-secondary outline-none transition-colors placeholder:text-neutral-400 focus:border-primary dark:border-neutral-700 dark:text-white"
              placeholder="Ceritakan pengalaman Anda..."
            />
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-3 border-l-2 border-status-dibatalkan bg-status-dibatalkan/10 px-4 py-3 dark:bg-status-dibatalkan/15">
              <svg
                className="h-5 w-5 shrink-0 text-status-dibatalkan"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-sm text-status-dibatalkan">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || rating === 0}
            className="btn btn-solid btn-arrow w-full disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Mengirim...
              </>
            ) : (
              <>
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
                Kirim Review
              </>
            )}
          </button>

          {/* Batal */}
          <Link
            href={`/nota/${orderId}`}
            className="eyebrow block text-center text-neutral-500 transition-colors hover:text-primary dark:text-neutral-400"
          >
            Kembali ke Nota
          </Link>
        </form>
      </div>
      </Reveal>
    </div>
  );
}
