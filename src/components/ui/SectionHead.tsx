import Link from 'next/link';
import { ReactNode } from 'react';

interface SectionHeadProps {
  /** Label kecil di atas, mis. "PILIHAN MINGGU INI" */
  label: string;
  /** Judul besar kapital, boleh 2 baris via `lines` */
  title: ReactNode;
  /** Tautan kanan, mis. { href: '/menu', text: 'Lihat semua' } */
  action?: { href: string; text: string };
  /** Ukuran judul: 'lg' (default) atau 'xl' untuk hero-ish */
  size?: 'lg' | 'xl';
  align?: 'left' | 'center';
  className?: string;
}

/**
 * Header seksi editorial: label eyebrow + judul display + aksi.
 * Konsisten dipakai di seluruh halaman (homepage, menu, admin, dst).
 */
export default function SectionHead({
  label,
  title,
  action,
  size = 'lg',
  align = 'left',
  className = '',
}: SectionHeadProps) {
  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className={align === 'center' ? 'text-center' : ''}>
        <p className="eyebrow text-primary mb-3 flex items-center gap-2 justify-center sm:justify-start">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
          {label}
        </p>
        <h2 className={`${size === 'xl' ? 'display-xl' : 'display-lg'} text-3xl sm:text-5xl`}>
          {title}
        </h2>
      </div>

      {action && (
        <Link
          href={action.href}
          className="eyebrow group inline-flex items-center gap-2 self-start sm:self-end sm:mb-1 hover:text-primary transition-colors"
        >
          {action.text}
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      )}
    </div>
  );
}
