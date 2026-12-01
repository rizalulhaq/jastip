'use client';

import { useState, useEffect } from 'react';
import Reveal from '@/components/ui/Reveal';

export default function ContactPage() {
  const [adminPhone, setAdminPhone] = useState('628123456789');

  useEffect(() => {
    setAdminPhone(localStorage.getItem('admin-phone') || '628123456789');
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24">
      <div className="max-w-3xl">
        {/* Hero */}
        <Reveal>
          <p className="eyebrow flex items-center gap-2 text-primary">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
            Kontak
          </p>
          <h1 className="display-xl mt-6 text-[clamp(2.5rem,10vw,6rem)] text-secondary dark:text-white">
            Hubungi <span className="text-primary">Kami</span>
          </h1>
        </Reveal>

        <Reveal delay={1}>
          <p className="hairline mt-10 max-w-xl pt-8 text-base leading-relaxed text-gray-600 dark:text-gray-300 sm:text-lg">
            Ada pertanyaan, kerja sama, atau pesanan khusus? Hubungi admin kami langsung — kami
            balas selama jam operasional.
          </p>
        </Reveal>

        {/* Blok kontak */}
        <div className="mt-12">
          <Reveal delay={1}>
            <div className="hairline pt-6">
            <p className="eyebrow text-primary">WhatsApp Admin</p>
            <a
              href={`https://wa.me/${adminPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="display-lg mt-4 block break-all text-2xl text-secondary transition-colors hover:text-primary dark:text-white sm:text-3xl"
            >
              {adminPhone}
            </a>
            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
              Klik nomor untuk chat langsung
            </p>
            <a
              href={`https://wa.me/${adminPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-arrow mt-5"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              Chat WhatsApp
            </a>
            </div>
          </Reveal>

          <Reveal delay={2}>
            <div className="hairline mt-8 pt-6">
              <p className="eyebrow text-primary">Lokasi</p>
              <p className="title-lg mt-4 text-lg text-secondary dark:text-white sm:text-xl">
                UPN Veteran Jawa Timur
              </p>
              <p className="mt-2 text-base text-gray-600 dark:text-gray-300">
                Jl. Raya Rungkut Madya, Gn. Anyar, Surabaya
              </p>
            </div>
          </Reveal>

          <Reveal delay={3}>
            <div className="hairline mt-8 pt-6">
              <p className="eyebrow text-primary">Jam Operasional</p>
              <p className="title-lg mt-4 text-lg text-secondary dark:text-white sm:text-xl">
                Senin - Minggu
              </p>
              <p className="mt-2 text-base text-gray-600 dark:text-gray-300">10:00 - 21:00 WIB</p>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
