'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { Order } from '@/types';
import { formatCurrency } from '@/lib/pricing';

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const { showToast } = useToast();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const statusFlow = ['pending', 'diterima', 'dimasak', 'diantar', 'selesai'];

  const statusColors: Record<string, string> = {
    pending: 'bg-black/5 text-gray-700 dark:bg-white/10 dark:text-gray-300',
    diterima: 'bg-status-diterima/10 text-status-diterima',
    dimasak: 'bg-status-dimasak/15 text-status-dimasak',
    diantar: 'bg-status-diantar/10 text-status-diantar',
    selesai: 'bg-status-selesai/10 text-status-selesai',
    dibatalkan: 'bg-status-dibatalkan/10 text-status-dibatalkan',
  };

  const statusLabels: Record<string, string> = {
    pending: 'Pending',
    diterima: 'Diterima',
    dimasak: 'Dimasak',
    diantar: 'Diantar',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
  };

  /** Custom dropdown status berwarna — pill shape seperti badge */
  function StatusDropdown({
    orderId,
    currentStatus,
    disabled,
  }: {
    orderId: string;
    currentStatus: string;
    disabled: boolean;
  }) {
    const [open, setOpen] = useState(false);
    const allStatuses = [...statusFlow, 'dibatalkan'];

    const handleSelect = (status: string) => {
      if (status !== currentStatus) updateOrderStatus(orderId, status);
      setOpen(false);
    };

    return (
      <div className="relative inline-block">
        <button
          type="button"
          onClick={() => !disabled && setOpen(!open)}
          disabled={disabled}
          className={`min-h-11 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] border rounded-full appearance-none cursor-pointer transition ${statusColors[currentStatus]} ${
            disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary'
          }`}
        >
          <span className="flex items-center gap-1">
            {statusLabels[currentStatus] || currentStatus}
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </span>
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div className="fixed z-20 mt-1 min-w-[140px] bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg shadow-lg overflow-hidden p-1">
              {allStatuses.map((status) => (
                <button
                  key={status}
                  onClick={() => handleSelect(status)}
                  disabled={disabled || status === currentStatus}
                  className={`w-full px-3 py-1.5 text-left text-[0.6rem] font-bold uppercase tracking-[0.12em] rounded-full transition ${statusColors[status]} ${
                    status === currentStatus ? 'bg-primary/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  } ${disabled || status === currentStatus ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {statusLabels[status] || status}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  async function updateOrderStatus(orderId: string, newStatus: string) {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus as Order['status'] } : o)));
        showToast('Status berhasil diupdate');
      } else {
        showToast(data.error || 'Gagal update status', 'error');
      }
    } catch {
      showToast('Gagal update status', 'error');
    } finally {
      setUpdatingId(null);
    }
  }

  useEffect(() => {
    fetchOrders(pagination.page, filter);
  }, [filter]);

  async function fetchOrders(page: number, status: string) {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
      });
      if (status && status !== 'all') {
        params.set('status', status);
      }
      const res = await fetch(`/api/admin/orders?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error('Gagal mengambil data pesanan:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleFilterChange(newFilter: string) {
    setFilter(newFilter);
    setPagination((prev) => ({ ...prev, page: 1 }));
  }

  function goToPage(page: number) {
    if (page < 1 || page > pagination.totalPages) return;
    setPagination((prev) => ({ ...prev, page }));
    fetchOrders(page, filter);
  }

  // Generate page numbers to display
  function getPageNumbers(): (number | '...')[] {
    const { page, totalPages } = pagination;
    const pages: (number | '...')[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1);

    if (page > 3) pages.push('...');

    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pages.push(i);

    if (page < totalPages - 2) pages.push('...');

    pages.push(totalPages);
    return pages;
  }

  const startItem = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <AdminGuard>
      <div className="flex flex-col md:flex-row min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-w-0">
          <Reveal className="flex flex-wrap justify-between items-end gap-3 mb-6">
            <div>
              <p className="eyebrow text-primary mb-3">Manajemen Pesanan</p>
              <h1 className="display-lg text-3xl sm:text-4xl text-secondary dark:text-white">Pesanan</h1>
            </div>
          </Reveal>
          <div className="hairline mb-6" />

          {/* Status Filter */}
          <div className="flex flex-wrap gap-2 mb-6">
            {['all', 'pending', 'diterima', 'dimasak', 'diantar', 'selesai'].map((status) => (
              <button
                key={status}
                onClick={() => handleFilterChange(status)}
                className={`btn min-h-11 px-4 py-2 rounded text-[0.65rem] font-semibold uppercase tracking-[0.14em] transition border ${
                  filter === status
                    ? 'bg-secondary border-secondary text-white dark:bg-white dark:border-white dark:text-secondary'
                    : 'bg-transparent border-black/20 text-gray-600 dark:border-white/25 dark:text-gray-300 hover:border-primary hover:text-primary'
                }`}
              >
                {status === 'all' ? 'Semua' : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          {/* Info Bar */}
          <div className="eyebrow text-gray-500 dark:text-gray-400 mb-5">
            Menampilkan {startItem}-{endItem} dari {pagination.total} pesanan
          </div>

          {/* Orders Table */}
          <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-black/10 dark:border-white/10">
                  <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Order ID</th>
                  <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Pelanggan</th>
                  <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Total</th>
                  <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Status</th>
                  <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/10">
                {loading ? (
                  [...Array(6)].map((_, i) => (
                    <tr key={`skeleton-${i}`}>
                      <td className="px-4 py-4"><Skeleton className="h-4 w-24" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-4 w-32" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-4 w-24" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-5 w-20 rounded-full" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-9 w-20" /></td>
                    </tr>
                  ))
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                      Tidak ada pesanan
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition">
                      <td className="px-4 py-4 font-mono text-sm text-gray-600 dark:text-gray-300">{order.order_id}</td>
                      <td className="px-4 py-4 font-medium text-secondary dark:text-white">{order.customer_name}</td>
                      <td className="px-4 py-4 font-medium text-secondary dark:text-white">{formatCurrency(order.total)}</td>
                      <td className="px-4 py-4">
                        <StatusDropdown
                          orderId={order.id}
                          currentStatus={order.status}
                          disabled={updatingId === order.id}
                        />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <a
                            href={`/admin/orders/${order.id}`}
                            className="btn btn-outline min-h-11 px-3 text-[0.6rem]"
                          >
                            Detail
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 mt-6">
              <button
                onClick={() => goToPage(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="btn btn-outline min-h-11 px-4 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ← Sebelumnya
              </button>

              <div className="flex flex-wrap items-center justify-center gap-1">
                {getPageNumbers().map((pageNum, idx) =>
                  pageNum === '...' ? (
                    <span key={`dots-${idx}`} className="px-2 py-2 text-sm text-gray-400 dark:text-gray-500">
                      ...
                    </span>
                  ) : (
                    <button
                      key={pageNum}
                      onClick={() => goToPage(pageNum)}
                      className={`btn w-11 h-11 rounded text-sm font-semibold transition border ${
                        pagination.page === pageNum
                          ? 'bg-secondary border-secondary text-white dark:bg-white dark:border-white dark:text-secondary'
                          : 'bg-transparent border-black/15 text-gray-600 dark:border-white/20 dark:text-gray-300 hover:border-primary hover:text-primary'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                )}
              </div>

              <button
                onClick={() => goToPage(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="btn btn-outline min-h-11 px-4 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Berikutnya →
              </button>
            </div>
          )}
        </main>
      </div>
    </AdminGuard>
  );
}
