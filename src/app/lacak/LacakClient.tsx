'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Order } from '@/types';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';

/* Delay bertingkat 1-4 untuk animasi reveal per langkah */
const STEP_DELAYS = [1, 2, 3, 4] as const;

const STATUS_STEPS = [
  { key: 'diterima', label: 'Pesanan Diterima', icon: 'clipboard' },
  { key: 'dimasak', label: 'Sedang Dimasak', icon: 'cooking' },
  { key: 'diantar', label: 'Sedang Diantar', icon: 'delivery' },
  { key: 'selesai', label: 'Selesai', icon: 'check' },
];

/* Token warna status (dipakai dot langkah & teks "Saat ini") */
const STATUS_DOT: Record<string, string> = {
  diterima: 'bg-status-diterima',
  dimasak: 'bg-status-dimasak',
  diantar: 'bg-status-diantar',
  selesai: 'bg-status-selesai',
};

const STATUS_TEXT: Record<string, string> = {
  diterima: 'text-status-diterima',
  dimasak: 'text-status-dimasak',
  diantar: 'text-status-diantar',
  selesai: 'text-status-selesai',
};

const STATUS_RING: Record<string, string> = {
  diterima: 'ring-status-diterima/30',
  dimasak: 'ring-status-dimasak/30',
  diantar: 'ring-status-diantar/30',
  selesai: 'ring-status-selesai/30',
};

function getStepIndex(status: string): number {
  const idx = STATUS_STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : -1;
}

