'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import SectionHead from '@/components/ui/SectionHead';

interface PopularItem {
  menu_id: string;
  nama: string;
  harga: number;
  warung: string;
  total_sold: number;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

export default function PopularSection() {
  const [items, setItems] = useState<PopularItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/popular')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setItems(data.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || items.length === 0) return null;

  return (
    <section className="py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4">
        <SectionHead
          label="Paling Laris"
          title="Menu Favorit"
          action={{ href: '/menu', text: 'Lihat semua' }}
        />

        <ul className="hairline mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <li
              key={item.menu_id}
              className="card-lift group flex items-center gap-4 border-b border-secondary/10 px-3 py-5 transition-colors hover:bg-gray-100 dark:border-white/10 dark:hover:bg-white/5 sm:gap-6"
            >
              <span className="display-lg w-10 shrink-0 text-2xl text-secondary/25 transition-colors group-hover:text-primary dark:text-white/25 sm:text-3xl">
                #{idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="title-lg truncate text-sm sm:text-base">{item.nama}</p>
                <p className="mt-0.5 truncate text-xs text-gray-500 capitalize dark:text-gray-400 sm:text-sm">{item.warung?.replace(/-/g, ' ')}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-primary sm:text-base">{formatCurrency(item.harga)}</p>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{item.total_sold} terjual</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
