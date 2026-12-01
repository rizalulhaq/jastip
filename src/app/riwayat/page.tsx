import type { Metadata } from 'next';
import RiwayatClient from './RiwayatClient';

export const metadata: Metadata = {
  title: 'Riwayat Pesanan',
  description:
    'Lihat riwayat pesanan geprek kamu berdasarkan nomor HP dan pesan ulang favoritmu dengan cepat.',
};

export default function RiwayatPage() {
  return <RiwayatClient />;
}
