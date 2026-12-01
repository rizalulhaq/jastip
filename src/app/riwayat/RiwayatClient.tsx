'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Order, CartItem } from '@/types';
import { formatCurrency } from '@/lib/pricing';
import { useCart } from '@/contexts/CartContext';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';

/* Delay bertingkat 1-4 untuk reveal daftar pesanan */
const ROW_DELAYS = [1, 2, 3, 4] as const;

const STATUS_LABELS: Record<string, string> = {
  pending: 'Menunggu',
  diterima: 'Diterima',
  dimasak: 'Dimasak',
  diantar: 'Diantar',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
};

/* Badge status uppercase kecil — pakai token warna status */
const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-status-pending/10 text-status-pending',
  diterima: 'bg-status-diterima/10 text-status-diterima',
  dimasak: 'bg-status-dimasak/15 text-status-dimasak',
  diantar: 'bg-status-diantar/10 text-status-diantar',
  selesai: 'bg-status-selesai/10 text-status-selesai',
  dibatalkan: 'bg-status-dibatalkan/10 text-status-dibatalkan',
};

export default function RiwayatPage() {
  const router = useRouter();
  const { addToCart, clearCart } = useCart();
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [repeatingId, setRepeatingId] = useState<string | null>(null);

  async function handleRepeatOrder(e: React.MouseEvent, orderId: string) {
    e.preventDefault();
    e.stopPropagation();
    setRepeatingId(orderId);
    try {
      const res = await fetch(`/api/orders/repeat/${orderId}`);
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
      setRepeatingId(null);
    }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) return;

    setLoading(true);
    setError('');
    setSearched(true);

    try {
      const res = await fetch(
        `/api/orders/history?phone=${encodeURIComponent(phone.trim())}`
      );
      const data = await res.json();

      if (data.success) {
        setOrders(data.orders);
      } else {
        setError(data.error || 'Gagal mengambil data');
        setOrders([]);
      }
    } catch {
      setError('Terjadi kesalahan, coba lagi');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  function getItemSummary(items: Order['items']): string {
    if (!items || items.length === 0) return 'Tidak ada item';
    if (items.length === 1) return `${items[0].nama} x${items[0].qty}`;
    return `${items[0].nama} x${items[0].qty} +${items.length - 1} item lainnya`;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24">
      <div className="max-w-3xl">
        {/* Header */}
        <Reveal>
          <header className="text-center sm:text-left">
            <p className="eyebrow flex items-center justify-center gap-2 text-primary sm:justify-start">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
              Pesanan Kamu
            </p>
            <h1 className="display-xl mt-5 text-[clamp(2.25rem,8vw,4.5rem)] text-secondary dark:text-white">
              Riwayat Pesanan
            </h1>
            <p className="mt-5 text-base text-neutral-600 dark:text-neutral-400">
              Cek semua pesanan kamu berdasarkan nomor HP.
            </p>
          </header>
        </Reveal>

        {/* Form pencarian */}
        <Reveal delay={1}>
        <form onSubmit={handleSearch} className="hairline mt-10 pt-6">
          <label
            htmlFor="phone"
            className="eyebrow block text-neutral-500 dark:text-neutral-400"
          >
            Nomor HP
          </label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <svg
                  className="h-5 w-5 text-neutral-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
              </div>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08xxx"
                className="min-h-11 w-full border border-neutral-300 bg-white py-3 pl-10 pr-4 text-sm text-secondary outline-none transition-colors placeholder:text-neutral-400 focus:border-primary dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !phone.trim()}
              className="btn btn-primary w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Mencari...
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
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  Cari
                </>
              )}
            </button>
          </div>
        </form>
        </Reveal>

        {/* Skeleton baris saat mencari riwayat */}
        {loading && (
          <div className="mt-10" aria-busy="true" aria-label="Memuat riwayat pesanan">
            <Skeleton className="h-3 w-64" />
            <div className="mt-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="hairline flex flex-col gap-4 py-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-4 w-44" />
                      <Skeleton className="h-5 w-20" />
                    </div>
                    <Skeleton className="h-3 w-52" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                  <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:items-end sm:gap-3">
                    <Skeleton className="h-6 w-28" />
                    <Skeleton className="h-10 w-32" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-start gap-3 border-l-2 border-status-dibatalkan bg-status-dibatalkan/10 px-4 py-3 text-sm text-status-dibatalkan dark:bg-status-dibatalkan/15">
            <svg
              className="h-5 w-5 shrink-0"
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
            {error}
          </div>
        )}

        {/* Empty state */}
        {searched && !loading && orders.length === 0 && !error && (
          <div className="hairline mt-10 py-12 text-center">
            <p className="title-lg text-lg text-secondary dark:text-white sm:text-xl">
              Belum ada riwayat pesanan
            </p>
            <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
              untuk nomor {phone}
            </p>
            <Link href="/menu" className="btn btn-primary mt-6">
              Mulai Pesan
            </Link>
          </div>
        )}

        {/* Daftar pesanan */}
        {orders.length > 0 && (
          <Reveal delay={1}>
          <div className="mt-10">
            <p className="eyebrow text-neutral-500 dark:text-neutral-400">
              Ditemukan {orders.length} pesanan untuk nomor {phone}
            </p>

            <div className="mt-4">
              {orders.map((order, idx) => (
                <Reveal key={order.id} delay={ROW_DELAYS[idx % ROW_DELAYS.length]}>
                <Link
                  href={`/nota/${order.order_id}`}
                  className="hairline block py-6 transition-colors"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-sm font-semibold text-secondary dark:text-white">
                          {order.order_id}
                        </span>
                        <span
                          className={`eyebrow px-2 py-0.5 ${
                            STATUS_STYLES[order.status] || 'bg-status-pending/10 text-status-pending'
                          }`}
                        >
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
                        {new Date(order.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      <p className="mt-2 truncate text-sm text-neutral-600 dark:text-neutral-400">
                        {getItemSummary(order.items)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:items-end sm:gap-3">
                      <p className="display-lg text-xl text-primary">
                        {formatCurrency(order.total)}
                      </p>
                      <button
                        onClick={(e) => handleRepeatOrder(e, order.order_id)}
                        disabled={repeatingId === order.order_id}
                        className="btn btn-outline btn-arrow w-full disabled:opacity-50 sm:w-auto"
                      >
                        {repeatingId === order.order_id ? (
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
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
                        Pesan Lagi
                      </button>
                    </div>
                  </div>
                </Link>
                </Reveal>
              ))}
            </div>
          </div>
          </Reveal>
        )}
      </div>
    </div>
  );
}
