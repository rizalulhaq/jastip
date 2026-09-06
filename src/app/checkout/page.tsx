'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CustomerData } from '@/types';
import { formatCurrency, calculateJasprekFee, generateOrderId } from '@/lib/pricing';
import { calculateDistance, reverseGeocode, BASE_LOCATION, getOngkirByDistance } from '@/lib/location';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/contexts/CartContext';

interface Ongkir {
  id: string;
  nama: string;
  jarak_min: number;
  jarak_max: number;
  biaya: number;
}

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
  const [ongkirList, setOngkirList] = useState<Ongkir[]>([]);
  const [selectedOngkir, setSelectedOngkir] = useState<Ongkir | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [jarak, setJarak] = useState<number | null>(null);

  useEffect(() => {
    fetchOngkir();
  }, []);

  useEffect(() => {
    if (jarak !== null && ongkirList.length > 0) {
      const ongkir = getOngkirByDistance(jarak, ongkirList);
      if (ongkir) {
        const found = ongkirList.find(o => o.nama === ongkir.nama);
        if (found) setSelectedOngkir(found);
      }
    }
  }, [jarak, ongkirList]);

  async function fetchOngkir() {
    try {
      const res = await fetch('/api/admin/ongkir');
      const data = await res.json();
      if (data.success) {
        const active = data.ongkir.filter((o: Ongkir & { aktif: number }) => o.aktif);
        setOngkirList(active);
        if (active.length > 0) {
          setSelectedOngkir(active[0]);
        }
      }
    } catch (error) {
      console.error('Failed to fetch ongkir:', error);
    }
  }

  async function handleShareLocation() {
    if (!navigator.geolocation) {
      showToast('Browser tidak mendukung location', 'error');
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lon: longitude });

        // Hitung jarak dari base
        const dist = calculateDistance(BASE_LOCATION.lat, BASE_LOCATION.lon, latitude, longitude);
        setJarak(dist);

        // Reverse geocoding untuk auto-fill alamat
        try {
          const address = await reverseGeocode(latitude, longitude);
          setCustomerData(prev => ({
            ...prev,
            alamat: address,
          }));
          showToast(`Lokasi terdeteksi! Jarak ~${dist.toFixed(1)} km`);
        } catch {
          setCustomerData(prev => ({
            ...prev,
            alamat: `${latitude}, ${longitude}`,
          }));
          showToast('Lokasi terdeteksi (alamat manual diperlukan)');
        }

        setLocationLoading(false);
      },
      (error) => {
        setLocationLoading(false);
        if (error.code === 1) {
          showToast('Akses lokasi ditolak. Aktifkan di pengaturan browser.', 'error');
        } else {
          showToast('Gagal mendapatkan lokasi', 'error');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  const subtotal = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const totalGeprek = cart.reduce((sum, item) => sum + item.qty, 0);
  const jasa = calculateJasprekFee(totalGeprek);
  const ongkirCost = selectedOngkir?.biaya || 0;
  const total = subtotal + jasa + ongkirCost;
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
          amount: { subtotal, jasa, ongkir: ongkirCost, total },
          items: cart,
          customerData: {
            ...customerData,
            latitude: userLocation?.lat || null,
            longitude: userLocation?.lon || null,
          },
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
                <div className="flex gap-2">
                  <textarea
                    required
                    value={customerData.alamat}
                    onChange={(e) => setCustomerData({ ...customerData, alamat: e.target.value })}
                    className="flex-1 p-3 border rounded-lg"
                    rows={3}
                    placeholder="Contoh: Kost Putra Melati, Jl. Kenanga No. 10"
                  />
                  <button
                    type="button"
                    onClick={handleShareLocation}
                    disabled={locationLoading}
                    className="px-4 py-3 bg-secondary text-white rounded-lg font-medium hover:bg-secondary-light transition disabled:opacity-50 flex flex-col items-center gap-1 min-w-[80px]"
                  >
                    {locationLoading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    )}
                    <span className="text-xs">{locationLoading ? 'Loading...' : 'Lokasi'}</span>
                  </button>
                </div>
                {jarak !== null && (
                  <p className="text-sm text-gray-500 mt-1">
                    📍 Jarak: ~{jarak.toFixed(1)} km dari {BASE_LOCATION.name}
                  </p>
                )}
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

          {/* Pilihan Ongkir */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="font-bold text-xl mb-4">Pengiriman</h2>
            {ongkirList.length === 0 ? (
              <p className="text-gray-500">Memuat data ongkir...</p>
            ) : (
              <div className="space-y-2">
                {ongkirList.map((ongkir) => {
                  const inRange = jarak !== null && jarak >= ongkir.jarak_min && jarak < ongkir.jarak_max;
                  const disabled = jarak !== null && !inRange;

                  return (
                    <label
                      key={ongkir.id}
                      className={`flex items-center justify-between p-3 border rounded-lg transition ${
                        disabled
                          ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                          : selectedOngkir?.id === ongkir.id
                            ? 'border-primary bg-primary/5 cursor-pointer'
                            : 'border-gray-200 hover:border-gray-300 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="ongkir"
                          checked={selectedOngkir?.id === ongkir.id}
                          onChange={() => !disabled && setSelectedOngkir(ongkir)}
                          disabled={disabled}
                          className="text-primary"
                        />
                        <div>
                          <p className="font-medium">{ongkir.nama}</p>
                          <p className="text-sm text-gray-500">{ongkir.jarak_min}-{ongkir.jarak_max} km</p>
                        </div>
                      </div>
                      <span className="font-semibold">{ongkir.biaya === 0 ? 'GRATIS' : formatCurrency(ongkir.biaya)}</span>
                    </label>
                  );
                })}
              </div>
            )}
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
            <div className="flex justify-between">
              <span className="text-gray-600">Ongkir</span>
              <span>{ongkirCost === 0 ? 'GRATIS' : formatCurrency(ongkirCost)}</span>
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
