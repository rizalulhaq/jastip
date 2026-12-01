'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';

interface Warung {
  id: string;
  nama: string;
  slug: string;
  alamat: string | null;
  no_hp: string | null;
  jam_buka: string | null;
  deskripsi: string | null;
  aktif: number;
}

export default function AdminWarungPage() {
  const [warungList, setWarungList] = useState<Warung[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { showToast } = useToast();
  const [form, setForm] = useState({
    nama: '',
    slug: '',
    alamat: '',
    no_hp: '',
    jam_buka: '',
    deskripsi: '',
    aktif: true,
  });

  useEffect(() => {
    fetchWarung();
  }, []);

  async function fetchWarung() {
    try {
      const res = await fetch('/api/admin/warung');
      const data = await res.json();
      if (data.success) setWarungList(data.warung);
    } catch (error) {
      console.error('Failed to fetch warung:', error);
    } finally {
      setLoading(false);
    }
  }

  function openForm(warung?: Warung) {
    if (warung) {
      setEditingId(warung.id);
      setForm({
        nama: warung.nama,
        slug: warung.slug,
        alamat: warung.alamat || '',
        no_hp: warung.no_hp || '',
        jam_buka: warung.jam_buka || '',
        deskripsi: warung.deskripsi || '',
        aktif: !!warung.aktif,
      });
    } else {
      setEditingId(null);
      setForm({ nama: '', slug: '', alamat: '', no_hp: '', jam_buka: '', deskripsi: '', aktif: true });
    }
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const url = editingId ? `/api/admin/warung/${editingId}` : '/api/admin/warung';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (data.success) {
        setShowForm(false);
        showToast(editingId ? 'Warung berhasil diupdate' : 'Warung berhasil ditambahkan');
        fetchWarung();
      }
    } catch (error) {
      showToast('Gagal menyimpan warung', 'error');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Yakin hapus warung ini?')) return;
    try {
      const res = await fetch(`/api/admin/warung/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Warung berhasil dihapus');
        fetchWarung();
      }
    } catch (error) {
      showToast('Gagal menghapus warung', 'error');
    }
  }

  function generateSlug(nama: string) {
    return nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  return (
    <AdminGuard>
      <div className="flex flex-col md:flex-row min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-w-0">
          <Reveal className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <p className="eyebrow text-primary mb-3">Mitra Penjual</p>
              <h1 className="display-lg text-3xl sm:text-4xl text-secondary dark:text-white">Kelola Warung</h1>
            </div>
            <button
              onClick={() => openForm()}
              className="btn btn-primary btn-arrow min-h-11 inline-flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Tambah Warung
            </button>
          </Reveal>
          <div className="hairline mb-6" />

          {showForm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="page-enter bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 p-6 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
                <div className="hairline pt-4 mb-5">
                  <h2 className="title-lg text-lg text-secondary dark:text-white">
                    {editingId ? 'Edit Warung' : 'Tambah Warung'}
                  </h2>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Nama Warung</label>
                    <input
                      type="text"
                      required
                      value={form.nama}
                      onChange={(e) => {
                        const nama = e.target.value;
                        setForm({ ...form, nama, slug: editingId ? form.slug : generateSlug(nama) });
                      }}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                      placeholder="Geprek Bu Choy"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Slug</label>
                    <input
                      type="text"
                      required
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors font-mono"
                      placeholder="geprek-bu-choy"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Alamat</label>
                    <input
                      type="text"
                      value={form.alamat}
                      onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                      placeholder="Jl. Sukolilo No. 1"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">No. HP</label>
                    <input
                      type="text"
                      value={form.no_hp}
                      onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                      placeholder="08123456789"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Jam Buka</label>
                    <input
                      type="text"
                      value={form.jam_buka}
                      onChange={(e) => setForm({ ...form, jam_buka: e.target.value })}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                      placeholder="08.00 - 21.00"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Deskripsi</label>
                    <textarea
                      value={form.deskripsi}
                      onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                      className="w-full p-3 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors rounded-none resize-none"
                      rows={2}
                      placeholder="Geprek pedas favorit mahasiswa"
                    />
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
                  <div className="flex gap-2">
                    <button type="submit" className="btn btn-primary flex-1 min-h-11">Simpan</button>
                    <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline flex-1 min-h-11">Batal</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px]">
                <thead>
                  <tr className="border-b border-black/10 dark:border-white/10">
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Nama</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Slug</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">No. HP</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Jam Buka</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Status</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {loading ? (
                    [...Array(6)].map((_, i) => (
                      <tr key={`skeleton-${i}`}>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-36" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-28" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-28" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-9 w-28" /></td>
                      </tr>
                    ))
                  ) : warungList.length === 0 ? (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">Belum ada warung</td></tr>
                  ) : (
                    warungList.map((warung) => (
                      <tr key={warung.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition">
                        <td className="px-4 py-3 font-medium text-secondary dark:text-white">{warung.nama}</td>
                        <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 font-mono">{warung.slug}</td>
                        <td className="px-4 py-3 text-secondary dark:text-white">{warung.no_hp || '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{warung.jam_buka || '-'}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-[0.12em] ${warung.aktif ? 'bg-status-selesai/10 text-status-selesai' : 'bg-status-dibatalkan/10 text-status-dibatalkan'}`}>
                            {warung.aktif ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => openForm(warung)} className="btn btn-outline min-h-11 px-3 text-[0.6rem]">Edit</button>
                            <button onClick={() => handleDelete(warung.id)} className="btn btn-outline min-h-11 px-3 text-[0.6rem] text-status-dibatalkan border-status-dibatalkan/40 hover:border-status-dibatalkan">Hapus</button>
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
