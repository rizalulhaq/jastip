'use client';

import { Suspense, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { useToast } from '@/components/ui/Toast';
import { Order } from '@/types';
import { formatCurrency } from '@/lib/pricing';

export default function AdminOrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6">
          <div className="h-8 w-48 bg-black/10 dark:bg-white/10 rounded animate-pulse mb-6" />
          <div className="h-64 bg-black/10 dark:bg-white/10 rounded-lg animate-pulse" />
        </div>
      }
    >
      <AdminOrderDetailContent />
    </Suspense>
  );
}

function AdminOrderDetailContent() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    fetchOrder();
  }, [id]);

  async function fetchOrder() {
    try {
      const res = await fetch(`/api/admin/orders/${id}`);
      const data = await res.json();
      if (data.success) {
        setOrder(data.order);
        setAdminNotes(data.order.admin_notes || '');
      }
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(newStatus: string) {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (data.success) {
        setOrder((prev) => prev ? { ...prev, status: newStatus as Order['status'] } : null);
        showToast('Status berhasil diupdate');
      }
    } catch (error) {
      showToast('Gagal update status', 'error');
    } finally {
      setUpdating(false);
    }
  }

  async function markAsPaid() {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payment_status: 'paid' }),
      });

      const data = await res.json();
      if (data.success) {
        setOrder((prev) => prev ? { ...prev, payment_status: 'paid' } : null);
        showToast('Berhasil ditandai sebagai sudah bayar');
      }
    } catch (error) {
      showToast('Gagal update status bayar', 'error');
    } finally {
      setUpdating(false);
    }
  }

  async function saveAdminNotes() {
    setSavingNotes(true);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_notes: adminNotes }),
      });

      const data = await res.json();
      if (data.success) {
        setOrder((prev) => prev ? { ...prev, admin_notes: adminNotes } : null);
        showToast('Catatan admin berhasil disimpan');
      }
    } catch (error) {
      showToast('Gagal menyimpan catatan', 'error');
    } finally {
      setSavingNotes(false);
    }
  }

  if (loading) {
    return (
      <AdminGuard>
        <div className="flex flex-col md:flex-row min-h-screen">
          <AdminSidebar />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-black/10 dark:bg-white/10 rounded w-48" />
              <div className="h-64 bg-black/10 dark:bg-white/10 rounded-lg" />
            </div>
          </main>
        </div>
      </AdminGuard>
    );
  }

  if (!order) {
    return (
      <AdminGuard>
        <div className="flex flex-col md:flex-row min-h-screen">
          <AdminSidebar />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950">
            <p className="eyebrow text-gray-500 dark:text-gray-400">Pesanan tidak ditemukan</p>
          </main>
        </div>
      </AdminGuard>
    );
  }

  const orderAny = order as any;
  const hasLocation = orderAny.customer_lat && orderAny.customer_lon;
  const googleMapsUrl = hasLocation
    ? `https://www.google.com/maps?q=${orderAny.customer_lat},${orderAny.customer_lon}`
    : null;

  const statusFlow = ['diterima', 'dimasak', 'diantar', 'selesai'];

  const statusBadgeClass = (status: string) => {
    switch (status) {
      case 'selesai':
        return 'bg-status-selesai/10 text-status-selesai';
      case 'dibatalkan':
        return 'bg-status-dibatalkan/10 text-status-dibatalkan';
      case 'diterima':
        return 'bg-status-diterima/10 text-status-diterima';
      case 'dimasak':
        return 'bg-status-dimasak/15 text-status-dimasak';
      case 'diantar':
        return 'bg-status-diantar/10 text-status-diantar';
      default:
        return 'bg-black/5 text-gray-700 dark:bg-white/10 dark:text-gray-300';
    }
  };

  return (
    <AdminGuard>
      <div className="flex flex-col md:flex-row min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-w-0">
          <button
            onClick={() => router.back()}
            className="mb-4 eyebrow text-primary hover:text-primary/80 inline-flex items-center gap-2 min-h-11"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Kembali
          </button>

          <div className="mb-6">
            <p className="eyebrow text-primary mb-3">Detail Pesanan</p>
            <h1 className="display-lg text-3xl sm:text-4xl text-secondary dark:text-white break-all">{order.order_id}</h1>
          </div>
          <div className="hairline mb-6" />

          <div className="grid lg:grid-cols-3 gap-4 lg:gap-6">
            <div className="lg:col-span-2 space-y-4 lg:space-y-6">
              <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6">
                <div className="hairline pt-3 mb-5">
                  <h2 className="title-lg text-lg text-secondary dark:text-white">Informasi Pelanggan</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="eyebrow text-gray-500 dark:text-gray-400 mb-1.5">Order ID</p>
                    <p className="font-mono font-medium text-secondary dark:text-white">{order.order_id}</p>
                  </div>
                  <div>
                    <p className="eyebrow text-gray-500 dark:text-gray-400 mb-1.5">Tanggal</p>
                    <p className="text-secondary dark:text-white">{new Date(order.created_at).toLocaleString('id-ID')}</p>
                  </div>
                  <div>
                    <p className="eyebrow text-gray-500 dark:text-gray-400 mb-1.5">Pelanggan</p>
                    <p className="text-secondary dark:text-white">{order.customer_name}</p>
                  </div>
                  <div>
                    <p className="eyebrow text-gray-500 dark:text-gray-400 mb-1.5">WhatsApp</p>
                    <p className="text-secondary dark:text-white">{order.customer_phone}</p>
                  </div>
                  {orderAny.voucher_kode && (
                    <div>
                      <p className="eyebrow text-gray-500 dark:text-gray-400 mb-1.5">Voucher</p>
                      <p className="font-mono font-medium text-primary">{orderAny.voucher_kode}</p>
                    </div>
                  )}
                  <div className="md:col-span-2">
                    <p className="eyebrow text-gray-500 dark:text-gray-400 mb-1.5">Alamat</p>
                    <p className="text-secondary dark:text-white">{order.customer_address}</p>
                    {googleMapsUrl && (
                      <a
                        href={googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline min-h-11 mt-3 text-status-selesai border-status-selesai/40 hover:border-status-selesai hover:text-status-selesai"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Buka di Google Maps
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6">
                <div className="hairline pt-3 mb-4">
                  <h3 className="title-lg text-base text-secondary dark:text-white">Item Pesanan</h3>
                </div>
                <div className="space-y-0">
                  {order.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between py-3 border-b border-black/5 dark:border-white/10 gap-4">
                      <div className="min-w-0">
                        <p className="font-medium text-secondary dark:text-white">{item.nama}</p>
                        <p className="eyebrow text-[0.55rem] text-gray-400 dark:text-gray-500 mt-1">Level {item.levelPedas} x{item.qty}</p>
                      </div>
                      <p className="font-medium text-secondary dark:text-white shrink-0">{formatCurrency(item.harga * item.qty)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-black/10 dark:border-white/10 space-y-2">
                  <div className="flex justify-between gap-4">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Subtotal</span>
                    <span className="text-sm text-secondary dark:text-white">{formatCurrency(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Jasa Jasprek</span>
                    <span className="text-sm text-secondary dark:text-white">{formatCurrency(order.jasa_jasprek)}</span>
                  </div>
                  {Number(orderAny.diskon || 0) > 0 && (
                    <div className="flex justify-between gap-4">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Diskon {orderAny.voucher_kode ? `(${orderAny.voucher_kode})` : ''}
                      </span>
                      <span className="text-sm text-status-selesai">-{formatCurrency(orderAny.diskon)}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 pt-2 border-t border-black/10 dark:border-white/10">
                    <span className="title-lg text-base text-secondary dark:text-white">Total</span>
                    <span className="display-lg text-lg text-primary">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:space-y-6">
              <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6">
                <div className="hairline pt-3 mb-4">
                  <h3 className="title-lg text-base text-secondary dark:text-white">Update Status</h3>
                </div>
                <div className="space-y-2">
                  {statusFlow.map((status) => (
                    <button
                      key={status}
                      onClick={() => updateStatus(status)}
                      disabled={updating || order.status === status}
                      className={`w-full min-h-11 text-[0.65rem] font-semibold uppercase tracking-[0.14em] border transition disabled:cursor-not-allowed ${
                        order.status === status
                          ? 'bg-secondary border-secondary text-white dark:bg-white dark:border-white dark:text-secondary'
                          : 'bg-transparent border-black/20 text-gray-600 dark:border-white/25 dark:text-gray-300 hover:border-primary hover:text-primary disabled:opacity-40'
                      }`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}
                  <button
                    onClick={() => updateStatus('dibatalkan')}
                    disabled={updating}
                    className="w-full min-h-11 text-[0.65rem] font-semibold uppercase tracking-[0.14em] border border-status-dibatalkan/40 text-status-dibatalkan hover:bg-status-dibatalkan/10 transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Batalkan
                  </button>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6">
                <div className="hairline pt-3 mb-4">
                  <h3 className="title-lg text-base text-secondary dark:text-white">Status Saat Ini</h3>
                </div>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-[0.12em] ${statusBadgeClass(order.status)}`}>
                  {order.status}
                </span>
                <div className="mt-4">
                  <p className="eyebrow text-gray-500 dark:text-gray-400 mb-2">Pembayaran</p>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-[0.12em] ${
                    order.payment_status === 'paid' ? 'bg-status-selesai/10 text-status-selesai' : 'bg-status-dimasak/15 text-status-dimasak'
                  }`}>
                    {order.payment_status === 'paid' ? 'Sudah Bayar' : 'Belum Bayar'}
                  </span>
                </div>
              </div>

              {order.payment_status !== 'paid' && (
                <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6">
                  <div className="hairline pt-3 mb-4">
                    <h3 className="title-lg text-base text-secondary dark:text-white">Aksi Pembayaran</h3>
                  </div>
                  <button
                    onClick={markAsPaid}
                    disabled={updating}
                    className="btn btn-primary w-full min-h-11 disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {updating ? 'Memproses...' : 'Tandai Sudah Bayar'}
                  </button>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-3 text-center">Untuk test local / konfirmasi manual</p>
                </div>
              )}

              {/* Catatan Admin */}
              <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6">
                <div className="hairline pt-3 mb-4 flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <h3 className="title-lg text-base text-secondary dark:text-white">Catatan Admin</h3>
                </div>
                <p className="eyebrow text-[0.55rem] text-gray-400 dark:text-gray-500 mb-3">Hanya terlihat di panel admin</p>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Tulis catatan untuk pesanan ini..."
                  className="w-full p-3 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors rounded-none resize-none text-sm"
                  rows={4}
                />
                <button
                  onClick={saveAdminNotes}
                  disabled={savingNotes}
                  className="btn btn-solid w-full min-h-11 mt-3 disabled:opacity-50"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {savingNotes ? 'Menyimpan...' : 'Simpan Catatan'}
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
