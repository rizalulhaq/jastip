'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useCart } from '@/contexts/CartContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { totalItems } = useCart();

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-primary">JASPREK</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/menu" className="text-secondary hover:text-primary transition">
              Menu
            </Link>
            <Link href="/lacak" className="text-secondary hover:text-primary transition">
              Lacak
            </Link>
            <Link href="/about" className="text-secondary hover:text-primary transition">
              Tentang
            </Link>
            <Link href="/cart" className="relative">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setIsOpen(!isOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {isOpen && (
          <div className="md:hidden py-4 border-t">
            <Link href="/menu" className="block py-2" onClick={() => setIsOpen(false)}>Menu</Link>
            <Link href="/lacak" className="block py-2" onClick={() => setIsOpen(false)}>Lacak</Link>
            <Link href="/about" className="block py-2" onClick={() => setIsOpen(false)}>Tentang</Link>
            <Link href="/cart" className="block py-2" onClick={() => setIsOpen(false)}>Keranjang {totalItems > 0 && `(${totalItems})`}</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
