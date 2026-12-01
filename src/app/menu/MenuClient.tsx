'use client';

import { useState, useEffect } from 'react';
import MenuCard from '@/components/menu/MenuCard';
import MenuFilter from '@/components/menu/MenuFilter';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
import StarRating from '@/components/ui/StarRating';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/contexts/CartContext';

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

interface RatingSummary {
  success: boolean;
  average: number;
  total: number;
}

export default function MenuClient() {
  const [selectedWarung, setSelectedWarung] = useState('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [rating, setRating] = useState<{ average: number; total: number } | null>(null);
  const { showToast } = useToast();
  const { addToCart } = useCart();

  // Ambil rating rata-rata untuk badge di atas grid
  useEffect(() => {
    fetch('/api/rating')
      .then((res) => res.json())
      .then((data: RatingSummary) => {
        if (data.success && data.total > 0) {
          setRating({ average: data.average, total: data.total });
        }
      })
      .catch((error) => {
        console.error('Gagal memuat rating:', error);
      });
  }, []);

  useEffect(() => {
    fetch('/api/admin/products')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setProducts(data.products.filter((p: Product) => p.tersedia));
        }
      })
      .catch((error) => {
        console.error('Failed to fetch products:', error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Debounce search 300ms supaya tidak filter terlalu sering
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(searchInput);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredMenu = products.filter((item) => {
    const matchesWarung = selectedWarung === 'all' || item.warung === selectedWarung;
    if (!matchesWarung) return false;
    if (!normalizedQuery) return true;
    return (
      item.nama.toLowerCase().includes(normalizedQuery) ||
      item.deskripsi.toLowerCase().includes(normalizedQuery)
    );
  });

  const handleAddToCart = (item: { menuId: string; nama: string; harga: number; qty: number; levelPedas: number; catatan?: string; warung: string }) => {
    addToCart(item);
    showToast('Ditambahkan ke keranjang!');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24">
      <Reveal as="header" className="mb-10">
        <p className="eyebrow text-primary mb-3 flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
          Menu Andalan
        </p>
        <h1 className="display-xl text-5xl sm:text-7xl text-secondary dark:text-white">Menu Geprek</h1>
      </Reveal>

      <Reveal delay={1}>
        <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative w-full md:max-w-md">
          <svg
            className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M21 21l-4.35-4.35m1.35-5.65a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari menu geprek..."
            aria-label="Cari menu geprek"
            className="w-full pl-7 pr-11 py-3 min-h-11 bg-transparent border-b border-gray-300 dark:border-gray-700 rounded-none outline-none transition focus:border-primary dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Hapus pencarian"
              className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-gray-400 hover:text-primary transition dark:text-gray-500 dark:hover:text-primary"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Badge rating rata-rata */}
        {rating && (
          <span
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-11 border border-accent/40 bg-accent/10 text-sm text-gray-700 dark:text-gray-200"
            aria-label={`Rating rata-rata ${rating.average.toFixed(1)} dari ${rating.total} review`}
          >
            <StarRating rating={rating.average} size="w-4 h-4" />
            <span className="font-bold">{rating.average.toFixed(1)}</span>
            <span className="text-gray-500 dark:text-gray-400">({rating.total})</span>
          </span>
        )}
        </div>
      </Reveal>

      <Reveal delay={2}>
        <MenuFilter selectedWarung={selectedWarung} onWarungChange={setSelectedWarung} />
      </Reveal>

      {!loading && products.length > 0 && (
        <p className="eyebrow text-gray-500 dark:text-gray-400 mb-8" role="status" aria-live="polite">
          Menampilkan {filteredMenu.length} menu
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10" aria-hidden>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex flex-col bg-white dark:bg-gray-900 rounded-sm overflow-hidden">
              <Skeleton className="aspect-[4/3] w-full" />
              <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="mt-auto h-11 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 text-gray-600 dark:text-gray-400">
          <p className="display-lg text-2xl sm:text-3xl text-secondary dark:text-white">Belum ada menu tersedia</p>
          <p className="text-sm mt-3">Tambah menu melalui admin panel</p>
        </div>
      ) : filteredMenu.length === 0 ? (
        <Reveal delay={1} className="text-center py-16 text-gray-600 dark:text-gray-400">
          <svg
            className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M21 21l-4.35-4.35m1.35-5.65a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <p className="display-lg text-2xl sm:text-3xl text-secondary dark:text-white">Menu tidak ditemukan</p>
          <p className="text-sm mt-3">Coba kata kunci lain atau ubah filter warung</p>
        </Reveal>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {filteredMenu.map((item, i) => (
            <Reveal key={item.id} delay={([1, 2, 3] as const)[i % 3]} className="h-full">
              <MenuCard
                id={item.id}
                nama={item.nama}
                deskripsi={item.deskripsi}
                harga={item.harga}
                kategori={item.kategori}
                warung={item.warung}
                foto={item.foto || undefined}
                onAddToCart={handleAddToCart}
              />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
