'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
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
  created_at: string;
  paid_at: string | null;
}

export default function AdminReportsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    try {
      const res = await fetch('/api/admin/orders');
      const data = await res.json();
      if (data.success) setOrders(data.orders);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }

  const paidOrders = orders.filter(o => o.payment_status === 'paid');
  const today = new Date().toISOString().slice(0, 10);
  const todayOrders = paidOrders.filter(o => o.created_at?.startsWith(today));

  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const totalJasa = paidOrders.reduce((sum, o) => sum + o.jasa_jasprek, 0);
  const totalOngkir = paidOrders.reduce((sum, o) => sum + o.ongkir, 0);
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);

  const statusColors: Record<string, string> = {
    pending: 'bg-gray-100 text-gray-800',
    diterima: 'bg-blue-100 text-blue-800',
    dimasak: 'bg-yellow-100 text-yellow-800',
    diantar: 'bg-purple-100 text-purple-800',
    selesai: 'bg-green-100 text-green-800',
    dibatalkan: 'bg-red-100 text-red-800',
  };

  return (
    <AdminGuard>
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <h1 className="text-3xl font-bold mb-8">Laporan</h1>

          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">Total Pendapatan</p>
              <p className="text-2xl font-bold text-primary">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">Pendapatan Hari Ini</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(todayRevenue)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">Total Jasa Jasprek</p>
              <p className="text-2xl font-bold text-accent">{formatCurrency(totalJasa)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">Total Ongkir</p>
              <p className="text-2xl font-bold">{formatCurrency(totalOngkir)}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="font-bold text-lg">Riwayat Pesanan</h2>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Order ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Pelanggan</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Total</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Memuat data...</td></tr>
                ) : orders.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Belum ada pesanan</td></tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-sm">{order.order_id}</td>
                      <td className="px-4 py-3">{order.customer_name}</td>
                      <td className="px-4 py-3">{formatCurrency(order.total)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || 'bg-gray-100'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {new Date(order.created_at).toLocaleDateString('id-ID')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
