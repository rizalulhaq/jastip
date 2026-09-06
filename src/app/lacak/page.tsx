'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Order } from '@/types';

const STATUS_STEPS = [
  { key: 'diterima', label: 'Pesanan Diterima', icon: '📋' },
  { key: 'dimasak', label: 'Sedang Dimasak', icon: '🍳' },
  { key: 'diantar', label: 'Sedang Diantar', icon: '🛵' },
  { key: 'selesai', label: 'Selesai', icon: '✅' },
];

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
    <div className="container mx-auto p-6 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6 text-center">Lacak Pesanan</h1>

      <form onSubmit={(e) => handleSearch(e)} className="mb-8">
        <div className="flex gap-2">
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Masukkan Order ID (mis. JSP-20260906-001)"
            className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition disabled:opacity-50"
          >
            {loading ? 'Cek...' : 'Cek Status'}
          </button>
        </div>
      </form>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-xl font-bold">Order {order.order_id}</h2>
              <p className="text-gray-600">{order.customer_name}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              order.payment_status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
            }`}>
              {order.payment_status === 'paid' ? 'Sudah Bayar' : 'Belum Bayar'}
            </span>
          </div>

          <div className="space-y-4">
            {STATUS_STEPS.map((step) => {
              const currentIdx = getStepIndex(order.status);
              const stepIdx = getStepIndex(step.key);
              const isCompleted = currentIdx >= stepIdx;
              const isActive = currentIdx === stepIdx;

              return (
                <div key={step.key} className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                    isCompleted ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
                  } ${isActive ? 'ring-4 ring-green-200' : ''}`}>
                    {isCompleted ? '✓' : step.icon}
                  </div>
                  <div className="flex-1">
                    <p className={`font-medium ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                      {step.label}
                    </p>
                    {isActive && (
                      <p className="text-sm text-green-600">Saat ini</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t">
            <p className="text-sm text-gray-600">
              Terakhir diperbarui: {new Date(order.updated_at).toLocaleString('id-ID')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LacakPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto p-6 max-w-2xl text-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mx-auto mb-4" />
          <div className="h-12 bg-gray-200 rounded mb-4" />
        </div>
      </div>
    }>
      <LacakContent />
    </Suspense>
  );
}
