'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
import { formatCurrency } from '@/lib/pricing';

interface WeeklyRevenue {
  date: string;
  revenue: number;
}

interface DashboardData {
  todayOrders: number;
  todayRevenue: number;
  pendingOrders: number;
  avgRating: number;
  weeklyRevenue: WeeklyRevenue[];
  statusBreakdown: Record<string, number>;
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  diterima: 'Diterima',
  dimasak: 'Dimasak',
  diantar: 'Diantar',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
};

const STATUS_COLORS: Record<string, string> = {
  pending: '#6B7280',
  diterima: '#3B82F6',
  dimasak: '#F59E0B',
  diantar: '#8B5CF6',
  selesai: '#06A77D',
  dibatalkan: '#DC2626',
};

function StatusIcon({ status }: { status: string }) {
  const icons: Record<string, React.ReactNode> = {
    pending: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    diterima: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    dimasak: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
      </svg>
    ),
    diantar: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
      </svg>
    ),
    selesai: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    dibatalkan: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
  };
  return icons[status] || null;
}

function BarChart({ data }: { data: WeeklyRevenue[] }) {
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6 min-w-0">
      <div className="hairline pt-4 mb-4 flex items-center gap-2">
        <svg className="w-4 h-4 text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <h3 className="eyebrow text-gray-500 dark:text-gray-400">Omzet 7 Hari Terakhir</h3>
      </div>
      <div className="flex items-end gap-1 sm:gap-2 h-48 min-w-0 overflow-hidden">
        {data.map((item, index) => {
          const heightPercent = maxRevenue > 0 ? (item.revenue / maxRevenue) * 100 : 0;
          const dayLabel = new Date(item.date).toLocaleDateString('id-ID', { weekday: 'short' });
          const dateLabel = new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
          const isToday = item.date === new Date().toISOString().slice(0, 10);

          return (
            <div key={index} className="flex-1 min-w-0 flex flex-col items-center gap-1 group relative">
              {/* Tooltip */}
              <div className="absolute bottom-full mb-2 hidden group-hover:block z-10">
                <div className="bg-secondary text-white text-xs rounded px-3 py-2 shadow-lg whitespace-nowrap">
                  <p className="font-bold">{formatCurrency(item.revenue)}</p>
                  <p className="text-gray-300">{dateLabel}</p>
                </div>
              </div>

              {/* Value label */}
              <span className="text-[0.6rem] text-gray-500 dark:text-gray-400 font-medium truncate w-full text-center">
                {item.revenue > 0 ? formatCurrency(item.revenue) : '-'}
              </span>

              {/* Bar */}
              <div
                className={`w-full rounded-t transition-all duration-500 ${
                  isToday ? 'bg-primary' : 'bg-primary/25 hover:bg-primary/45'
                }`}
                style={{ height: `${Math.max(heightPercent, 2)}%` }}
              />

              {/* Day label */}
              <span className={`eyebrow text-[0.55rem] mt-1 ${isToday ? 'text-primary' : 'text-gray-500 dark:text-gray-400'}`}>
                {dayLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DonutChart({ data }: { data: Record<string, number> }) {
  const total = Object.values(data).reduce((sum, v) => sum + v, 0);
  const entries = Object.entries(data).filter(([, count]) => count > 0);

  if (total === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6">
        <div className="hairline pt-4 mb-4 flex items-center gap-2">
          <svg className="w-4 h-4 text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
          <h3 className="eyebrow text-gray-500 dark:text-gray-400">Status Pesanan</h3>
        </div>
        <div className="flex items-center justify-center h-48 text-gray-400 dark:text-gray-500 text-sm text-center px-2">
          Belum ada data pesanan
        </div>
      </div>
    );
  }

  // Build conic-gradient
  let gradientParts: string[] = [];
  let cumulativePercent = 0;
  entries.forEach(([, count], i) => {
    const color = STATUS_COLORS[entries[i][0]] || '#6B7280';
    const percent = (count / total) * 100;
    gradientParts.push(`${color} ${cumulativePercent}% ${cumulativePercent + percent}%`);
    cumulativePercent += percent;
  });
  const gradient = `conic-gradient(${gradientParts.join(', ')})`;

  return (
    <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6 min-w-0">
      <div className="hairline pt-4 mb-4 flex items-center gap-2">
        <svg className="w-4 h-4 text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
        </svg>
        <h3 className="eyebrow text-gray-500 dark:text-gray-400">Status Pesanan</h3>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
        {/* Donut */}
        <div className="relative w-32 h-32 sm:w-40 sm:h-40 flex-shrink-0">
          <div
            className="w-full h-full rounded-full"
            style={{ background: gradient }}
          />
          {/* Inner hole */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white dark:bg-gray-900 rounded-full flex items-center justify-center border border-black/5 dark:border-white/10">
              <span className="display-lg text-xl text-secondary dark:text-white">{total}</span>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="w-full sm:flex-1 space-y-2">
          {entries.map(([status, count]) => {
            const percent = ((count / total) * 100).toFixed(0);
            return (
              <div key={status} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: STATUS_COLORS[status] || '#6B7280' }}
                />
                <span className="eyebrow text-[0.6rem] text-gray-500 dark:text-gray-400 flex-1">{STATUS_LABELS[status] || status}</span>
                <span className="text-sm font-bold text-secondary dark:text-white">{count}</span>
                <span className="text-xs text-gray-400 dark:text-gray-500 w-10 text-right">{percent}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [todayLabel, setTodayLabel] = useState('');

  useEffect(() => {
    // Tanggal dihitung di client agar tidak dievaluasi saat prerender
    setTodayLabel(
      new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    );
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      const res = await fetch('/api/admin/dashboard');
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (error) {
      console.error('Gagal memuat dashboard:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminGuard>
      <div className="flex flex-col md:flex-row min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-w-0">
          <Reveal className="flex flex-wrap items-end justify-between gap-3 mb-8">
            <div>
              <p className="eyebrow text-primary mb-3">Ringkasan Hari Ini</p>
              <h1 className="display-lg text-3xl sm:text-4xl text-secondary dark:text-white">Dashboard</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{todayLabel}</p>
            </div>
            <button
              onClick={fetchDashboard}
              className="btn btn-outline btn-arrow inline-flex items-center gap-2 min-h-11"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Muat Ulang
            </button>
          </Reveal>
          <div className="hairline mb-8" />

          {loading ? (
            <>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-8">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 p-4 sm:p-6 rounded-lg"
                  >
                    <div className="hairline pt-3 mb-3">
                      <Skeleton className="h-3.5 w-24" />
                    </div>
                    <Skeleton className="h-9 w-32" />
                    <Skeleton className="h-3 w-16 mt-3" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 mb-8">
                {[...Array(2)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-4 sm:p-6"
                  >
                    <div className="hairline pt-4 mb-4">
                      <Skeleton className="h-4 w-44" />
                    </div>
                    <Skeleton className="h-48 w-full" />
                  </div>
                ))}
              </div>
            </>
          ) : data ? (
            <>
              {/* Stat Cards */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-8">
                {/* Total Pesanan Hari Ini */}
                <Reveal
                  delay={1}
                  className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 p-4 sm:p-6 rounded-lg card-lift"
                >
                  <div className="hairline pt-3 mb-3 flex items-center justify-between gap-2">
                    <p className="eyebrow text-gray-500 dark:text-gray-400 min-w-0">Total Pesanan</p>
                    <svg className="w-4 h-4 text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <p className="display-lg text-3xl sm:text-4xl break-words text-secondary dark:text-white">{data.todayOrders}</p>
                  <p className="eyebrow text-[0.55rem] text-gray-400 dark:text-gray-500 mt-2">Hari ini</p>
                </Reveal>

                {/* Omzet Hari Ini */}
                <Reveal
                  delay={2}
                  className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 p-4 sm:p-6 rounded-lg card-lift"
                >
                  <div className="hairline pt-3 mb-3 flex items-center justify-between gap-2">
                    <p className="eyebrow text-gray-500 dark:text-gray-400 min-w-0">Omzet Hari Ini</p>
                    <svg className="w-4 h-4 text-status-selesai shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="display-lg text-2xl sm:text-3xl break-words text-status-selesai">{formatCurrency(data.todayRevenue)}</p>
                  <p className="eyebrow text-[0.55rem] text-gray-400 dark:text-gray-500 mt-2">Hari ini</p>
                </Reveal>

                {/* Pesanan Pending */}
                <Reveal
                  delay={3}
                  className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 p-4 sm:p-6 rounded-lg card-lift"
                >
                  <div className="hairline pt-3 mb-3 flex items-center justify-between gap-2">
                    <p className="eyebrow text-gray-500 dark:text-gray-400 min-w-0">Pesanan Pending</p>
                    <svg className="w-4 h-4 text-status-dimasak shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="display-lg text-3xl sm:text-4xl break-words text-status-dimasak">{data.pendingOrders}</p>
                  <p className="eyebrow text-[0.55rem] text-gray-400 dark:text-gray-500 mt-2">Perlu diproses</p>
                </Reveal>

                {/* Rating Rata-rata */}
                <Reveal
                  delay={4}
                  className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 p-4 sm:p-6 rounded-lg card-lift"
                >
                  <div className="hairline pt-3 mb-3 flex items-center justify-between gap-2">
                    <p className="eyebrow text-gray-500 dark:text-gray-400 min-w-0">Rating Rata-rata</p>
                    <svg className="w-4 h-4 text-accent-dark dark:text-accent shrink-0" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <p className="display-lg text-3xl sm:text-4xl break-words text-accent-dark dark:text-accent">{data.avgRating}</p>
                    <span className="text-sm text-gray-400 dark:text-gray-500">/ 5</span>
                  </div>
                  <div className="flex items-center gap-0.5 mt-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(data.avgRating) ? 'text-accent' : 'text-black/10 dark:text-white/15'
                        }`}
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                    ))}
                  </div>
                </Reveal>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 mb-8">
                <BarChart data={data.weeklyRevenue} />
                <DonutChart data={data.statusBreakdown} />
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <svg className="w-16 h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <p className="eyebrow text-gray-500 dark:text-gray-400">Gagal memuat data dashboard</p>
              <button
                onClick={fetchDashboard}
                className="btn btn-outline mt-6 min-h-11"
              >
                Coba lagi
              </button>
            </div>
          )}
        </main>
      </div>
    </AdminGuard>
  );
}
