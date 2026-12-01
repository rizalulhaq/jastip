'use client';

import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';

export default function FloatingCart() {
  const { totalItems } = useCart();

  if (totalItems === 0) return null;

  return (
    <Link
      href="/cart"
      className="fixed top-20 right-4 z-40 inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary py-2 pr-4 pl-3 text-white shadow-lg shadow-secondary/25 transition-all active:scale-95 hover:bg-primary md:hidden dark:bg-white dark:text-secondary dark:hover:bg-primary dark:hover:text-white"
    >
      <span className="relative">
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
        </svg>
        <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs font-bold text-secondary">
          {totalItems}
        </span>
      </span>
      <span className="eyebrow">Keranjang</span>
    </Link>
  );
}
