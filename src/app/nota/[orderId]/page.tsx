'use client';

import { Suspense, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Order, Review, CartItem } from '@/types';
import { formatCurrency } from '@/lib/pricing';
import { useCart } from '@/contexts/CartContext';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';

function StarDisplay({ rating, size = 20 }: { rating: number; size?: number }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={star <= rating ? 'text-accent' : 'text-neutral-300 dark:text-neutral-700'}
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

export default function NotaPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
          <div className="space-y-4">
            <Skeleton className="mx-auto h-10 w-48" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="ml-auto h-4 w-2/3" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      }
    >
      <NotaContent />
    </Suspense>
  );
}

function NotaContent() {
  const { orderId } = useParams();
  const router = useRouter();
  const { addToCart, clearCart } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [repeating, setRepeating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [orderRes, reviewRes] = await Promise.all([
        fetch(`/api/payment/${orderId}`),
        fetch(`/api/reviews/${orderId}`),
      ]);

      const orderData = await orderRes.json();
      if (orderData.success) {
        setOrder(orderData.order);
      }

      const reviewData = await reviewRes.json();
      if (reviewData.success) {
        setReview(reviewData.review);
      }
    } catch (error) {
      console.error('Gagal memuat data:', error);
    } finally {
      setLoading(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  async function handleRepeatOrder() {
    if (!order) return;
    setRepeating(true);
    try {
      const res = await fetch(`/api/orders/repeat/${order.order_id}`);
      const data = await res.json();
      if (data.success && data.items) {
        clearCart();
        data.items.forEach((item: CartItem) => {
          addToCart(item);
        });
        router.push('/cart');
      }
    } catch (error) {
      console.error('Gagal mengambil data order:', error);
    } finally {
      setRepeating(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="space-y-6" aria-busy="true" aria-label="Memuat nota">
          <Skeleton className="mx-auto h-10 w-48" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-56" />
          <div className="space-y-2 pt-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24 text-center">
        <p className="eyebrow text-primary">Pesanan</p>
        <h1 className="display-lg mt-4 text-3xl text-secondary dark:text-white">
          Order Tidak Ditemukan
        </h1>
        <Link href="/" className="btn btn-outline mt-8">
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const orderAny = order as any;
  const hasLocation = orderAny.customer_lat && orderAny.customer_lon;
  const googleMapsUrl = hasLocation
    ? `https://www.google.com/maps?q=${orderAny.customer_lat},${orderAny.customer_lon}`
    : null;

  const canReview = order.status === 'selesai' && !review;

  const statusBadgeClass =
    order.status === 'selesai'
      ? 'bg-status-selesai/10 text-status-selesai'
      : order.status === 'dibatalkan'
      ? 'bg-status-dibatalkan/10 text-status-dibatalkan'
      : 'bg-status-diterima/10 text-status-diterima';

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="nota-printable bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8">
        {/* Kop struk */}
        <Reveal className="text-center">
          <h1 className="display-lg text-3xl text-primary">JASPREK</h1>
          <p className="eyebrow mt-3 text-neutral-500 dark:text-neutral-400">Nota Pembelian</p>
        </Reveal>

        {/* Meta order */}
        <Reveal delay={1}>
          <div className="mt-6 space-y-3 border-t border-b border-neutral-200 dark:border-neutral-800 py-4">
          <div className="flex items-baseline justify-between gap-4">
            <span className="eyebrow shrink-0 text-neutral-500 dark:text-neutral-400">Order ID</span>
            <span className="break-all text-right font-mono text-sm font-medium text-secondary dark:text-white">
              {order.order_id}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="eyebrow shrink-0 text-neutral-500 dark:text-neutral-400">Tanggal</span>
            <span className="text-sm text-secondary dark:text-white">
              {new Date(order.created_at).toLocaleDateString('id-ID')}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="eyebrow shrink-0 text-neutral-500 dark:text-neutral-400">Status</span>
            <span className={`eyebrow px-2 py-1 ${statusBadgeClass}`}>
              {order.status.toUpperCase()}
            </span>
          </div>
        </div>
        </Reveal>

        {/* Item */}
        <Reveal delay={2}>
        <div className="mt-6">
          <p className="eyebrow text-neutral-500 dark:text-neutral-400">Item</p>
          <div className="mt-3 space-y-2">
            {order.items?.map((item: any, idx: number) => (
              <div
                key={idx}
                className="flex items-baseline justify-between gap-4 text-sm transition-colors"
              >
                <span className="text-secondary dark:text-white">
                  {item.nama} x{item.qty}
                </span>
                <span className="shrink-0 text-right font-mono text-neutral-700 dark:text-neutral-300">
                  {formatCurrency(item.harga * item.qty)}
                </span>
              </div>
            ))}
          </div>
        </div>
        </Reveal>

        {/* Rincian total */}
        <Reveal delay={3}>
        <div className="mt-6 border-t border-neutral-200 dark:border-neutral-800 pt-4 space-y-2">
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Subtotal</span>
            <span className="shrink-0 font-mono text-secondary dark:text-white">
              {formatCurrency(order.subtotal)}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Jasa Jasprek</span>
            <span className="shrink-0 font-mono text-secondary dark:text-white">
              {formatCurrency(order.jasa_jasprek)}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Ongkir</span>
            <span className="shrink-0 font-mono text-secondary dark:text-white">
              {order.ongkir === 0 ? 'GRATIS' : formatCurrency(order.ongkir)}
            </span>
          </div>
          {Number(orderAny.diskon || 0) > 0 && (
            <div className="flex items-baseline justify-between gap-4 text-sm text-status-selesai">
              <span>Diskon {orderAny.voucher_kode ? `(${orderAny.voucher_kode})` : ''}</span>
              <span className="shrink-0 font-mono">-{formatCurrency(orderAny.diskon)}</span>
            </div>
          )}
          <div className="hairline mt-4 flex items-baseline justify-between gap-4 pt-4">
            <span className="eyebrow text-secondary dark:text-white">Total</span>
            <span className="display-xl text-3xl text-primary">{formatCurrency(order.total)}</span>
          </div>
        </div>
        </Reveal>

        {/* Review Section */}
        {review && (
          <Reveal delay={1}>
          <div className="hairline mt-6 pt-4">
            <div className="flex items-center justify-between gap-3">
              <p className="eyebrow text-neutral-500 dark:text-neutral-400">Review Anda</p>
              <StarDisplay rating={review.rating} size={16} />
            </div>
            {review.comment && (
              <p className="mt-3 text-sm text-neutral-700 dark:text-neutral-300">{review.comment}</p>
            )}
            <p className="mt-2 text-xs text-neutral-400 dark:text-neutral-500">
              {new Date(review.created_at).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
          </Reveal>
        )}

        {googleMapsUrl && (
          <Reveal delay={2}>
          <div className="mt-6">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-arrow w-full"
            >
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
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              Lihat Lokasi di Maps
            </a>
          </div>
          </Reveal>
        )}
      </div>

      <Reveal delay={2} className="mt-8 print-hidden">
        <div className="space-y-3">
        <div className="hairline flex items-start gap-3 pt-4">
          <svg
            className="h-5 w-5 shrink-0 text-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
            />
          </svg>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Simpan atau screenshot nota ini sebagai bukti pembayaran
          </p>
        </div>

        {/* Tombol Cetak Nota */}
        <button
          onClick={handlePrint}
          className="btn btn-solid btn-arrow w-full"
        >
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
              d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
            />
          </svg>
          Cetak Nota
        </button>

        {/* Tombol Pesan Lagi */}
        <button
          onClick={handleRepeatOrder}
          disabled={repeating}
          className="btn btn-outline btn-arrow w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {repeating ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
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
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          )}
          {repeating ? 'Memproses...' : 'Pesan Lagi'}
        </button>

        {/* Tombol Beri Rating */}
        {canReview && (
          <Link
            href={`/review/${order.order_id}`}
            className="btn btn-outline btn-arrow w-full"
          >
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
                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
              />
            </svg>
            Beri Rating
          </Link>
        )}

        <Link
          href={`/lacak?orderId=${order.order_id}`}
          className="btn btn-primary btn-arrow w-full"
        >
          Lacak Pesanan
        </Link>
        <Link
          href="/"
          className="btn btn-outline w-full"
        >
          Kembali ke Beranda
        </Link>
        </div>
      </Reveal>
    </div>
  );
}
