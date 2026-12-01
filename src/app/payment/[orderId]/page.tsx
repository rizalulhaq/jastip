'use client';

import { Suspense, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import { useToast } from '@/components/ui/Toast';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
          <div className="space-y-6">
            <Skeleton className="mx-auto h-10 w-56" />
            <Skeleton className="mx-auto h-6 w-40" />
            <Skeleton className="h-96 w-full" />
            <Skeleton className="mx-auto h-12 w-full" />
          </div>
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}

function PaymentContent() {
  const { orderId } = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const [qrImage, setQrImage] = useState('');
  const [paymentLink, setPaymentLink] = useState('');
  const [totalPayment, setTotalPayment] = useState(0);
  const [fee, setFee] = useState(0);
  const [estimatedMinutes, setEstimatedMinutes] = useState(0);
  const [expiredAt, setExpiredAt] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPaymentDetails();
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;
    // Cek tiap detik. Gateway punya cache 2 detik, jadi API GoPay tidak dipanggil tiap detik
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
    }, 1000);
    return () => clearInterval(interval);
  }, [orderId, router]);

  async function fetchPaymentDetails() {
    try {
      const res = await fetch(`/api/payment/${orderId}`);
      const data = await res.json();

      if (data.success) {
        setTotalPayment(data.totalPayment);
        setFee(data.fee || 0);
        setEstimatedMinutes(data.estimatedMinutes || 20);

        if (data.qrString && data.qrString.startsWith('http')) {
          setPaymentLink(data.qrString);
        } else if (data.qrString) {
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
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="space-y-6" aria-busy="true" aria-label="Memuat pembayaran">
          <Skeleton className="mx-auto h-10 w-56" />
          <Skeleton className="mx-auto h-6 w-40" />
          <Skeleton className="mx-auto h-6 w-56" />
          <Skeleton className="h-96 w-full" />
          <Skeleton className="mx-auto h-12 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24 text-center">
        <h1 className="display-lg text-3xl text-status-dibatalkan mb-4">Gagal Memuat Pembayaran</h1>
        <p className="text-base text-neutral-600 dark:text-neutral-400 mb-8 break-words">{error}</p>
        <button
          onClick={() => router.push('/menu')}
          className="btn btn-primary w-full sm:w-auto"
        >
          Kembali ke Menu
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <Reveal>
        <h1 className="display-lg text-4xl sm:text-5xl text-center text-secondary dark:text-white">
          Selesaikan Pembayaran
        </h1>
        <p className="mt-5 eyebrow text-center text-neutral-500 dark:text-neutral-400 break-all">
          Order ID:{' '}
          <span className="font-mono tracking-normal normal-case text-neutral-700 dark:text-neutral-300">
            {orderId}
          </span>
        </p>

        {timeLeft && (
          <p className="mt-6 text-center">
            <span
              className={`eyebrow inline-flex items-center justify-center gap-2 ${
                timeLeft === 'EXPIRED'
                  ? 'text-status-dibatalkan'
                  : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              {timeLeft !== 'EXPIRED' && (
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-current" />
              )}
              {timeLeft === 'EXPIRED' ? 'Masa berlaku habis' : `Berlaku ${timeLeft}`}
            </span>
          </p>
        )}
      </Reveal>

      <Reveal delay={1}>
      <div className="mt-8 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8">
        {paymentLink ? (
          <div className="text-center py-6 sm:py-8">
            <svg className="w-14 h-14 mx-auto text-primary mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <a
              href={`${paymentLink}${paymentLink.includes('?') ? '&' : '?'}qris_only=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary w-full"
            >
              Bayar Sekarang
            </a>
            <p className="mt-4 text-xs text-neutral-500 dark:text-neutral-400">Klik tombol di atas untuk membuka halaman pembayaran</p>
          </div>
        ) : qrImage ? (
          <img src={qrImage} alt="QRIS" className="block w-full max-w-[280px] mx-auto aspect-square object-contain" />
        ) : (
          <Skeleton className="h-64 w-full sm:h-72" />
        )}
      </div>
      </Reveal>

      <Reveal delay={2}>
      <div className="mt-6 text-center">
        <p className="display-xl text-4xl sm:text-5xl text-secondary dark:text-white break-words">
          Rp {totalPayment.toLocaleString('id-ID')}
        </p>
        {fee > 0 && (
          <p className="eyebrow mt-3 text-neutral-500 dark:text-neutral-400">
            Termasuk fee QRIS Rp {fee.toLocaleString('id-ID')}
          </p>
        )}
        <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
          Scan QR Code di atas menggunakan aplikasi e-wallet atau mobile banking Anda
        </p>
      </div>
      </Reveal>

      {/* Estimasi Waktu Tiba */}
      {estimatedMinutes > 0 && (
        <div className="mt-8 hairline pt-4 flex items-start gap-3">
          <svg className="w-5 h-5 shrink-0 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Estimasi tiba: {estimatedMinutes} menit setelah pembayaran
          </p>
        </div>
      )}

      <div className="mt-8 text-center space-y-3">
        <button
          onClick={async () => {
            try {
              // fresh=1 → tembus cache gateway, ambil data paling baru dari GoPay
              const res = await fetch(`/api/payment/${orderId}/status?fresh=1`);
              const data = await res.json();
              if (data.status === 'completed' || data.status === 'paid') {
                router.push(`/nota/${orderId}`);
              } else {
                showToast('Jika sudah bayar, tunggu beberapa detik lalu coba lagi.', 'info');
              }
            } catch {
              showToast('Gagal cek status', 'error');
            }
          }}
          className="btn btn-primary btn-arrow w-full"
        >
          Cek Pembayaran
        </button>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Otomatis cek setiap detik. Kalau barusan bayar dan belum terdeteksi, tekan tombol di atas untuk cek ulang langsung.
        </p>
      </div>
    </div>
  );
}
