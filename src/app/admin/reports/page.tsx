'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
import { formatCurrency } from '@/lib/pricing';

interface Order {
  id: string;
  order_id: string;
  customer_name: string;
  total: number;
  subtotal: number;
  jasa_jasprek: number;
  ongkir: number;
  status: string;
  payment_status: string;
  warung: string | null;
  created_at: string;
  paid_at: string | null;
}

interface Warung {
  id: string;
  nama: string;
  slug: string;
}

export default function AdminReportsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [warungList, setWarungList] = useState<Warung[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedWarung, setSelectedWarung] = useState('all');
  const [today, setToday] = useState('');

  useEffect(() => {
    // Tanggal hari ini dihitung di client agar tidak dievaluasi saat prerender
    setToday(new Date().toISOString().slice(0, 10));
  }, []);

  useEffect(() => {
    Promise.all([fetchOrders(), fetchWarung()]);
  }, []);

  async function fetchOrders() {
    try {
      const res = await fetch('/api/admin/orders?limit=1000');
      const data = await res.json();
      if (data.success) setOrders(data.orders);
    } catch (error) {
      console.error('Gagal mengambil data pesanan:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchWarung() {
    try {
      const res = await fetch('/api/admin/warung');
      const data = await res.json();
      if (data.success) setWarungList(data.warung);
    } catch (error) {
      console.error('Gagal mengambil data warung:', error);
    }
  }

  async function handleDownloadCSV() {
    setDownloading(true);
    try {
      const params = new URLSearchParams();
      if (dateFrom) params.set('from', dateFrom);
      if (dateTo) params.set('to', dateTo);
      if (selectedWarung && selectedWarung !== 'all') {
        params.set('warung', selectedWarung);
      }

      const res = await fetch(`/api/admin/reports/export?${params.toString()}`);

      if (!res.ok) {
        throw new Error('Gagal download CSV');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;

      // Get filename from Content-Disposition header
      const disposition = res.headers.get('Content-Disposition');
      const filenameMatch = disposition?.match(/filename="(.+)"/);
      const filename = filenameMatch ? filenameMatch[1] : `jasprek-laporan.csv`;

      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error download CSV:', error);
      alert('Gagal download file CSV');
    } finally {
      setDownloading(false);
    }
  }

  // Filter orders based on selected warung
  const filteredOrders = orders.filter((o) => {
    if (selectedWarung && selectedWarung !== 'all') {
      return o.warung === selectedWarung;
    }
    return true;
  });

  const paidOrders = filteredOrders.filter((o) => o.payment_status === 'paid');
  const todayOrders = paidOrders.filter((o) => o.created_at?.startsWith(today));

  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const totalJasa = paidOrders.reduce((sum, o) => sum + o.jasa_jasprek, 0);
  const totalOngkir = paidOrders.reduce((sum, o) => sum + o.ongkir, 0);
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);

  const statusColors: Record<string, string> = {
    pending: 'bg-black/5 text-gray-700 dark:bg-white/10 dark:text-gray-300',
    diterima: 'bg-status-diterima/10 text-status-diterima',
    dimasak: 'bg-status-dimasak/15 text-status-dimasak',
    diantar: 'bg-status-diantar/10 text-status-diantar',
    selesai: 'bg-status-selesai/10 text-status-selesai',
    dibatalkan: 'bg-status-dibatalkan/10 text-status-dibatalkan',
  };

  const inputClass =
    'min-h-11 px-3 py-2 border-b-2 border-secondary/25 dark:border-white/25 bg-transparent text-sm text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors rounded-none';

  return (
    <AdminGuard>
      <div className="flex flex-col md:flex-row min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-w-0">
          <Reveal className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <p className="eyebrow text-primary mb-3">Analitik Penjualan</p>
              <h1 className="display-lg text-3xl sm:text-4xl text-secondary dark:text-white">Laporan</h1>
            </div>

            {/* Export CSV Button */}
            <button
              onClick={handleDownloadCSV}
              disabled={downloading}
              className={`btn btn-primary ${downloading ? '' : 'btn-arrow'} min-h-11 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {downloading ? (
                <>
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Memproses...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download CSV
                </>
              )}
            </button>
          </Reveal>
          <Reveal delay={1}>
            <div className="hairline mb-6" />
          </Reveal>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-end gap-4 mb-8">
            <div>
              <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Warung</label>
              <select
                value={selectedWarung}
                onChange={(e) => setSelectedWarung(e.target.value)}
                className={`${inputClass} min-w-40`}
              >
                <option value="all">Semua Warung</option>
                {warungList.map((w) => (
                  <option key={w.id} value={w.nama}>
                    {w.nama}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Dari Tanggal</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Sampai Tanggal</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-8">
            <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 p-4 sm:p-6 rounded-lg">
              <div className="hairline pt-3 mb-3">
                <p className="eyebrow text-gray-500 dark:text-gray-400">Total Pendapatan</p>
              </div>
              <p className="display-lg text-2xl break-words text-primary">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 p-4 sm:p-6 rounded-lg">
              <div className="hairline pt-3 mb-3">
                <p className="eyebrow text-gray-500 dark:text-gray-400">Pendapatan Hari Ini</p>
              </div>
              <p className="display-lg text-2xl break-words text-status-selesai">{formatCurrency(todayRevenue)}</p>
            </div>
            <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 p-4 sm:p-6 rounded-lg">
              <div className="hairline pt-3 mb-3">
                <p className="eyebrow text-gray-500 dark:text-gray-400">Total Jasa Jasprek</p>
              </div>
              <p className="display-lg text-2xl break-words text-primary">{formatCurrency(totalJasa)}</p>
            </div>
            <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 p-4 sm:p-6 rounded-lg">
              <div className="hairline pt-3 mb-3">
                <p className="eyebrow text-gray-500 dark:text-gray-400">Total Ongkir</p>
              </div>
              <p className="display-lg text-2xl break-words text-secondary dark:text-white">{formatCurrency(totalOngkir)}</p>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg overflow-hidden">
            <div className="px-4 py-3.5 border-b border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <h2 className="eyebrow text-gray-500 dark:text-gray-400">Riwayat Pesanan</h2>
              {selectedWarung && selectedWarung !== 'all' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary rounded-full text-[0.6rem] font-bold uppercase tracking-[0.12em]">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  {selectedWarung}
                </span>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px]">
                <thead>
                  <tr className="border-b border-black/10 dark:border-white/10">
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Order ID</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Pelanggan</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Warung</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Total</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Status</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                        <div className="flex items-center justify-center gap-2">
                          <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
                          Memuat data...
                        </div>
                      </td>
                    </tr>
                  ) : filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                        {selectedWarung && selectedWarung !== 'all'
                          ? `Tidak ada pesanan dari warung ${selectedWarung}`
                          : 'Belum ada pesanan'}
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition">
                        <td className="px-4 py-3 font-mono text-sm text-gray-600 dark:text-gray-300">{order.order_id}</td>
                        <td className="px-4 py-3 font-medium text-secondary dark:text-white">{order.customer_name}</td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-600 dark:text-gray-300">{order.warung || '-'}</span>
                        </td>
                        <td className="px-4 py-3 font-medium text-secondary dark:text-white">{formatCurrency(order.total)}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-[0.12em] ${statusColors[order.status] || 'bg-black/5 text-gray-700 dark:bg-white/10 dark:text-gray-300'}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                          {new Date(order.created_at).toLocaleDateString('id-ID')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
