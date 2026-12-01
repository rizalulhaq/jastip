'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import Reveal from '@/components/ui/Reveal';

export default function Footer() {
  const [adminPhone, setAdminPhone] = useState('628123456789');
  const [storeName, setStoreName] = useState('JASPREK');

  useEffect(() => {
    setAdminPhone(localStorage.getItem('admin-phone') || '628123456789');
    setStoreName(localStorage.getItem('store-name') || 'JASPREK');
  }, []);

  return (
    <footer className="bg-secondary text-white">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-16 sm:pt-20">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <Reveal delay={0} className="max-w-sm">
            <p className="title-lg text-2xl text-accent">{storeName}</p>
            <p className="mt-4 text-sm text-gray-400 sm:text-base">JASPREK: Geprek Cepat & Murah</p>
            <p className="mt-2 max-w-xs break-words text-sm text-gray-400 sm:text-base">
              Jasa titip geprek online untuk mahasiswa UPN Veteran Jawa Timur
            </p>
          </Reveal>

          <Reveal delay={1}>
            <p className="eyebrow mb-4 text-accent">Jelajahi</p>
            <ul className="flex flex-col">
              <li>
                <Link href="/menu" className="inline-flex min-h-11 items-center text-base font-semibold text-white transition-colors hover:text-accent">
                  Pesan Geprek
                </Link>
              </li>
              <li>
                <Link href="/lacak" className="inline-flex min-h-11 items-center text-base font-semibold text-white transition-colors hover:text-accent">
                  Lacak Pesanan
                </Link>
              </li>
              <li>
                <Link href="/about" className="inline-flex min-h-11 items-center text-base font-semibold text-white transition-colors hover:text-accent">
                  Tentang Kami
                </Link>
              </li>
            </ul>
          </Reveal>

          <Reveal delay={2}>
            <p className="eyebrow mb-4 text-accent">Hubungi Kami</p>
            <ul className="flex flex-col">
              <li>
                <a
                  href={`https://wa.me/${adminPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center break-all text-base font-semibold text-white transition-colors hover:text-accent"
                >
                  WhatsApp: {adminPhone}
                </a>
              </li>
              <li className="flex min-h-11 items-center text-base font-semibold text-white">
                UPN Veteran Jawa Timur
              </li>
            </ul>
          </Reveal>
        </div>
      </div>

      {/* Wordmark raksasa selebar layar */}
      <Reveal delay={3}>
        <div className="overflow-hidden px-4 sm:px-6">
          <div className="border-t border-white/15 pt-8 sm:pt-10">
            <p className="display-xl break-words text-[clamp(3rem,20vw,16rem)] text-white">
              {storeName}
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-2 border-t border-white/15 py-6 text-xs text-gray-500 dark:text-gray-400 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
            <p>&copy; 2026 {storeName}. Hak cipta dilindungi.</p>
            <p className="uppercase tracking-[0.18em]">UPN Veteran Jawa Timur</p>
          </div>
        </div>
      </Reveal>
    </footer>
  );
}
