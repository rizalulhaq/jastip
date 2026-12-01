import { ReactNode } from 'react';

interface MarqueeProps {
  /** Teks yang diulang, mis. ['MENU ANDALAN', 'PENGIRIMAN CEPAT', 'UPN VETERAN JAWA TIMUR'] */
  items: string[];
  /** Sisi pemisah antar item */
  separator?: string;
  /** Teks atau elemen yang dirender di kiri-kanan item (opsional) */
  className?: string;
  inverted?: boolean;
}

/**
 * Band teks berjalan ala Lexington — kapital, tebal, pemisah titik (•).
 * Animasi ada di globals.css (`.marquee` / `.marquee-track`).
 */
export default function Marquee({ items, separator = '•', className = '', inverted = false }: MarqueeProps) {
  const content = (
    <span className="inline-flex shrink-0 items-center" aria-hidden={undefined}>
      {items.map((item, i) => (
        <span key={i} className="inline-flex items-center">
          <span className="px-4 sm:px-6">{item}</span>
          <span className="opacity-50">{separator}</span>
        </span>
      ))}
    </span>
  );

  return (
    <div
      className={`marquee py-3 sm:py-4 ${
        inverted ? 'bg-secondary text-white dark:bg-white dark:text-secondary' : 'bg-accent text-secondary'
      } ${className}`}
    >
      <div className="marquee-track text-xs sm:text-sm font-bold uppercase tracking-[0.18em]">
        {content}
        {content}
      </div>
    </div>
  );
}
