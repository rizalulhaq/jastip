'use client';

import { useState, useEffect } from 'react';
import MenuCard from '@/components/menu/MenuCard';
import MenuFilter from '@/components/menu/MenuFilter';
import { useToast } from '@/components/ui/Toast';
import { CartItem } from '@/types';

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

export default function MenuPage() {
  const [selectedWarung, setSelectedWarung] = useState('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem('jasprek-cart');
    if (saved) setCart(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (cart.length > 0) {
      localStorage.setItem('jasprek-cart', JSON.stringify(cart));
    }
  }, [cart]);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      if (data.success) {
        setProducts(data.products.filter((p: Product) => p.tersedia));
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredMenu = products.filter(
    (item) => selectedWarung === 'all' || item.warung === selectedWarung
  );

  const handleAddToCart = (item: CartItem) => {
    const current = JSON.parse(localStorage.getItem('jasprek-cart') || '[]');
    const existing = current.find((c: CartItem) => c.menuId === item.menuId && c.levelPedas === item.levelPedas);
    let newCart;
    if (existing) {
      newCart = current.map((c: CartItem) =>
        c.menuId === item.menuId && c.levelPedas === item.levelPedas
          ? { ...c, qty: c.qty + item.qty }
          : c
      );
    } else {
      newCart = [...current, item];
    }
    localStorage.setItem('jasprek-cart', JSON.stringify(newCart));
    setCart(newCart);
    showToast('Ditambahkan ke keranjang!');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Menu Geprek</h1>

      <MenuFilter selectedWarung={selectedWarung} onWarungChange={setSelectedWarung} />

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-200 rounded w-full mb-2" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredMenu.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">Belum ada menu tersedia</p>
          <p className="text-sm mt-2">Tambah menu melalui admin panel</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMenu.map((item) => (
            <MenuCard
              key={item.id}
              id={item.id}
              nama={item.nama}
              deskripsi={item.deskripsi}
              harga={item.harga}
              kategori={item.kategori}
              warung={item.warung}
              foto={item.foto || undefined}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}
