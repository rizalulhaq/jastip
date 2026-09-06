'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency } from '@/lib/pricing';

interface Product {
  id: string;
  nama: string;
  deskripsi: string;
  harga: number;
  kategori: string;
  warung: string;
  foto: string | null;
  tersedia: boolean;
}

const KATEGORI = ['original', 'keju', 'sambal-matah', 'sambal-bawang', 'sambal-terasi', 'paket'];
const WARUNG = ['geprek-bu-choy', 'geprek-bu-rara'];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { showToast } = useToast();
  const [form, setForm] = useState({
    nama: '',
    deskripsi: '',
    harga: 0,
    kategori: 'original',
    warung: 'geprek-bu-choy',
    foto: '',
    tersedia: true,
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      if (data.success) setProducts(data.products);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  }

  function openForm(product?: Product) {
    if (product) {
      setEditingId(product.id);
      setForm({
        nama: product.nama,
        deskripsi: product.deskripsi || '',
        harga: product.harga,
        kategori: product.kategori,
        warung: product.warung,
        foto: product.foto || '',
        tersedia: product.tersedia,
      });
    } else {
      setEditingId(null);
      setForm({ nama: '', deskripsi: '', harga: 0, kategori: 'original', warung: 'geprek-bu-choy', foto: '', tersedia: true });
    }
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const url = editingId ? `/api/admin/products/${editingId}` : '/api/admin/products';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (data.success) {
        setShowForm(false);
        showToast('Produk berhasil disimpan');
        fetchProducts();
      }
    } catch (error) {
      showToast('Gagal menyimpan produk', 'error');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Yakin hapus produk ini?')) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Produk berhasil dihapus');
        fetchProducts();
      }
    } catch (error) {
      showToast('Gagal menghapus produk', 'error');
    }
  }

  return (
    <AdminGuard>
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Kelola Menu</h1>
            <button
              onClick={() => openForm()}
              className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-dark transition"
            >
              + Tambah Menu
            </button>
          </div>

          {/* Modal Form */}
          {showForm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Menu' : 'Tambah Menu'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nama</label>
                    <input
                      type="text"
                      required
                      value={form.nama}
                      onChange={(e) => setForm({ ...form, nama: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Deskripsi</label>
                    <input
                      type="text"
                      value={form.deskripsi}
                      onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Harga (Rp)</label>
                    <input
                      type="number"
                      required
                      value={form.harga}
                      onChange={(e) => setForm({ ...form, harga: Number(e.target.value) })}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Kategori</label>
                    <select
                      value={form.kategori}
                      onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                    >
                      {KATEGORI.map((k) => (
                        <option key={k} value={k}>{k}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Warung</label>
                    <select
                      value={form.warung}
                      onChange={(e) => setForm({ ...form, warung: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                    >
                      {WARUNG.map((w) => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Foto URL (opsional)</label>
                    <input
                      type="text"
                      value={form.foto}
                      onChange={(e) => setForm({ ...form, foto: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                      placeholder="https://..."
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.tersedia}
                      onChange={(e) => setForm({ ...form, tersedia: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <label className="text-sm font-medium">Tersedia</label>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="flex-1 bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary-dark"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="flex-1 bg-gray-200 py-2 rounded-lg font-medium hover:bg-gray-300"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Tabel Products */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nama</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Kategori</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Warung</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Harga</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">Memuat data...</td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">Belum ada menu</td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{product.nama}</td>
                      <td className="px-4 py-3">
                        <span className="bg-primary/10 text-primary px-2 py-1 rounded text-xs">{product.kategori}</span>
                      </td>
                      <td className="px-4 py-3 text-sm">{product.warung}</td>
                      <td className="px-4 py-3">{formatCurrency(product.harga)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${product.tersedia ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {product.tersedia ? 'Tersedia' : 'Habis'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => openForm(product)} className="text-blue-600 hover:underline text-sm">Edit</button>
                          <button onClick={() => handleDelete(product.id)} className="text-red-600 hover:underline text-sm">Hapus</button>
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
