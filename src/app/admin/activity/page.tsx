'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
import { ActivityLog } from '@/types';

function ActionIcon({ action }: { action: string }) {
  const baseClass = 'w-5 h-5';

  if (action.startsWith('order_status')) {
    return (
      <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    );
  }
  if (action.startsWith('payment')) {
    return (
      <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  }
  if (action.startsWith('product_add')) {
    return (
      <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
    );
  }
  if (action.startsWith('product_edit')) {
    return (
      <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    );
  }
  if (action.startsWith('product_delete')) {
    return (
      <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    );
  }
  if (action.startsWith('ongkir')) {
    return (
      <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    );
  }
  if (action.startsWith('export')) {
    return (
      <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    );
  }
  if (action.startsWith('admin_notes')) {
    return (
      <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    );
  }

  return (
    <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function ActionBadge({ action }: { action: string }) {
  const cls = 'inline-flex items-center px-2.5 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-[0.12em]';
  if (action.startsWith('order_status')) return <span className={`${cls} bg-status-diterima/10 text-status-diterima`}>Status Pesanan</span>;
  if (action.startsWith('payment')) return <span className={`${cls} bg-status-selesai/10 text-status-selesai`}>Pembayaran</span>;
  if (action.startsWith('product_add')) return <span className={`${cls} bg-status-diantar/10 text-status-diantar`}>Tambah Produk</span>;
  if (action.startsWith('product_edit')) return <span className={`${cls} bg-status-dimasak/15 text-status-dimasak`}>Edit Produk</span>;
  if (action.startsWith('product_delete')) return <span className={`${cls} bg-status-dibatalkan/10 text-status-dibatalkan`}>Hapus Produk</span>;
  if (action.startsWith('ongkir_add')) return <span className={`${cls} bg-status-diantar/10 text-status-diantar`}>Tambah Ongkir</span>;
  if (action.startsWith('ongkir_edit')) return <span className={`${cls} bg-status-diantar/10 text-status-diantar`}>Edit Ongkir</span>;
  if (action.startsWith('ongkir_delete')) return <span className={`${cls} bg-status-dibatalkan/10 text-status-dibatalkan`}>Hapus Ongkir</span>;
  if (action.startsWith('export')) return <span className={`${cls} bg-black/5 text-gray-700 dark:bg-white/10 dark:text-gray-300`}>Export</span>;
  if (action.startsWith('admin_notes')) return <span className={`${cls} bg-status-dimasak/15 text-status-dimasak`}>Catatan</span>;
  return <span className={`${cls} bg-black/5 text-gray-700 dark:bg-white/10 dark:text-gray-300`}>Lainnya</span>;
}

function formatWaktu(dateStr: string): string {
  try {
    const date = new Date(dateStr + 'Z');
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMenit = Math.floor(diffMs / 60000);
    const diffJam = Math.floor(diffMs / 3600000);
    const diffHari = Math.floor(diffMs / 86400000);

    if (diffMenit < 1) return 'Baru saja';
    if (diffMenit < 60) return `${diffMenit} menit yang lalu`;
    if (diffJam < 24) return `${diffJam} jam yang lalu`;
    if (diffHari < 7) return `${diffHari} hari yang lalu`;

    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

export default function AdminActivityPage() {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, []);

  async function fetchActivities() {
    try {
      const res = await fetch('/api/admin/activity?limit=50');
      const data = await res.json();
      if (data.success) setActivities(data.activities);
    } catch (error) {
      console.error('Gagal mengambil data aktivitas:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminGuard>
      <div className="flex flex-col md:flex-row min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-w-0">
          <Reveal className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <p className="eyebrow text-primary mb-3">Riwayat Sistem</p>
              <h1 className="display-lg text-3xl sm:text-4xl text-secondary dark:text-white">Aktivitas Admin</h1>
            </div>
            <button
              onClick={fetchActivities}
              className="btn btn-outline btn-arrow min-h-11 inline-flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Muat Ulang
            </button>
          </Reveal>
          <div className="hairline mb-6" />

          <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg overflow-hidden">
            {loading ? (
              <div className="p-8 text-center">
                <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto block" />
                <p className="eyebrow text-gray-500 dark:text-gray-400 mt-4">Memuat data aktivitas...</p>
              </div>
            ) : activities.length === 0 ? (
              <div className="p-8 text-center">
                <svg className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="eyebrow text-gray-500 dark:text-gray-400">Belum ada aktivitas</p>
              </div>
            ) : (
              <div className="divide-y divide-black/5 dark:divide-white/10">
                {activities.map((activity) => (
                  <div key={activity.id} className="px-4 sm:px-6 py-4 hover:bg-gray-50 dark:hover:bg-white/5 transition flex items-start gap-4">
                    <div className="flex-shrink-0 mt-0.5 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <ActionIcon action={activity.action} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <ActionBadge action={activity.action} />
                      </div>
                      <p className="text-sm text-secondary dark:text-gray-300">{activity.description}</p>
                      <p className="eyebrow text-[0.55rem] text-gray-400 dark:text-gray-500 mt-1.5">{formatWaktu(activity.created_at)}</p>
                    </div>
                    <div className="eyebrow text-[0.55rem] text-gray-400 dark:text-gray-500 whitespace-nowrap hidden sm:block">
                      {new Date(activity.created_at + 'Z').toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
