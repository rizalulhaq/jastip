'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CustomerData } from '@/types';
import { formatCurrency, calculateJasprekFee, generateOrderId } from '@/lib/pricing';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/contexts/CartContext';

export default function CheckoutPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const { cart, clearCart } = useCart();
  const [customerData, setCustomerData] = useState<CustomerData>({
    nama: '',
    noHP: '',
    alamat: '',
    catatan: '',
  });

  const subtotal = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const totalGeprek = cart.reduce((sum, item) => sum + item.qty, 0);
  const jasa = calculateJasprekFee(totalGeprek);
  const total = subtotal + jasa;
  const estimasiFee = Math.round(total * 0.01);
  const estimasiBayar = total + estimasiFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderId = generateOrderId();

      const res = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          amount: { subtotal, jasa, ongkir: 0, total },
          items: cart,
          customerData,
        }),
      });

      const data = await res.json();

      if (data.success) {
        clearCart();
        router.push(`/payment/${orderId}`);
      } else {
        showToast('Gagal membuat pesanan', 'error');
      }
    } catch (error) {
      showToast('Terjadi kesalahan', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold mb-4">Keranjang Kosong</h1>
        <p className="text-gray-600 mb-6">Tambahkan menu terlebih dahulu</p>
        <button
          onClick={() => router.push('/menu')}
          className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition"
        >
          Pilih Menu
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="font-bold text-xl mb-4">Data Diri</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={customerData.nama}
                  onChange={(e) => setCustomerData({ ...customerData, nama: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Masukkan nama"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">No. HP / WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={customerData.noHP}
                  onChange={(e) => setCustomerData({ ...customerData, noHP: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="08xxxxxxxxxx"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alamat + Patokan</label>
                <textarea
                  required
                  value={customerData.alamat}
                  onChange={(e) => setCustomerData({ ...customerData, alamat: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  rows={3}
                  placeholder="Contoh: Kost Putra Melati, Jl. Kenanga No. 10, depan Indomaret"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catatan (opsional)</label>
                <input
                  type="text"
                  value={customerData.catatan}
                  onChange={(e) => setCustomerData({ ...customerData, catatan: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Contoh: pesanan untuk 2 orang"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-fit">
          <h2 className="font-bold text-xl mb-4">Ringkasan Pesanan</h2>
          <div className="space-y-3 mb-4">
            {cart.map((item) => (
              <div key={`${item.menuId}-${item.levelPedas}`} className="flex justify-between text-sm">
                <span>{item.nama} x{item.qty}</span>
                <span>{formatCurrency(item.harga * item.qty)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Jasa Jasprek</span>
              <span>{formatCurrency(jasa)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Est. Fee QRIS (~1%)</span>
              <span className="text-gray-500">~{formatCurrency(estimasiFee)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t">
              <span>Estimasi Bayar</span>
              <span className="text-primary">~{formatCurrency(estimasiBayar)}</span>
            </div>
          </div>

          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Metode Pembayaran: <strong>QRIS</strong></p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-dark transition disabled:opacity-50"
          >
            {loading ? 'Memproses...' : 'Bayar Sekarang'}
          </button>
        </div>
      </form>
    </div>
  );
}
