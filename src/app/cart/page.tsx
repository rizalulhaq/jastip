'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import CartItemComponent from '@/components/cart/CartItem';
import Reveal from '@/components/ui/Reveal';
import Skeleton from '@/components/ui/Skeleton';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency, calculateJasprekFee } from '@/lib/pricing';

export default function CartPage() {
  const { cart, updateQty, removeItem } = useCart();
  // Placeholder visual saja: tunggu pembacaan cart dari localStorage supaya tidak ada kedip "Keranjang Kosong"
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const totalGeprek = cart.reduce((sum, item) => sum + item.qty, 0);
  const jasa = calculateJasprekFee(totalGeprek);
  const total = subtotal + jasa;

  if (!hydrated) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24" aria-hidden>
        <div className="mb-10 space-y-4">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-12 w-52 sm:h-16 sm:w-72" />
        </div>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12">
          <div className="lg:col-span-2">
            {[1, 2].map((i) => (
              <div key={i} className="hairline py-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-3">
                    <Skeleton className="h-6 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                  <Skeleton className="h-5 w-5" />
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <Skeleton className="h-11 w-32" />
                  <Skeleton className="h-6 w-24" />
                </div>
              </div>
            ))}
          </div>
          <aside>
            <div className="border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
              <Skeleton className="mb-6 h-4 w-28" />
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
              <Skeleton className="mt-6 h-10 w-full" />
              <Skeleton className="mt-6 h-11 w-full" />
            </div>
          </aside>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <Reveal className="max-w-6xl mx-auto px-4 py-16 text-center sm:py-24">
        <p className="eyebrow mb-4 flex items-center justify-center gap-2 text-primary">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
          Keranjang
        </p>
        <h1 className="display-lg text-4xl text-secondary sm:text-6xl dark:text-white">
          Keranjang Kosong
        </h1>
        <p className="mt-4 text-gray-600 dark:text-gray-400">Belum ada menu yang dipilih</p>
        <Link href="/menu" className="btn btn-solid btn-arrow mt-8">
          Pilih Menu
        </Link>
      </Reveal>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24">
      <Reveal as="header" className="mb-10">
        <p className="eyebrow mb-3 flex items-center gap-2 text-primary">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
          Keranjang Belanja
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="display-xl text-5xl text-secondary sm:text-7xl dark:text-white">
            Keranjang
          </h1>
          <p className="eyebrow text-gray-500 dark:text-gray-400">
            {totalGeprek} geprek dipilih
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12">
        <div className="lg:col-span-2">
          {cart.map((item, i) => (
            <Reveal key={`${item.menuId}-${item.levelPedas}`} delay={([1, 2, 3] as const)[i % 3]}>
              <CartItemComponent
                item={item}
                onUpdateQty={updateQty}
                onRemove={removeItem}
              />
            </Reveal>
          ))}
        </div>

        <aside className="h-fit lg:sticky lg:top-24">
          <Reveal
            delay={2}
            className="border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
          >
            <p className="eyebrow mb-6 flex items-center gap-2 text-primary">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
              Ringkasan
            </p>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                <span className="shrink-0 font-medium text-secondary dark:text-gray-100">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-600 dark:text-gray-400">
                  Jasa Jasprek ({totalGeprek} geprek)
                </span>
                <span className="shrink-0 font-medium text-secondary dark:text-gray-100">
                  {formatCurrency(jasa)}
                </span>
              </div>
            </div>

            <div className="hairline mt-6 flex items-end justify-between gap-4 pt-6">
              <span className="eyebrow text-gray-500 dark:text-gray-400">Total</span>
              <span className="display-lg text-3xl text-primary sm:text-4xl">
                {formatCurrency(total)}
              </span>
            </div>

            <Link href="/checkout" className="btn btn-primary btn-arrow mt-6 w-full">
              Checkout
            </Link>
            <Link href="/menu" className="btn btn-outline mt-3 w-full">
              Tambah Menu
            </Link>
          </Reveal>
        </aside>
      </div>
    </div>
  );
}
