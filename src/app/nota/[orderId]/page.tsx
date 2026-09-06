'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Order } from '@/types';
import { formatCurrency } from '@/lib/pricing';

export default function NotaPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, []);

  async function fetchOrder() {
    try {
      const res = await fetch(`/api/payment/${orderId}`);
      const data = await res.json();
      if (data.success) {
        setOrder(data.order);
      }
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6 max-w-md">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-64 bg-gray-200 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto p-6 max-w-md text-center">
        <h1 className="text-2xl font-bold mb-4">Order Tidak Ditemukan</h1>
        <Link href="/" className="text-primary hover:underline">Kembali ke Beranda</Link>
      </div>
    );
  }

  const orderAny = order as any;
  const hasLocation = orderAny.customer_lat && orderAny.customer_lon;
  const googleMapsUrl = hasLocation
    ? `https://www.google.com/maps?q=${orderAny.customer_lat},${orderAny.customer_lon}`
    : null;

  return (
    <div className="container mx-auto p-6 max-w-md">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-primary">JASPREK</h1>
          <p className="text-sm text-gray-500">Nota Pembelian</p>
        </div>

        <div className="border-t border-b py-4 mb-4">
          <div className="flex justify-between mb-2">
            <span className="text-gray-600">Order ID</span>
            <span className="font-mono font-medium">{order.order_id}</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-gray-600">Tanggal</span>
            <span>{new Date(order.created_at).toLocaleDateString('id-ID')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Status</span>
            <span className={`px-2 py-1 rounded text-xs font-medium ${
              order.status === 'selesai' ? 'bg-green-100 text-green-800' :
              order.status === 'dibatalkan' ? 'bg-red-100 text-red-800' :
              'bg-blue-100 text-blue-800'
            }`}>
              {order.status.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="font-bold mb-2">Item</h3>
          {order.items?.map((item: any, idx: number) => (
            <div key={idx} className="flex justify-between text-sm mb-1">
              <span>{item.nama} x{item.qty}</span>
              <span>{formatCurrency(item.harga * item.qty)}</span>
            </div>
          ))}
        </div>

        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Jasa Jasprek</span>
            <span>{formatCurrency(order.jasa_jasprek)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Ongkir</span>
            <span>{order.ongkir === 0 ? 'GRATIS' : formatCurrency(order.ongkir)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg pt-2 border-t">
            <span>Total</span>
            <span className="text-primary">{formatCurrency(order.total)}</span>
          </div>
        </div>

        {googleMapsUrl && (
          <div className="mt-4 pt-4 border-t">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Lihat Lokasi di Maps
            </a>
          </div>
        )}
      </div>

      <div className="mt-6 text-center space-y-3">
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-700 font-medium">
            💾 Simpan atau screenshot nota ini sebagai bukti pembayaran
          </p>
        </div>
        <Link
          href={`/lacak?orderId=${order.order_id}`}
          className="block w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-dark transition"
        >
          Lacak Pesanan
        </Link>
        <Link
          href="/"
          className="block w-full border border-primary text-primary py-3 rounded-lg font-semibold hover:bg-primary/5 transition"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
