'use client';

import { useState, useEffect, useRef } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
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

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [warungs, setWarungs] = useState<{ id: string; nama: string; slug: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { showToast } = useToast();
  const [form, setForm] = useState({
    nama: '',
    deskripsi: '',
    harga: 0,
    kategori: 'original',
    warung: '',
    foto: '',
    tersedia: true,
  });

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProducts();
    fetchWarungs();
  }, []);

  async function fetchWarungs() {
    try {
      const res = await fetch('/api/warung');
      const data = await res.json();
      if (data.success && data.warung.length > 0) {
        setWarungs(data.warung);
        setForm((prev) => ({ ...prev, warung: data.warung[0].slug }));
      }
    } catch (error) {}
  }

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
      setPreviewUrl(product.foto || null);
    } else {
      setEditingId(null);
      setForm({ nama: '', deskripsi: '', harga: 0, kategori: 'original', warung: warungs[0]?.slug || '', foto: '', tersedia: true });
      setPreviewUrl(null);
    }
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setPreviewUrl(null);
    setEditingId(null);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validasi di client juga
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      showToast('Format file tidak didukung. Gunakan .jpg, .jpeg, .png, atau .webp', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran file terlalu besar. Maksimal 2MB', 'error');
      return;
    }

    // Preview lokal
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreviewUrl(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  }

  async function handleUpload(): Promise<string | null> {
    const file = fileInputRef.current?.files?.[0];
    if (!file) return form.foto || null;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        showToast('Foto berhasil diupload');
        return data.url;
      } else {
        showToast(data.error || 'Gagal mengupload foto', 'error');
        return null;
      }
    } catch (error) {
      showToast('Gagal mengupload foto', 'error');
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Upload file jika ada file baru yang dipilih
    let fotoUrl = form.foto;
    const hasNewFile = fileInputRef.current?.files?.[0];
    if (hasNewFile) {
      const uploadedUrl = await handleUpload();
      if (uploadedUrl === null && hasNewFile) {
        // Upload gagal, hentikan submit
        return;
      }
      fotoUrl = uploadedUrl || form.foto;
    }

    try {
      const url = editingId ? `/api/admin/products/${editingId}` : '/api/admin/products';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, foto: fotoUrl }),
      });

      const data = await res.json();
      if (data.success) {
        closeForm();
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
      <div className="flex flex-col md:flex-row min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-w-0">
          <Reveal className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <p className="eyebrow text-primary mb-3">Manajemen Produk</p>
              <h1 className="display-lg text-3xl sm:text-4xl text-secondary dark:text-white">Kelola Menu</h1>
            </div>
            <button
              onClick={() => openForm()}
              className="btn btn-primary btn-arrow min-h-11 inline-flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Tambah Menu
            </button>
          </Reveal>
          <div className="hairline mb-6" />

          {/* Modal Form */}
          {showForm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="page-enter bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                <div className="hairline pt-4 mb-5">
                  <h2 className="title-lg text-lg text-secondary dark:text-white">
                    {editingId ? 'Edit Menu' : 'Tambah Menu'}
                  </h2>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Nama</label>
                    <input
                      type="text"
                      required
                      value={form.nama}
                      onChange={(e) => setForm({ ...form, nama: e.target.value })}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Deskripsi</label>
                    <input
                      type="text"
                      value={form.deskripsi}
                      onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Harga (Rp)</label>
                    <input
                      type="number"
                      required
                      value={form.harga}
                      onChange={(e) => setForm({ ...form, harga: Number(e.target.value) })}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Kategori</label>
                    <select
                      value={form.kategori}
                      onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent dark:bg-gray-900 border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                    >
                      {KATEGORI.map((k) => (
                        <option key={k} value={k}>{k}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Warung</label>
                    <select
                      value={form.warung}
                      onChange={(e) => setForm({ ...form, warung: e.target.value })}
                      className="w-full min-h-11 px-0 py-2.5 bg-transparent dark:bg-gray-900 border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
                    >
                      {warungs.map((w) => (
                        <option key={w.slug} value={w.slug}>{w.nama}</option>
                      ))}
                    </select>
                  </div>

                  {/* Upload Foto */}
                  <div>
                    <label className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">Foto Produk</label>
                    <div className="flex items-center gap-3">
                      <label
                        className={`flex-1 flex items-center justify-center gap-2 px-4 min-h-11 border-2 border-dashed rounded cursor-pointer transition
                          ${uploading ? 'border-black/15 bg-black/5 cursor-not-allowed dark:border-white/10 dark:bg-white/5' : 'border-black/20 hover:border-primary hover:bg-primary/5 dark:border-white/20'}`}
                      >
                        <svg className="w-5 h-5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {uploading ? 'Mengupload...' : 'Pilih Foto'}
                        </span>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          className="hidden"
                          onChange={handleFileChange}
                          disabled={uploading}
                        />
                      </label>
                    </div>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Format: JPG, PNG, Webp. Maks 2MB</p>

                    {/* Preview */}
                    {previewUrl && (
                      <div className="mt-3 relative">
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="w-full h-40 object-cover rounded border border-black/10 dark:border-white/10"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewUrl(null);
                            setForm({ ...form, foto: '' });
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          aria-label="Hapus foto"
                          className="absolute top-2 right-2 bg-status-dibatalkan text-white w-8 h-8 rounded-full flex items-center justify-center hover:opacity-90 transition"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>

                  <label className="flex items-center gap-2 min-h-11 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.tersedia}
                      onChange={(e) => setForm({ ...form, tersedia: e.target.checked })}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-sm font-medium text-secondary dark:text-white">Tersedia</span>
                  </label>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={uploading}
                      className="btn btn-primary flex-1 min-h-11 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {uploading ? 'Mengupload...' : 'Simpan'}
                    </button>
                    <button
                      type="button"
                      onClick={closeForm}
                      className="btn btn-outline flex-1 min-h-11"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Tabel Products */}
          <div className="bg-white dark:bg-gray-900 border border-black/10 dark:border-white/10 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="border-b border-black/10 dark:border-white/10">
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Foto</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Nama</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Kategori</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Warung</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Harga</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Status</th>
                    <th className="eyebrow px-4 py-3.5 text-left text-gray-500 dark:text-gray-400">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {loading ? (
                    [...Array(6)].map((_, i) => (
                      <tr key={`skeleton-${i}`}>
                        <td className="px-4 py-3"><Skeleton className="w-12 h-12 rounded" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-36" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-9 w-32" /></td>
                      </tr>
                    ))
                  ) : products.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">Belum ada menu</td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition">
                        <td className="px-4 py-3">
                          {product.foto ? (
                            <img
                              src={product.foto}
                              alt={product.nama}
                              className="w-12 h-12 rounded object-cover border border-black/10 dark:border-white/10"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded bg-black/5 dark:bg-white/10 flex items-center justify-center border border-black/10 dark:border-white/10">
                              <svg className="w-6 h-6 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-secondary dark:text-white">{product.nama}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-[0.12em] bg-primary/10 text-primary">{product.kategori}</span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{product.warung}</td>
                        <td className="px-4 py-3 font-medium text-secondary dark:text-white">{formatCurrency(product.harga)}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-[0.12em] ${product.tersedia ? 'bg-status-selesai/10 text-status-selesai' : 'bg-status-dibatalkan/10 text-status-dibatalkan'}`}>
                            {product.tersedia ? 'Tersedia' : 'Habis'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => openForm(product)} className="btn btn-outline min-h-11 px-3 text-[0.6rem]">Edit</button>
                            <button onClick={() => handleDelete(product.id)} className="btn btn-outline min-h-11 px-3 text-[0.6rem] text-status-dibatalkan border-status-dibatalkan/40 hover:border-status-dibatalkan">Hapus</button>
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
