'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { useTheme } from '@/contexts/ThemeContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { totalItems } = useCart();
  const { theme, toggleTheme } = useTheme();

  // UI murni: tandai navbar saat halaman mulai di-scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className="site-nav sticky top-0 z-50 border-b border-secondary/10 bg-white/95 backdrop-blur dark:border-white/10 dark:bg-gray-950/95"
      data-scrolled={scrolled}
    >
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex min-h-11 items-center gap-2">
            <span aria-hidden="true" className="inline-block h-3 w-3 bg-primary" />
            <span className="title-lg text-lg tracking-tight text-secondary dark:text-white">
              Jasprek
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1 md:flex">
              <Link
                href="/menu"
                className="eyebrow nav-link inline-flex min-h-11 items-center px-3 leading-[2.75rem] text-secondary transition-colors hover:text-primary dark:text-gray-100"
              >
                Menu
              </Link>
              <Link
                href="/lacak"
                className="eyebrow nav-link inline-flex min-h-11 items-center px-3 leading-[2.75rem] text-secondary transition-colors hover:text-primary dark:text-gray-100"
              >
                Lacak
              </Link>
              <Link
                href="/riwayat"
                className="eyebrow nav-link inline-flex min-h-11 items-center gap-1.5 px-3 leading-[2.75rem] text-secondary transition-colors hover:text-primary dark:text-gray-100"
              >
                <svg className="mr-1.5 inline-block align-middle h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Riwayat
              </Link>
              <Link
                href="/about"
                className="eyebrow nav-link inline-flex min-h-11 items-center px-3 leading-[2.75rem] text-secondary transition-colors hover:text-primary dark:text-gray-100"
              >
                Tentang
              </Link>
              <Link
                href="/cart"
                className="relative ml-1 nav-link inline-flex min-h-11 min-w-11 items-center justify-center text-center leading-[2.75rem] text-secondary transition-colors hover:text-primary dark:text-gray-100"
              >
                <svg className="inline-block align-middle h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {totalItems > 0 && (
                  <span className="absolute -top-1 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>

            {/* Toggle tema: bulan saat mode terang, matahari saat mode gelap */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
              className="flex min-h-11 min-w-11 items-center justify-center p-2 text-secondary transition-colors hover:bg-gray-100 hover:text-primary dark:text-gray-100 dark:hover:bg-gray-800"
            >
              {theme === 'dark' ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* Keranjang: terlihat di mobile (di desktop sudah ada di nav utama) */}
            <Link
              href="/cart"
              aria-label="Keranjang"
              className="relative flex min-h-11 min-w-11 items-center justify-center p-2 text-secondary transition-colors hover:text-primary md:hidden dark:text-gray-100"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-0.5 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  {totalItems}
                </span>
              )}
            </Link>

            <button
              className="flex min-h-11 min-w-11 items-center justify-center p-2 text-secondary transition-colors hover:bg-gray-100 hover:text-primary md:hidden dark:text-gray-100 dark:hover:bg-gray-800"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Buka menu navigasi"
              aria-expanded={isOpen}
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="mobile-panel border-t border-secondary/10 py-3 md:hidden dark:border-white/10">
            <Link href="/menu" className="eyebrow nav-link flex min-h-11 items-center py-2 text-secondary transition-colors hover:text-primary dark:text-gray-100" onClick={() => setIsOpen(false)}>Menu</Link>
            <Link href="/lacak" className="eyebrow nav-link flex min-h-11 items-center py-2 text-secondary transition-colors hover:text-primary dark:text-gray-100" onClick={() => setIsOpen(false)}>Lacak</Link>
            <Link href="/riwayat" className="eyebrow nav-link flex min-h-11 items-center py-2 text-secondary transition-colors hover:text-primary dark:text-gray-100" onClick={() => setIsOpen(false)}>Riwayat Pesanan</Link>
            <Link href="/about" className="eyebrow nav-link flex min-h-11 items-center py-2 text-secondary transition-colors hover:text-primary dark:text-gray-100" onClick={() => setIsOpen(false)}>Tentang</Link>
            <Link href="/cart" className="eyebrow nav-link flex min-h-11 items-center py-2 text-secondary transition-colors hover:text-primary dark:text-gray-100" onClick={() => setIsOpen(false)}>Keranjang {totalItems > 0 && `(${totalItems})`}</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
