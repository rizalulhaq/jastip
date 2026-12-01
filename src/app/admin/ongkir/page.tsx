'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency } from '@/lib/pricing';

interface Ongkir {
  id: string;
  nama: string;
  jarak_min: number;
  jarak_max: number;
  biaya: number;
  aktif: boolean;
}

export default function AdminOngkirPage() {
  const [ongkirList, setOngkirList] = useState<Ongkir[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { showToast } = useToast();
  const [form, setForm] = useState({
    nama: '',
    jarak_min: 0,
    jarak_max: 0,
    biaya: 0,
    aktif: true,
  });

  useEffect(() => {
    fetchOngkir();
  }, []);

  async function fetchOngkir() {
    try {
      const res = await fetch('/api/admin/ongkir');
      const data = await res.json();
      if (data.success) setOngkirList(data.ongkir);
    } catch (error) {
      console.error('Failed to fetch ongkir:', error);
    } finally {
      setLoading(false);
    }
  }

  function openForm(item?: Ongkir) {
    if (item) {
      setEditingId(item.id);
      setForm({
        nama: item.nama,
        jarak_min: item.jarak_min,
        jarak_max: item.jarak_max,
        biaya: item.biaya,
        aktif: item.aktif,
      });
    } else {
      setEditingId(null);
      setForm({ nama: '', jarak_min: 0, jarak_max: 0, biaya: 0, aktif: true });
    }
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const url = editingId ? `/api/admin/ongkir/${editingId}` : '/api/admin/ongkir';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (data.success) {
        setShowForm(false);
        showToast('Ongkir berhasil disimpan');
        fetchOngkir();
      }
    } catch (error) {
      showToast('Gagal menyimpan ongkir', 'error');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Yakin hapus data ongkir ini?')) return;
    try {
      const res = await fetch(`/api/admin/ongkir/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Ongkir berhasil dihapus');
        fetchOngkir();
      }
    } catch (error) {
      showToast('Gagal menghapus ongkir', 'error');
    }
  }

  return (
    <AdminGuard>
      <div className="flex flex-col md:flex-row min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-w-0">
          <Reveal className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <p className="eyebrow text-primary mb-3">Biaya Pengiriman</p>
              <h1 className="display-lg text-3xl sm:text-4xl text-secondary dark:text-white">Kelola Ongkir</h1>
            </div>
            <button
              onClick={() => openForm()}
              className="btn btn-primary btn-arrow min-h-11 inline-flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Tambah Ongkir
            </button>
          </Reveal>
          <div className="hairline mb-6" />

          {/* Modal Form */}
          {showForm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="page-enter bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                <div className="hairline pt-4 mb-5">
                  <h2 className="title-lg text-lg text-secondary dark:text-white">
                    {editingId ? 'Edit Ongkir' : 'Tambah Ongkir'}
                  </h2>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Nama Zona</label>
                    <input
                      type="text"
                      required
                      value={form.nama}
                      onChange={(e) => setForm({ ...form, nama: e.target.value })}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                      placeholder="Contoh: Dalam 3 km"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Jarak Min (km)</label>
                      <input
                        type="number"
                        required
                        value={form.jarak_min}
                        onChange={(e) => setForm({ ...form, jarak_min: Number(e.target.value) })}
                        className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Jarak Max (km)</label>
                      <input
                        type="number"
                        required
                        value={form.jarak_max}
                        onChange={(e) => setForm({ ...form, jarak_max: Number(e.target.value) })}
                        className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Biaya (Rp)</label>
                    <input
                      type="number"
                      required
                      value={form.biaya}
                      onChange={(e) => setForm({ ...form, biaya: Number(e.target.value) })}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                    />
                  </div>
                  <label className="flex items-center gap-2 min-h-11 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.aktif}
                      onChange={(e) => setForm({ ...form, aktif: e.target.checked })}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-sm font-medium text-secondary dark:text-white">Aktif</span>
                  </label>
                  <div className="flex gap-2 pt-2">
                    <button type="submit" className="btn btn-primary flex-1 min-h-11">Simpan</button>
                    <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline flex-1 min-h-11">Batal</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Tabel Ongkir */}
          <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="border-b border-black/10 dark:border-white/10">
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Nama Zona</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Jarak</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Biaya</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Status</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {loading ? (
                    [...Array(6)].map((_, i) => (
                      <tr key={`skeleton-${i}`}>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-36" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-9 w-28" /></td>
                      </tr>
                    ))
                  ) : ongkirList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">Belum ada data ongkir</td>
                    </tr>
                  ) : (
                    ongkirList.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition">
                        <td className="px-4 py-3 font-medium text-secondary dark:text-white">{item.nama}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{item.jarak_min} - {item.jarak_max} km</td>
                        <td className="px-4 py-3 font-medium text-secondary dark:text-white">{item.biaya === 0 ? 'GRATIS' : formatCurrency(item.biaya)}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-[0.12em] ${item.aktif ? 'bg-status-selesai/10 text-status-selesai' : 'bg-status-dibatalkan/10 text-status-dibatalkan'}`}>
                            {item.aktif ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => openForm(item)} className="btn btn-outline min-h-11 px-3 text-[0.6rem]">Edit</button>
                            <button onClick={() => handleDelete(item.id)} className="btn btn-outline min-h-11 px-3 text-[0.6rem] text-status-dibatalkan border-status-dibatalkan/40 hover:border-status-dibatalkan">Hapus</button>
                          </div>
                        </td>
                      </tr>
                    ))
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
