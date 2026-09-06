'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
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
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Kelola Ongkir</h1>
            <button
              onClick={() => openForm()}
              className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-dark transition"
            >
              + Tambah Ongkir
            </button>
          </div>

          {/* Modal Form */}
          {showForm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Ongkir' : 'Tambah Ongkir'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nama Zona</label>
                    <input
                      type="text"
                      required
                      value={form.nama}
                      onChange={(e) => setForm({ ...form, nama: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                      placeholder="Contoh: Dalam 3 km"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Jarak Min (km)</label>
                      <input
                        type="number"
                        required
                        value={form.jarak_min}
                        onChange={(e) => setForm({ ...form, jarak_min: Number(e.target.value) })}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Jarak Max (km)</label>
                      <input
                        type="number"
                        required
                        value={form.jarak_max}
                        onChange={(e) => setForm({ ...form, jarak_max: Number(e.target.value) })}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Biaya (Rp)</label>
                    <input
                      type="number"
                      required
                      value={form.biaya}
                      onChange={(e) => setForm({ ...form, biaya: Number(e.target.value) })}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.aktif}
                      onChange={(e) => setForm({ ...form, aktif: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <label className="text-sm font-medium">Aktif</label>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button type="submit" className="flex-1 bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary-dark">
                      Simpan
                    </button>
                    <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-200 py-2 rounded-lg font-medium hover:bg-gray-300">
                      Batal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Tabel Ongkir */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nama Zona</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Jarak</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Biaya</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">Memuat data...</td>
                  </tr>
                ) : ongkirList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">Belum ada data ongkir</td>
                  </tr>
                ) : (
                  ongkirList.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{item.nama}</td>
                      <td className="px-4 py-3">{item.jarak_min} - {item.jarak_max} km</td>
                      <td className="px-4 py-3">{item.biaya === 0 ? 'GRATIS' : formatCurrency(item.biaya)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${item.aktif ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {item.aktif ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => openForm(item)} className="text-blue-600 hover:underline text-sm">Edit</button>
                          <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:underline text-sm">Hapus</button>
                        </div>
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
