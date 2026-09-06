'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CartItem from '@/components/cart/CartItem';
import { CartItem as CartItemType } from '@/types';
import { formatCurrency, calculateJasprekFee } from '@/lib/pricing';

export default function CartPage() {
  const [cart, setCart] = useState<CartItemType[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('jasprek-cart');
    if (saved) setCart(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('jasprek-cart', JSON.stringify(cart));
  }, [cart]);

  const subtotal = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const totalGeprek = cart.reduce((sum, item) => sum + item.qty, 0);
  const jasa = calculateJasprekFee(totalGeprek);
  const total = subtotal + jasa;

  const handleUpdateQty = (menuId: string, levelPedas: number, qty: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.menuId === menuId && item.levelPedas === levelPedas
          ? { ...item, qty }
          : item
      )
    );
  };

  const handleRemove = (menuId: string, levelPedas: number) => {
    setCart((prev) =>
      prev.filter((item) => !(item.menuId === menuId && item.levelPedas === levelPedas))
    );
  };

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold mb-4">Keranjang Kosong</h1>
        <p className="text-gray-600 mb-6">Belum ada menu yang dipilih</p>
        <Link
          href="/menu"
          className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition"
        >
          Pilih Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Keranjang</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <CartItem
              key={`${item.menuId}-${item.levelPedas}`}
              item={item}
              onUpdateQty={handleUpdateQty}
              onRemove={handleRemove}
            />
          ))}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-fit">
          <h2 className="font-bold text-xl mb-4">Ringkasan</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Jasa Jasprek ({totalGeprek} geprek)</span>
              <span>{formatCurrency(jasa)}</span>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(total)}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="block w-full mt-6 bg-primary text-white py-3 rounded-lg font-semibold text-center hover:bg-primary-dark transition"
          >
            Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
