'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CustomerData } from '@/types';
import { formatCurrency, calculateJasprekFee, generateOrderId, calculateEstimatedDelivery, formatEstimateTime } from '@/lib/pricing';
import { calculateDistance, reverseGeocode, BASE_LOCATION, getOngkirByDistance } from '@/lib/location';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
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
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<{ kode: string; diskon: number } | null>(null);
  const [validatingVoucher, setValidatingVoucher] = useState(false);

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
  const diskon = appliedVoucher?.diskon || 0;
  const total = Math.max(0, subtotal + jasa + ongkirCost - diskon);
  const estimasiBayar = total;

  async function handleApplyVoucher() {
    const kode = voucherInput.trim();
    if (!kode) {
      showToast('Masukkan kode promo terlebih dahulu', 'error');
      return;
    }

    setValidatingVoucher(true);
    try {
      const res = await fetch('/api/voucher/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kode, subtotal }),
      });
      const data = await res.json();

      if (data.success) {
        setAppliedVoucher({ kode: data.kode || kode.toUpperCase(), diskon: data.diskon });
        showToast(`Voucher dipakai! Diskon ${formatCurrency(data.diskon)}`);
      } else {
        showToast(data.message || 'Voucher tidak valid', 'error');
      }
    } catch {
      showToast('Gagal memvalidasi voucher', 'error');
    } finally {
      setValidatingVoucher(false);
    }
  }

  function handleRemoveVoucher() {
    setAppliedVoucher(null);
    setVoucherInput('');
    showToast('Voucher dihapus', 'info');
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderId = generateOrderId();

      const estimatedMinutes = jarak !== null
        ? calculateEstimatedDelivery(jarak).max
        : 20;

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
          estimatedMinutes,
          voucherKode: appliedVoucher?.kode || null,
        }),
      });

      const data = await res.json();

      if (data.success) {
        clearCart();
        router.push(`/payment/${orderId}`);
      } else {
        showToast(data.error || 'Gagal membuat pesanan', 'error');
      }
    } catch (error) {
      showToast('Terjadi kesalahan', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center sm:py-24">
        <p className="eyebrow mb-4 flex items-center justify-center gap-2 text-primary">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
          Checkout
        </p>
        <h1 className="display-lg text-4xl text-secondary sm:text-6xl dark:text-white">
          Keranjang Kosong
        </h1>
        <p className="mt-4 text-gray-600 dark:text-gray-400">Tambahkan menu terlebih dahulu</p>
        <Link href="/menu" className="btn btn-solid btn-arrow mt-8 inline-flex">
          Pilih Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24">
      <Reveal as="header" className="mb-10">
        <p className="eyebrow mb-3 flex items-center gap-2 text-primary">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
          Checkout
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="display-xl text-5xl text-secondary sm:text-7xl dark:text-white">
            Checkout
          </h1>
          <p className="eyebrow text-gray-500 dark:text-gray-400">
            {totalGeprek} geprek — {formatCurrency(total)}
          </p>
        </div>
      </Reveal>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12">
        <div className="space-y-10 lg:col-span-2 lg:space-y-12">
          {/* 01 — DATA PEMESAN */}
          <Reveal>
            <section className="hairline pt-8">
            <p className="eyebrow mb-3 flex items-center gap-2 text-primary">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
              01 — Data Pemesan
            </p>
            <h2 className="title-lg mb-6 text-2xl text-secondary sm:text-3xl dark:text-white">
              Data Diri
            </h2>

            <div className="space-y-6">
              <div>
                <label htmlFor="checkout-nama" className="eyebrow mb-2 block text-gray-500 dark:text-gray-400">
                  Nama Lengkap
                </label>
                <input
                  id="checkout-nama"
                  type="text"
                  required
                  value={customerData.nama}
                  onChange={(e) => setCustomerData({ ...customerData, nama: e.target.value })}
                  className="w-full min-h-11 border-b border-gray-300 bg-transparent px-0 py-2.5 outline-none transition focus:border-primary dark:border-gray-700 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  placeholder="Masukkan nama"
                />
              </div>

              <div>
                <label htmlFor="checkout-hp" className="eyebrow mb-2 block text-gray-500 dark:text-gray-400">
                  No. HP / WhatsApp
                </label>
                <input
                  id="checkout-hp"
                  type="tel"
                  required
                  value={customerData.noHP}
                  onChange={(e) => setCustomerData({ ...customerData, noHP: e.target.value })}
                  className="w-full min-h-11 border-b border-gray-300 bg-transparent px-0 py-2.5 outline-none transition focus:border-primary dark:border-gray-700 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  placeholder="08xxxxxxxxxx"
                />
              </div>

              <div>
                <label htmlFor="checkout-alamat" className="eyebrow mb-2 block text-gray-500 dark:text-gray-400">
                  Alamat + Patokan
                </label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <textarea
                    id="checkout-alamat"
                    required
                    value={customerData.alamat}
                    onChange={(e) => setCustomerData({ ...customerData, alamat: e.target.value })}
                    className="w-full min-h-24 border-b border-gray-300 bg-transparent px-0 py-2.5 outline-none transition focus:border-primary sm:flex-1 dark:border-gray-700 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                    rows={3}
                    placeholder="Contoh: Kost Putra Melati, Jl. Kenanga No. 10"
                  />
                  <button
                    type="button"
                    onClick={handleShareLocation}
                    disabled={locationLoading}
                    className="btn btn-solid w-full disabled:opacity-50 sm:w-auto"
                  >
                    {locationLoading ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    ) : (
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    )}
                    <span>{locationLoading ? 'Loading...' : 'Lokasi'}</span>
                  </button>
                </div>
                {jarak !== null && (
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                    <svg className="h-4 w-4 shrink-0 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Jarak: ~{jarak.toFixed(1)} km dari {BASE_LOCATION.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-catatan" className="eyebrow mb-2 block text-gray-500 dark:text-gray-400">
                  Catatan Alamat (No. Rumah / Patokan)
                </label>
                <input
                  id="checkout-catatan"
                  type="text"
                  value={customerData.catatan}
                  onChange={(e) => setCustomerData({ ...customerData, catatan: e.target.value })}
                  className="w-full min-h-11 border-b border-gray-300 bg-transparent px-0 py-2.5 outline-none transition focus:border-primary dark:border-gray-700 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  placeholder="Contoh: Rt 03 Rw 05, sebelah warungPack"
                />
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Opsional, tapi sangat disarankan agar kurir mudah menemukan lokasi
                </p>
              </div>
            </div>
            </section>
          </Reveal>

          {/* 02 — PENGIRIMAN */}
          <Reveal delay={1}>
            <section className={`hairline pt-8 transition ${!userLocation ? 'opacity-70' : ''}`}>
            <p className="eyebrow mb-3 flex items-center gap-2 text-primary">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
              02 — Pengiriman
            </p>
            <h2 className="title-lg mb-6 text-2xl text-secondary sm:text-3xl dark:text-white">
              Pengiriman
            </h2>

            {!userLocation ? (
              <div className="border border-dashed border-gray-300 px-6 py-10 text-center dark:border-gray-700">
                <svg
                  className="mx-auto mb-4 h-10 w-10 text-gray-400 dark:text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="font-medium text-gray-600 dark:text-gray-300">
                  Share lokasi terlebih dahulu untuk melihat ongkir
                </p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Klik tombol &quot;Lokasi&quot; di bagian alamat
                </p>
              </div>
            ) : ongkirList.length === 0 ? (
              <div className="space-y-3" role="status" aria-label="Memuat data ongkir">
                <span className="sr-only">Memuat data ongkir...</span>
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : (
              <div>
                {ongkirList.map((ongkir) => {
                  const inRange = jarak !== null && jarak >= ongkir.jarak_min && jarak < ongkir.jarak_max;
                  const disabled = jarak !== null && !inRange;

                  return (
                    <label
                      key={ongkir.id}
                      className={`hairline flex items-center justify-between gap-4 px-1 py-4 transition ${
                        disabled
                          ? 'opacity-40 cursor-not-allowed'
                          : selectedOngkir?.id === ongkir.id
                            ? 'bg-primary/5 cursor-pointer'
                            : 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="ongkir"
                          checked={selectedOngkir?.id === ongkir.id}
                          onChange={() => !disabled && setSelectedOngkir(ongkir)}
                          disabled={disabled}
                          className="h-4 w-4 shrink-0 accent-primary text-primary"
                        />
                        <div>
                          <p className="font-medium text-secondary dark:text-gray-100">{ongkir.nama}</p>
                          <p className="eyebrow mt-1 text-gray-500 dark:text-gray-400">
                            {ongkir.jarak_min}-{ongkir.jarak_max} km
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 font-heading text-sm font-bold ${
                          ongkir.biaya === 0 ? 'text-primary' : 'text-secondary dark:text-gray-100'
                        }`}
                      >
                        {ongkir.biaya === 0 ? 'GRATIS' : formatCurrency(ongkir.biaya)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {/* Estimasi Pengiriman */}
            {jarak !== null && (
              <div className="mt-6 border-l-2 border-accent bg-accent/10 p-4">
                <div className="flex items-start gap-3">
                  <svg
                    className="h-5 w-5 shrink-0 text-secondary dark:text-accent"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-sm font-semibold text-secondary dark:text-white">
                      Estimasi pengiriman: {formatEstimateTime(
                        calculateEstimatedDelivery(jarak).min,
                        calculateEstimatedDelivery(jarak).max
                      )}
                    </p>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      Perkiraan tiba setelah pembayaran dikonfirmasi
                    </p>
                  </div>
                </div>
              </div>
            )}
            </section>
          </Reveal>
        </div>

        {/* 03 — RINGKASAN */}
        <aside className="h-fit lg:sticky lg:top-24">
          <Reveal delay={2}>
          <div className="border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <p className="eyebrow mb-3 flex items-center gap-2 text-primary">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
              03 — Ringkasan
            </p>
            <h2 className="title-lg mb-6 text-xl text-secondary sm:text-2xl dark:text-white">
              Ringkasan Pesanan
            </h2>

            <div className="space-y-2 text-sm">
              {cart.map((item) => (
                <div key={`${item.menuId}-${item.levelPedas}`} className="flex justify-between gap-4">
                  <span className="min-w-0 break-words text-gray-600 dark:text-gray-400">
                    {item.nama} x{item.qty}
                  </span>
                  <span className="shrink-0 font-medium text-secondary dark:text-gray-100">
                    {formatCurrency(item.harga * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            {/* Kode Promo */}
            <div className="hairline mt-6 pt-6">
              <label htmlFor="checkout-voucher" className="eyebrow mb-2 block text-gray-500 dark:text-gray-400">
                Kode Promo
              </label>
              {appliedVoucher ? (
                <div className="flex items-center justify-between gap-2 border-l-2 border-primary bg-primary/5 px-3 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <svg
                      className="h-4 w-4 shrink-0 text-primary"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-secondary dark:text-white">
                        {appliedVoucher.kode}
                      </p>
                      <p className="text-xs text-primary">
                        Hemat {formatCurrency(appliedVoucher.diskon)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveVoucher}
                    className="eyebrow shrink-0 text-gray-500 transition hover:text-primary dark:text-gray-400 dark:hover:text-primary"
                  >
                    Hapus
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    id="checkout-voucher"
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    className="min-h-11 min-w-0 flex-1 border-b border-gray-300 bg-transparent px-0 py-2.5 text-sm uppercase outline-none transition focus:border-primary dark:border-gray-700 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                    placeholder="Contoh: HEMAT10"
                  />
                  <button
                    type="button"
                    onClick={handleApplyVoucher}
                    disabled={validatingVoucher}
                    className="btn btn-solid disabled:opacity-50"
                  >
                    {validatingVoucher ? 'Mengecek...' : 'Pakai'}
                  </button>
                </div>
              )}
            </div>

            <div className="hairline mt-6 space-y-3 pt-6 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                <span className="shrink-0 font-medium text-secondary dark:text-gray-100">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-600 dark:text-gray-400">Jasa Jasprek</span>
                <span className="shrink-0 font-medium text-secondary dark:text-gray-100">
                  {formatCurrency(jasa)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-600 dark:text-gray-400">Ongkir</span>
                <span className="shrink-0 font-medium text-secondary dark:text-gray-100">
                  {ongkirCost === 0 ? 'GRATIS' : formatCurrency(ongkirCost)}
                </span>
              </div>
              {diskon > 0 && appliedVoucher && (
                <div className="flex justify-between gap-4 text-primary">
                  <span className="font-medium">Diskon ({appliedVoucher.kode})</span>
                  <span className="shrink-0 font-medium">-{formatCurrency(diskon)}</span>
                </div>
              )}
            </div>

            <div className="hairline mt-4 flex items-end justify-between gap-4 pt-5">
              <span className="eyebrow text-gray-500 dark:text-gray-400">Estimasi Bayar</span>
              <span className="display-lg text-3xl text-primary sm:text-4xl">
                {formatCurrency(estimasiBayar)}
              </span>
            </div>

            <div className="hairline mt-5 flex items-start gap-2 pt-5 text-sm text-gray-600 dark:text-gray-400">
              <svg
                className="mt-0.5 h-4 w-4 shrink-0 text-secondary dark:text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3z" />
              </svg>
              <p>
                Metode Pembayaran: <strong className="font-semibold text-secondary dark:text-white">QRIS (GoPay Merchant)</strong>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || !userLocation || !selectedOngkir}
              className={`btn btn-primary mt-6 w-full ${loading ? '' : 'btn-arrow'}`}
            >
              {loading ? 'Memproses...' : 'Bayar Sekarang'}
            </button>
            {!userLocation && (
              <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-sm text-gray-500 dark:text-gray-400">
                <svg className="mt-0.5 h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Share lokasi dan pilih ongkir terlebih dahulu
              </p>
            )}
          </div>
          </Reveal>
        </aside>
      </form>
    </div>
  );
}
