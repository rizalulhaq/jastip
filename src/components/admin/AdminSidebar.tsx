'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const menuItems = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/orders', label: 'Pesanan', icon: '📋' },
  { href: '/admin/products', label: 'Kelola Menu', icon: '🍽️' },
  { href: '/admin/ongkir', label: 'Kelola Ongkir', icon: '🚗' },
  { href: '/admin/warung', label: 'Warung', icon: '🏪' },
  { href: '/admin/reports', label: 'Laporan', icon: '📈' },
  { href: '/admin/settings', label: 'Pengaturan', icon: '⚙️' },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-secondary text-white min-h-screen">
      <div className="p-4">
        <h2 className="text-xl font-bold text-accent">JASPREK</h2>
        <p className="text-sm text-gray-400">Admin Panel</p>
      </div>

      <nav className="mt-4">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-4 py-3 transition ${
              pathname === item.href
                ? 'bg-primary text-white'
                : 'text-gray-300 hover:bg-white/10'
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
