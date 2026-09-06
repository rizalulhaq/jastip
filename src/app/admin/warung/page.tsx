'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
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
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Kelola Warung</h1>
            <button
              onClick={() => openForm()}
              className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-dark transition"
            >
              + Tambah Warung
            </button>
          </div>

          {showForm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
                <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Warung' : 'Tambah Warung'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Warung</label>
                    <input
                      type="text"
                      required
                      value={form.nama}
                      onChange={(e) => {
                        const nama = e.target.value;
                        setForm({ ...form, nama, slug: editingId ? form.slug : generateSlug(nama) });
                      }}
                      className="w-full p-2 border rounded-lg"
                      placeholder="Geprek Bu Choy"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                    <input
                      type="text"
                      required
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                      placeholder="geprek-bu-choy"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
                    <input
                      type="text"
                      value={form.alamat}
                      onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                      placeholder="Jl. Sukolilo No. 1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">No. HP</label>
                    <input
                      type="text"
                      value={form.no_hp}
                      onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                      placeholder="08123456789"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jam Buka</label>
                    <input
                      type="text"
                      value={form.jam_buka}
                      onChange={(e) => setForm({ ...form, jam_buka: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                      placeholder="08.00 - 21.00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                    <textarea
                      value={form.deskripsi}
                      onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                      rows={2}
                      placeholder="Geprek pedas favorit mahasiswa"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="aktif"
                      checked={form.aktif}
                      onChange={(e) => setForm({ ...form, aktif: e.target.checked })}
                      className="rounded"
                    />
                    <label htmlFor="aktif" className="text-sm text-gray-700">Aktif</label>
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary-dark transition">
                      Simpan
                    </button>
                    <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-200 py-2 rounded-lg font-medium hover:bg-gray-300 transition">
                      Batal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nama</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Slug</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">No. HP</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Jam Buka</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Memuat data...</td></tr>
                ) : warungList.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Belum ada warung</td></tr>
                ) : (
                  warungList.map((warung) => (
                    <tr key={warung.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{warung.nama}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 font-mono">{warung.slug}</td>
                      <td className="px-4 py-3">{warung.no_hp || '-'}</td>
                      <td className="px-4 py-3 text-sm">{warung.jam_buka || '-'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${warung.aktif ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {warung.aktif ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 flex gap-2">
                        <button onClick={() => openForm(warung)} className="text-blue-500 hover:underline text-sm">Edit</button>
                        <button onClick={() => handleDelete(warung.id)} className="text-red-500 hover:underline text-sm">Hapus</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
