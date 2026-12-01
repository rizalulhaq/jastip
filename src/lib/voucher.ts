import Database from 'better-sqlite3';
import { formatCurrency } from '@/lib/pricing';

export interface Voucher {
  id: string;
  kode: string;
  tipe: string; // 'percent' | 'amount'
  nilai: number;
  min_belanja: number | null;
  maks_diskon: number | null;
  aktif: number;
  kuota: number | null;
  terpakai: number;
  berlaku_sampai: string | null;
  created_at: string;
  updated_at: string;
}

export interface VoucherValidationResult {
  success: boolean;
  diskon: number;
  tipe: string;
  nilai: number;
  message: string;
  kode: string;
  voucher?: Voucher;
}

export function normalizeKode(kode: unknown): string {
  return String(kode ?? '').trim().toUpperCase();
}

/** Konversi nilai boolean/angka menjadi 1 atau 0 */
export function toAktif(value: unknown): number {
  return value === false || value === 0 || value === '0' ? 0 : 1;
}

/** Cek apakah voucher sudah melewati batas berlaku */
export function isExpired(voucher: Voucher): boolean {
  if (!voucher.berlaku_sampai) return false;
  const raw = voucher.berlaku_sampai;
  // 'YYYY-MM-DD' dianggap berlaku sampai akhir hari
  const exp = raw.length === 10 ? new Date(`${raw}T23:59:59`) : new Date(raw);
  if (Number.isNaN(exp.getTime())) return false;
  return exp.getTime() < Date.now();
}

/** Hitung besaran diskon untuk sebuah subtotal */
export function hitungDiskon(voucher: Voucher, subtotal: number): number {
  let diskon = 0;

  if (voucher.tipe === 'percent') {
    diskon = Math.floor((subtotal * voucher.nilai) / 100);
    // 0 / kosong = tanpa batas maksimal diskon
    if (voucher.maks_diskon !== null && voucher.maks_diskon !== undefined && voucher.maks_diskon > 0) {
      diskon = Math.min(diskon, voucher.maks_diskon);
    }
  } else {
    diskon = voucher.nilai;
  }

  return Math.max(0, Math.min(diskon, subtotal));
}

/**
 * Validasi voucher berdasarkan kode + subtotal.
 * Mengembalikan detail hasil validasi termasuk besaran diskon.
 */
export function validateVoucher(
  db: Database.Database,
  kodeInput: unknown,
  subtotal: number
): VoucherValidationResult {
  const kode = normalizeKode(kodeInput);
  const gagal = (message: string): VoucherValidationResult => ({
    success: false,
    diskon: 0,
    tipe: '',
    nilai: 0,
    message,
    kode,
  });

  if (!kode) return gagal('Kode promo belum diisi');
  if (typeof subtotal !== 'number' || Number.isNaN(subtotal) || subtotal <= 0) {
    return gagal('Subtotal pesanan tidak valid');
  }

  const voucher = db
    .prepare('SELECT * FROM vouchers WHERE UPPER(kode) = ?')
    .get(kode) as Voucher | undefined;

  if (!voucher) return gagal('Voucher tidak ditemukan');
  if (!voucher.aktif) return gagal('Voucher sudah tidak aktif');
  if (isExpired(voucher)) return gagal('Voucher sudah kedaluwarsa');
  if (voucher.kuota !== null && voucher.kuota !== undefined && voucher.terpakai >= voucher.kuota) {
    return gagal('Kuota voucher sudah habis');
  }

  const minBelanja = voucher.min_belanja || 0;
  if (subtotal < minBelanja) {
    return gagal(`Minimal belanja ${formatCurrency(minBelanja)} untuk pakai voucher ini`);
  }

  const diskon = hitungDiskon(voucher, subtotal);
  if (diskon <= 0) {
    return gagal('Voucher tidak bisa dipakai untuk pesanan ini');
  }

  return {
    success: true,
    diskon,
    tipe: voucher.tipe,
    nilai: voucher.nilai,
    message: 'Voucher berhasil dipakai',
    kode: voucher.kode,
    voucher,
  };
}

/**
 * Validasi input form voucher (tambah/edit).
 * Mengembalikan pesan error, atau null jika valid.
 */
export function validasiInputVoucher(body: Record<string, unknown>): string | null {
  const kode = normalizeKode(body.kode);
  const tipe = body.tipe;
  const nilai = Number(body.nilai);
  const minBelanja = body.min_belanja === undefined || body.min_belanja === null || body.min_belanja === '' ? 0 : Number(body.min_belanja);
  const maksDiskon = body.maks_diskon === undefined || body.maks_diskon === null || body.maks_diskon === '' ? null : Number(body.maks_diskon);
  const kuota = body.kuota === undefined || body.kuota === null || body.kuota === '' ? null : Number(body.kuota);

  if (!kode) return 'Kode voucher wajib diisi';
  if (tipe !== 'percent' && tipe !== 'amount') return 'Tipe voucher tidak valid';
  if (!Number.isFinite(nilai) || nilai <= 0) return 'Nilai voucher harus lebih dari 0';
  if (tipe === 'percent' && nilai > 100) return 'Nilai persen tidak boleh lebih dari 100';
  if (!Number.isFinite(minBelanja) || minBelanja < 0) return 'Minimal belanja tidak valid';
  if (maksDiskon !== null && (!Number.isFinite(maksDiskon) || maksDiskon < 0)) {
    return 'Maksimal diskon tidak valid';
  }
  if (kuota !== null && (!Number.isFinite(kuota) || kuota < 1)) return 'Kuota harus lebih dari 0';

  return null;
}
