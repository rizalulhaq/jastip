'use client';

import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default function AdminDashboard() {
  return (
    <AdminGuard>
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm">Pesanan Hari Ini</p>
              <p className="text-3xl font-bold text-primary">12</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm">Pendapatan Jasa</p>
              <p className="text-3xl font-bold text-accent">Rp 18.000</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm">Selesai</p>
              <p className="text-3xl font-bold text-green-600">8</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-100">
            <div className="p-4 border-b">
              <h2 className="font-bold text-lg">Pesanan Terbaru</h2>
            </div>
            <div className="p-4">
              <p className="text-gray-500 text-center py-8">
                Memuat data pesanan...
              </p>
            </div>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
