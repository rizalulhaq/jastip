'use client';

import { useState } from 'react';
import MenuCard from '@/components/menu/MenuCard';
import MenuFilter from '@/components/menu/MenuFilter';
import { CartItem } from '@/types';

const MOCK_MENU = [
  { id: '1', nama: 'Geprek Original', deskripsi: 'Ayam geprek dengan sambal bawang', harga: 15000, kategori: 'original', warung: 'geprek-bu-choy', tersedia: true },
  { id: '2', nama: 'Geprek Keju', deskripsi: 'Ayam geprek dengan keju mozarella', harga: 18000, kategori: 'keju', warung: 'geprek-bu-choy', tersedia: true },
  { id: '3', nama: 'Geprek Sambal Matah', deskripsi: 'Ayam geprek dengan sambal matah segar', harga: 16000, kategori: 'sambal-matah', warung: 'geprek-bu-rara', tersedia: true },
  { id: '4', nama: 'Paket Hemat Geprek', deskripsi: 'Geprek + Nasi + Lalapan', harga: 20000, kategori: 'paket', warung: 'geprek-bu-rara', tersedia: true },
];

export default function MenuPage() {
  const [selectedWarung, setSelectedWarung] = useState('all');
  const [cart, setCart] = useState<CartItem[]>([]);

  const filteredMenu = MOCK_MENU.filter(
    (item) => selectedWarung === 'all' || item.warung === selectedWarung
  );

  const handleAddToCart = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuId === item.menuId && c.levelPedas === item.levelPedas);
      if (existing) {
        return prev.map((c) =>
          c.menuId === item.menuId && c.levelPedas === item.levelPedas
            ? { ...c, qty: c.qty + item.qty }
            : c
        );
      }
      return [...prev, item];
    });

    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('jasprek-cart');
      const cartData = saved ? JSON.parse(saved) : [];
      const existing = cartData.find((c: CartItem) => c.menuId === item.menuId && c.levelPedas === item.levelPedas);
      let newCart;
      if (existing) {
        newCart = cartData.map((c: CartItem) =>
          c.menuId === item.menuId && c.levelPedas === item.levelPedas
            ? { ...c, qty: c.qty + item.qty }
            : c
        );
      } else {
        newCart = [...cartData, item];
      }
      localStorage.setItem('jasprek-cart', JSON.stringify(newCart));
    }

    alert('Berhasil ditambahkan ke keranjang!');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Menu Geprek</h1>

      <MenuFilter selectedWarung={selectedWarung} onWarungChange={setSelectedWarung} />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMenu.map((item) => (
          <MenuCard
            key={item.id}
            {...item}
            onAddToCart={handleAddToCart}
          />
        ))}
      </div>
    </div>
  );
}