function LacakContent() {
  const searchParams = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get('orderId') || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const id = searchParams.get('orderId');
    if (id) {
      setOrderId(id);
      handleSearch(null, id);
    }
  }, [searchParams]);

  async function handleSearch(e: React.FormEvent | null, id?: string) {
    e?.preventDefault();
    const searchId = id || orderId;
    if (!searchId.trim()) return;

    setLoading(true);
    setError('');
    setOrder(null);

    try {
      const res = await fetch(`/api/orders/${searchId}`);
      const data = await res.json();

      if (data.success) {
        setOrder(data.order);
      } else {
        setError('Pesanan tidak ditemukan');
      }
    } catch (error) {
      setError('Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <Reveal>
          <header className="text-center">
            <p className="eyebrow flex items-center justify-center gap-2 text-primary">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
              Status Real-Time
            </p>
            <h1 className="display-lg mt-4 text-3xl text-secondary dark:text-white sm:text-5xl">
              Lacak Pesanan
            </h1>
            <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-400 sm:text-base">
              Masukkan Order ID kamu untuk melihat posisi pesanan saat ini.
            </p>
          </header>
        </Reveal>

        {/* Form pencarian */}
        <Reveal delay={1}>
        <form onSubmit={(e) => handleSearch(e)} className="mt-10">
          <label
            htmlFor="lacak-order-id"
            className="eyebrow block text-neutral-500 dark:text-neutral-400"
          >
            Order ID
          </label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              id="lacak-order-id"
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Masukkan Order ID (mis. JSP-20260906-001)"
              className="min-h-11 w-full flex-1 border border-neutral-300 bg-white px-4 py-3 text-sm text-secondary outline-none transition-colors placeholder:text-neutral-400 focus:border-primary dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-arrow w-full sm:w-auto disabled:opacity-50"
            >
              {loading ? 'Cek...' : 'Cek Status'}
            </button>
          </div>
        </form>
        </Reveal>

        {error && (
          <div className="mt-6 border-l-2 border-status-dibatalkan bg-status-dibatalkan/10 px-4 py-3 text-sm text-status-dibatalkan dark:bg-status-dibatalkan/15">
            {error}
          </div>
        )}

        {/* Skeleton saat memuat data pesanan */}
        {loading && (
          <div
            className="mt-8 border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900"
            aria-busy="true"
            aria-label="Memuat data pesanan"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-3">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-7 w-56" />
                <Skeleton className="h-4 w-40" />
              </div>
              <Skeleton className="h-6 w-24 shrink-0" />
            </div>
            <div className="mt-8 space-y-0">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="hairline flex items-center gap-4 py-4">
                  <Skeleton className="h-3 w-3 shrink-0 rounded-full" />
                  <Skeleton className="h-3 flex-1 max-w-40" />
                </div>
              ))}
            </div>
            <div className="hairline mt-4 space-y-3 pt-4">
              <Skeleton className="h-3 w-56" />
            </div>
          </div>
        )}

        {order && (
          <Reveal delay={1}>
          <div className="mt-8 border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="eyebrow text-neutral-500 dark:text-neutral-400">Order</p>
                <h2 className="title-lg mt-2 break-all text-xl text-secondary dark:text-white sm:text-2xl">
                  {order.order_id}
                </h2>
                <p className="mt-1 break-words text-sm text-neutral-600 dark:text-neutral-400">
                  {order.customer_name}
                </p>
              </div>
              <span
                className={`eyebrow shrink-0 px-2.5 py-1 ${
                  order.payment_status === 'paid'
                    ? 'bg-status-selesai/10 text-status-selesai'
                    : 'bg-status-dimasak/15 text-status-dimasak'
                }`}
              >
                {order.payment_status === 'paid' ? 'Sudah Bayar' : 'Belum Bayar'}
              </span>
            </div>

            {/* Langkah status */}
            <div className="mt-8">
              {STATUS_STEPS.map((step, idx) => {
                const currentIdx = getStepIndex(order.status);
                const stepIdx = getStepIndex(step.key);
                const isCompleted = currentIdx >= stepIdx;
                const isActive = currentIdx === stepIdx;

                return (
                  <Reveal key={step.key} delay={STEP_DELAYS[idx % STEP_DELAYS.length]}>
                  <div className="hairline flex items-center gap-4 py-4">
                    <span
                      className={`h-3 w-3 shrink-0 rounded-full ${
                        isCompleted
                          ? STATUS_DOT[step.key] || 'bg-status-selesai'
                          : 'bg-neutral-200 dark:bg-neutral-700'
                      } ${isActive ? `ring-4 ${STATUS_RING[step.key] || 'ring-status-selesai/30'}` : ''}`}
                    />
                    <div className="flex-1">
                      <p
                        className={`eyebrow ${
                          isCompleted
                            ? 'text-secondary dark:text-white'
                            : 'text-neutral-400 dark:text-neutral-600'
                        }`}
                      >
                        {step.label}
                      </p>
                      {isActive && (
                        <p
                          className={`mt-1.5 text-xs font-semibold ${
                            STATUS_TEXT[step.key] || 'text-status-selesai'
                          }`}
                        >
                          Saat ini
                        </p>
                      )}
                    </div>
                    {isCompleted && !isActive && (
                      <svg
                        className={`h-4 w-4 shrink-0 ${STATUS_TEXT[step.key] || 'text-status-selesai'}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </div>
                  </Reveal>
                );
              })}
            </div>

            {/* Pembaruan & estimasi */}
            <div className="hairline mt-4 space-y-3 pt-4">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Terakhir diperbarui: {new Date(order.updated_at).toLocaleString('id-ID')}
              </p>

              {order.estimated_minutes &&
                order.status !== 'selesai' &&
                order.status !== 'dibatalkan' && (
                  <div className="flex items-center gap-3">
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
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      Estimasi tiba: <strong>{order.estimated_minutes} menit</strong>
                    </p>
                  </div>
                )}
            </div>
          </div>
          </Reveal>
        )}
      </div>
    </div>
  );
}

export default function LacakPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24">
          <div className="max-w-2xl mx-auto space-y-4">
            <Skeleton className="mx-auto h-4 w-40" />
            <Skeleton className="mx-auto h-12 w-64" />
            <Skeleton className="mx-auto h-4 w-80" />
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Skeleton className="h-12 flex-1" />
              <Skeleton className="h-12 w-36" />
            </div>
            <Skeleton className="mt-4 h-40 w-full" />
          </div>
        </div>
      }
    >
      <LacakContent />
    </Suspense>
  );
}
