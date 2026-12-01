'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency } from '@/lib/pricing';

interface Voucher {
  id: string;
  kode: string;
  tipe: string;
  nilai: number;
  min_belanja: number;
  maks_diskon: number | null;
  aktif: number;
  kuota: number | null;
  terpakai: number;
  berlaku_sampai: string | null;
  created_at: string;
  updated_at: string;
}

interface VoucherForm {
  kode: string;
  tipe: 'percent' | 'amount';
  nilai: number;
  min_belanja: number;
  maks_diskon: string;
  kuota: string;
  berlaku_sampai: string;
  aktif: boolean;
}

const emptyForm: VoucherForm = {
  kode: '',
  tipe: 'percent',
  nilai: 0,
  min_belanja: 0,
  maks_diskon: '',
  kuota: '',
  berlaku_sampai: '',
  aktif: true,
};

function formatDate(date: string): string {
  const d = new Date(date.length === 10 ? `${date}T00:00:00` : date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminVouchersPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();
  const [form, setForm] = useState<VoucherForm>(emptyForm);

  useEffect(() => {
    fetchVouchers();
  }, []);

  async function fetchVouchers() {
    try {
      const res = await fetch('/api/admin/vouchers');
      const data = await res.json();
      if (data.success) setVouchers(data.vouchers);
    } catch (error) {
      console.error('Failed to fetch vouchers:', error);
    } finally {
      setLoading(false);
    }
  }

  function openForm(item?: Voucher) {
    if (item) {
      setEditingId(item.id);
      setForm({
        kode: item.kode,
        tipe: item.tipe === 'amount' ? 'amount' : 'percent',
        nilai: item.nilai,
        min_belanja: item.min_belanja || 0,
        maks_diskon: item.maks_diskon === null || item.maks_diskon === undefined ? '' : String(item.maks_diskon),
        kuota: item.kuota === null || item.kuota === undefined ? '' : String(item.kuota),
        berlaku_sampai: item.berlaku_sampai || '',
        aktif: !!item.aktif,
      });
    } else {
      setEditingId(null);
      setForm(emptyForm);
    }
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (form.nilai <= 0) {
      showToast('Nilai voucher harus lebih dari 0', 'error');
      return;
    }
    if (form.tipe === 'percent' && form.nilai > 100) {
      showToast('Nilai persen tidak boleh lebih dari 100', 'error');
      return;
    }

    setSaving(true);
    try {
      const url = editingId ? `/api/admin/vouchers/${editingId}` : '/api/admin/vouchers';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kode: form.kode,
          tipe: form.tipe,
          nilai: Number(form.nilai),
          min_belanja: Number(form.min_belanja) || 0,
          maks_diskon: form.maks_diskon === '' ? null : Number(form.maks_diskon),
          kuota: form.kuota === '' ? null : Number(form.kuota),
          berlaku_sampai: form.berlaku_sampai || null,
          aktif: form.aktif,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setShowForm(false);
        showToast(editingId ? 'Voucher berhasil diupdate' : 'Voucher berhasil dibuat');
        fetchVouchers();
      } else {
        showToast(data.error || 'Gagal menyimpan voucher', 'error');
      }
    } catch {
      showToast('Gagal menyimpan voucher', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(item: Voucher) {
    try {
      const res = await fetch(`/api/admin/vouchers/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aktif: !item.aktif }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(item.aktif ? `Voucher "${item.kode}" dinonaktifkan` : `Voucher "${item.kode}" diaktifkan`);
        fetchVouchers();
      } else {
        showToast(data.error || 'Gagal mengubah status voucher', 'error');
      }
    } catch {
      showToast('Gagal mengubah status voucher', 'error');
    }
  }

  async function handleDelete(item: Voucher) {
    if (!confirm(`Yakin hapus voucher "${item.kode}"?`)) return;
    try {
      const res = await fetch(`/api/admin/vouchers/${item.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Voucher berhasil dihapus');
        fetchVouchers();
      } else {
        showToast(data.error || 'Gagal menghapus voucher', 'error');
      }
    } catch {
      showToast('Gagal menghapus voucher', 'error');
    }
  }

  function statusBadge(item: Voucher): { label: string; className: string } {
    const kuotaHabis = item.kuota !== null && item.kuota !== undefined && item.terpakai >= item.kuota;
    const kedaluwarsa =
      !!item.berlaku_sampai &&
      new Date(item.berlaku_sampai.length === 10 ? `${item.berlaku_sampai}T23:59:59` : item.berlaku_sampai).getTime() <
        Date.now();

    if (!item.aktif) return { label: 'Nonaktif', className: 'bg-status-dibatalkan/10 text-status-dibatalkan' };
    if (kuotaHabis) return { label: 'Habis', className: 'bg-black/5 text-gray-700 dark:bg-white/10 dark:text-gray-300' };
    if (kedaluwarsa) return { label: 'Kedaluwarsa', className: 'bg-status-dimasak/15 text-status-dimasak' };
    return { label: 'Aktif', className: 'bg-status-selesai/10 text-status-selesai' };
  }

  const inputClass =
    'w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors rounded-none';

  return (
    <AdminGuard>
      <div className="flex flex-col md:flex-row min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <p className="eyebrow text-primary mb-3">Promo &amp; Diskon</p>
              <h1 className="display-lg text-3xl sm:text-4xl text-secondary dark:text-white">Kelola Voucher</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Buat dan atur kode promo untuk pelanggan</p>
            </div>
            <button
              onClick={() => openForm()}
              className="btn btn-primary min-h-11 inline-flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Tambah Voucher
            </button>
          </div>
          <div className="hairline mb-6" />

          {/* Modal Form */}
          {showForm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                <div className="hairline pt-4 mb-5">
                  <h2 className="title-lg text-lg text-secondary dark:text-white">
                    {editingId ? 'Edit Voucher' : 'Tambah Voucher'}
                  </h2>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Kode Voucher</label>
                    <input
                      type="text"
                      required
                      value={form.kode}
                      onChange={(e) => setForm({ ...form, kode: e.target.value.toUpperCase() })}
                      className={`${inputClass} uppercase font-mono`}
                      placeholder="Contoh: HEMAT10"
                    />
                  </div>

                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Tipe Diskon</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, tipe: 'percent' })}
                        className={`min-h-11 px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] border transition ${
                          form.tipe === 'percent'
                            ? 'bg-secondary border-secondary text-white dark:bg-white dark:border-white dark:text-secondary'
                            : 'bg-transparent border-black/20 text-gray-600 dark:border-white/25 dark:text-gray-300 hover:border-primary hover:text-primary'
                        }`}
                      >
                        Persen (%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, tipe: 'amount' })}
                        className={`min-h-11 px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] border transition ${
                          form.tipe === 'amount'
                            ? 'bg-secondary border-secondary text-white dark:bg-white dark:border-white dark:text-secondary'
                            : 'bg-transparent border-black/20 text-gray-600 dark:border-white/25 dark:text-gray-300 hover:border-primary hover:text-primary'
                        }`}
                      >
                        Nominal (Rp)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">
                      {form.tipe === 'percent' ? 'Nilai Diskon (%)' : 'Nilai Diskon (Rp)'}
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={form.tipe === 'percent' ? 100 : undefined}
                      value={form.nilai || ''}
                      onChange={(e) => setForm({ ...form, nilai: Number(e.target.value) })}
                      className={inputClass}
                      placeholder={form.tipe === 'percent' ? 'Contoh: 10' : 'Contoh: 5000'}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Minimal Belanja (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        value={form.min_belanja || ''}
                        onChange={(e) => setForm({ ...form, min_belanja: Number(e.target.value) })}
                        className={inputClass}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Maks. Diskon (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        value={form.maks_diskon}
                        onChange={(e) => setForm({ ...form, maks_diskon: e.target.value })}
                        className={inputClass}
                        placeholder="Tanpa batas"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Kuota Pemakaian</label>
                      <input
                        type="number"
                        min={1}
                        value={form.kuota}
                        onChange={(e) => setForm({ ...form, kuota: e.target.value })}
                        className={inputClass}
                        placeholder="Tanpa batas"
                      />
                    </div>
                    <div>
                      <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Berlaku Sampai</label>
                      <input
                        type="date"
                        value={form.berlaku_sampai}
                        onChange={(e) => setForm({ ...form, berlaku_sampai: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <label htmlFor="aktif" className="flex items-center gap-2 min-h-11 cursor-pointer">
                    <input
                      type="checkbox"
                      id="aktif"
                      checked={form.aktif}
                      onChange={(e) => setForm({ ...form, aktif: e.target.checked })}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-sm font-medium text-secondary dark:text-white">Aktif</span>
                  </label>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="btn btn-primary flex-1 min-h-11 disabled:opacity-50"
                    >
                      {saving ? 'Menyimpan...' : 'Simpan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="btn btn-outline flex-1 min-h-11"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Tabel Voucher */}
          <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="border-b border-black/10 dark:border-white/10">
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Kode</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Tipe</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Nilai</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Min. Belanja</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Kuota Terpakai</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Status</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">Memuat data...</td>
                    </tr>
                  ) : vouchers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                        <div className="flex flex-col items-center gap-3">
                          <svg className="w-10 h-10 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                          </svg>
                          <span className="eyebrow text-[0.6rem]">Belum ada voucher. Klik &quot;Tambah Voucher&quot; untuk membuat.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    vouchers.map((item) => {
                      const status = statusBadge(item);
                      return (
                        <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition">
                          <td className="px-4 py-3">
                            <span className="font-mono font-semibold text-secondary dark:text-white">{item.kode}</span>
                            {item.berlaku_sampai && (
                              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">s/d {formatDate(item.berlaku_sampai)}</p>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-[0.12em] ${
                              item.tipe === 'percent' ? 'bg-status-diterima/10 text-status-diterima' : 'bg-status-diantar/10 text-status-diantar'
                            }`}>
                              {item.tipe === 'percent' ? 'Persen' : 'Nominal'}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-medium text-secondary dark:text-white">
                            {item.tipe === 'percent' ? `${item.nilai}%` : formatCurrency(item.nilai)}
                          </td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                            {item.min_belanja > 0 ? formatCurrency(item.min_belanja) : '-'}
                          </td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                            {item.terpakai} / {item.kuota === null || item.kuota === undefined ? 'Tanpa batas' : item.kuota}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-[0.12em] ${status.className}`}>
                              {status.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => openForm(item)}
                                className="btn btn-outline min-h-11 px-3 text-[0.6rem]"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleToggle(item)}
                                className="btn btn-outline min-h-11 px-3 text-[0.6rem]"
                              >
                                {item.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                              </button>
                              <button
                                onClick={() => handleDelete(item)}
                                className="btn btn-outline min-h-11 px-3 text-[0.6rem] text-status-dibatalkan border-status-dibatalkan/40 hover:border-status-dibatalkan"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
