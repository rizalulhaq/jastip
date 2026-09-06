'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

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
  const router = useRouter();

  function handleLogout() {
    localStorage.removeItem('admin-auth');
    router.push('/admin/login');
  }

  return (
    <aside className="w-64 bg-secondary text-white min-h-screen flex flex-col">
      <div className="p-4">
        <h2 className="text-xl font-bold text-accent">JASPREK</h2>
        <p className="text-sm text-gray-400">Admin Panel</p>
      </div>

      <nav className="mt-4 flex-1">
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

      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-red-400 hover:bg-red-500/20 rounded-lg transition"
        >
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
