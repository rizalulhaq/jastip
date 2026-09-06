'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import QRCode from 'qrcode';

export default function PaymentPage() {
  const { orderId } = useParams();
  const router = useRouter();
  const [qrImage, setQrImage] = useState('');
  const [totalPayment, setTotalPayment] = useState(0);
  const [fee, setFee] = useState(0);
  const [expiredAt, setExpiredAt] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPaymentDetails();
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/payment/${orderId}/status`);
        const data = await res.json();
        if (data.status === 'completed' || data.status === 'paid') {
          router.push(`/nota/${orderId}`);
        }
      } catch (error) {
        console.error('Status check failed:', error);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [orderId, router]);

  async function fetchPaymentDetails() {
    try {
      const res = await fetch(`/api/payment/${orderId}`);
      const data = await res.json();

      if (data.success) {
        setTotalPayment(data.totalPayment);
        setFee(data.fee || 0);

        if (data.qrString) {
          const qr = await QRCode.toDataURL(data.qrString, { width: 300, margin: 2 });
          setQrImage(qr);
        }

        if (data.expiredAt) {
          setExpiredAt(new Date(data.expiredAt));
        }
      } else {
        setError(data.error || 'Gagal memuat pembayaran');
      }
    } catch (error) {
      console.error('Failed to fetch payment:', error);
      setError('Gagal memuat pembayaran');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!expiredAt) return;
    const timer = setInterval(() => {
      const diff = expiredAt.getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('EXPIRED');
        clearInterval(timer);
      } else {
        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        setTimeLeft(`${mins}:${secs.toString().padStart(2, '0')}`);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [expiredAt]);

  if (loading) {
    return (
      <div className="container mx-auto p-6 max-w-md text-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mx-auto mb-4" />
          <div className="h-96 bg-gray-200 rounded-lg" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6 max-w-md text-center">
        <h1 className="text-2xl font-bold mb-4 text-red-500">Gagal Memuat Pembayaran</h1>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={() => router.push('/menu')}
          className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition"
        >
          Kembali ke Menu
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-md">
      <h1 className="text-2xl font-bold mb-4 text-center">Selesaikan Pembayaran</h1>
      <p className="text-gray-600 mb-2 text-center">Order ID: <span className="font-mono font-medium">{orderId}</span></p>

      {timeLeft && (
        <p className="text-center mb-4">
          <span className={`text-sm font-medium ${timeLeft === 'EXPIRED' ? 'text-red-500' : 'text-gray-500'}`}>
            Batas waktu: {timeLeft}
          </span>
        </p>
      )}

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        {qrImage ? (
          <img src={qrImage} alt="QRIS" className="w-full" />
        ) : (
          <div className="animate-pulse bg-gray-200 h-72 rounded-lg" />
        )}
      </div>

      <div className="mt-4 text-center">
        <p className="text-primary font-bold text-xl">
          Rp {totalPayment.toLocaleString('id-ID')}
        </p>
        {fee > 0 && (
          <p className="text-xs text-gray-400 mt-1">
            Termasuk fee QRIS Rp {fee.toLocaleString('id-ID')}
          </p>
        )}
        <p className="text-sm text-gray-500 mt-2">
          Scan QR Code di atas menggunakan aplikasi e-wallet atau mobile banking Anda
        </p>
      </div>
    </div>
  );
}
