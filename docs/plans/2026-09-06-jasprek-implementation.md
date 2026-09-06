# JASPREK Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build JASPREK - a jasa titip geprek online website for UPN Veteran Jawa Timur students with Pakasir QRIS payment integration.

**Architecture:** Next.js 14 App Router with TypeScript, Tailwind CSS for styling, Supabase for database, Sanity CMS for menu management, and Pakasir SDK for QRIS payments. The app has public pages (menu, cart, checkout, payment, tracking) and admin pages (orders, menu management, reports).

**Tech Stack:** Next.js 14+, TypeScript, Tailwind CSS, Supabase, Sanity, Pakasir SDK, QRCode library

---

## Task 1: Project Initialization

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.js`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `.env.local`
- Create: `.gitignore`

**Step 1: Initialize Next.js project**

```bash
npx create-next-app@latest jasprek --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd jasprek
```

**Step 2: Install dependencies**

```bash
npm install @supabase/supabase-js pakasir-sdk qrcode axios date-fns
npm install -D @types/qrcode
```

**Step 3: Create .env.local**

```bash
cat > .env.local << 'EOF'
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_service_role_key

# Pakasir
PAKASIR_SLUG=jasprek
PAKASIR_API_KEY=your_pakasir_api_key

# Base URL
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# WhatsApp (optional)
WHATSAPP_API_KEY=your_wa_api_key
WHATSAPP_ADMIN_NUMBER=628123456789
EOF
```

**Step 4: Create .gitignore**

```bash
cat > .gitignore << 'EOF'
node_modules/
.env.local
.env
.next/
out/
*.tsbuildinfo
EOF
```

**Step 5: Verify setup**

```bash
npm run dev
# Should start on http://localhost:3000
```

**Step 6: Commit**

```bash
git init && git add . && git commit -m "feat: initialize jasprek project with next.js, tailwind, typescript"
```

---

## Task 2: Tailwind Configuration & Brand Colors

**Files:**
- Modify: `tailwind.config.ts`
- Create: `src/app/globals.css`

**Step 1: Update tailwind.config.ts with brand colors**

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#E63946",
          dark: "#B82C38",
          light: "#FF5A6E",
        },
        secondary: {
          DEFAULT: "#1A1A1A",
          light: "#2D2D2D",
        },
        accent: {
          DEFAULT: "#FFD60A",
          dark: "#E0BC09",
        },
        status: {
          pending: "#6B7280",
          diterima: "#3B82F6",
          dimasak: "#F59E0B",
          diantar: "#8B5CF6",
          selesai: "#06A77D",
          dibatalkan: "#DC2626",
        },
      },
      fontFamily: {
        heading: ["Poppins", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
```

**Step 2: Update globals.css with font imports**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

body {
  font-family: 'Inter', sans-serif;
}

h1, h2, h3, h4, h5, h6 {
  font-family: 'Poppins', sans-serif;
}
```

**Step 3: Commit**

```bash
git add . && git commit -m "feat: add brand colors and typography to tailwind config"
```

---

## Task 3: Database Schema (Supabase)

**Files:**
- Create: `supabase/schema.sql`

**Step 1: Create SQL schema file**

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Tabel orders
create table orders (
  id uuid primary key default uuid_generate_v4(),
  order_id text unique not null,
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  notes text,
  items jsonb not null,
  subtotal int not null,
  jasa_jasprek int not null,
  ongkir int default 0,
  total int not null,
  status text default 'pending',
  payment_status text default 'pending',
  payment_method text default 'qris',
  payment_number text,
  warung text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  paid_at timestamp with time zone
);

-- Indexes
create index idx_orders_order_id on orders(order_id);
create index idx_orders_status on orders(status);
create index idx_orders_payment_status on orders(payment_status);
create index idx_orders_created_at on orders(created_at);

-- RLS policies
alter table orders enable row level policy "Allow public read access" on orders for select using (true);
alter table orders enable row level policy "Allow authenticated insert" on orders for insert with check (true);
alter table orders enable row level policy "Allow authenticated update" on orders for update using (true);
```

**Step 2: Run in Supabase SQL Editor**

Copy the SQL above and run it in your Supabase project's SQL Editor.

**Step 3: Commit**

```bash
git add supabase/ && git commit -m "feat: add supabase database schema for orders"
```

---

## Task 4: Supabase Client Setup

**Files:**
- Create: `src/lib/supabase.ts`
- Create: `src/lib/supabase-admin.ts`

**Step 1: Create public Supabase client**

```typescript
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

**Step 2: Create admin Supabase client**

```typescript
// src/lib/supabase-admin.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!;

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
```

**Step 3: Commit**

```bash
git add src/lib/ && git commit -m "feat: add supabase client setup"
```

---

## Task 5: Pricing Utility

**Files:**
- Create: `src/lib/pricing.ts`

**Step 1: Create pricing utility**

```typescript
// src/lib/pricing.ts

export const JASA_JASPREK: Record<number, number> = {
  1: 1000,
  2: 1500,
  3: 2000,
  4: 2500,
  5: 3000,
};

export const ONGKIR_DEFAULT = 0;
export const ONGKIR_JAUH = 2000;
export const EXPRESS_FEE = 1000;

export function calculateJasprekFee(
  totalGeprek: number,
  distance: number = 0,
  isExpress: boolean = false
): number {
  let fee = JASA_JASPREK[Math.min(totalGeprek, 5)] || 3000;

  if (distance > 5) {
    fee += ONGKIR_JAUH;
  }

  if (isExpress) {
    fee += EXPRESS_FEE;
  }

  return fee;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function generateOrderId(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `JSP-${date}-${random}`;
}
```

**Step 2: Commit**

```bash
git add src/lib/pricing.ts && git commit -m "feat: add pricing utility with tiered jasa fees"
```

---

## Task 6: Type Definitions

**Files:**
- Create: `src/types/index.ts`

**Step 1: Create type definitions**

```typescript
// src/types/index.ts

export interface MenuItem {
  id: string;
  warung: string;
  nama: string;
  deskripsi: string;
  harga: number;
  foto?: string;
  kategori: string;
  tersedia: boolean;
  levelPedas: number;
}

export interface Warung {
  id: string;
  nama: string;
  slug: string;
  alamat: string;
  noHP: string;
  jamBuka: string;
  foto?: string;
  deskripsi: string;
}

export interface CartItem {
  menuId: string;
  nama: string;
  harga: number;
  qty: number;
  levelPedas: number;
  catatan?: string;
  warung: string;
}

export interface Order {
  id: string;
  order_id: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  notes?: string;
  items: CartItem[];
  subtotal: number;
  jasa_jasprek: number;
  ongkir: number;
  total: number;
  status: 'pending' | 'diterima' | 'dimasak' | 'diantar' | 'selesai' | 'dibatalkan';
  payment_status: 'pending' | 'paid' | 'failed';
  payment_method: string;
  payment_number?: string;
  warung?: string;
  created_at: string;
  updated_at: string;
  paid_at?: string;
}

export interface CustomerData {
  nama: string;
  noHP: string;
  alamat: string;
  catatan?: string;
}
```

**Step 2: Commit**

```bash
git add src/types/ && git commit -m "feat: add TypeScript type definitions"
```

---

## Task 7: Layout & Navigation Components

**Files:**
- Create: `src/components/layout/Navbar.tsx`
- Create: `src/components/layout/Footer.tsx`
- Modify: `src/app/layout.tsx`

**Step 1: Create Navbar component**

```tsx
// src/components/layout/Navbar.tsx
'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-heading font-bold text-primary">JASPREK</span>
          </Link>

          {/* Desktop Menu */}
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
            </Link>
          </div>

          {/* Mobile Menu Button */}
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

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4 border-t">
            <Link href="/menu" className="block py-2" onClick={() => setIsOpen(false)}>Menu</Link>
            <Link href="/lacak" className="block py-2" onClick={() => setIsOpen(false)}>Lacak</Link>
            <Link href="/about" className="block py-2" onClick={() => setIsOpen(false)}>Tentang</Link>
            <Link href="/cart" className="block py-2" onClick={() => setIsOpen(false)}>Keranjang</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
```

**Step 2: Create Footer component**

```tsx
// src/components/layout/Footer.tsx
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-secondary text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 text-accent">JASPREK</h3>
            <p className="text-gray-400">Geprek-in aja, biar beres!</p>
            <p className="text-gray-400 mt-2">Jasa titip geprek online untuk mahasiswa UPN Veteran Jawa Timur</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Menu</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/menu" className="hover:text-accent transition">Pesan Geprek</Link></li>
              <li><Link href="/lacak" className="hover:text-accent transition">Lacak Pesanan</Link></li>
              <li><Link href="/about" className="hover:text-accent transition">Tentang Kami</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Kontak</h4>
            <ul className="space-y-2 text-gray-400">
              <li>WhatsApp: 08123456789</li>
              <li>UPN Veteran Jawa Timur</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-500">
          <p>&copy; 2026 JASPREK. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
```

**Step 3: Update layout.tsx**

```tsx
// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" });

export const metadata: Metadata = {
  title: "JASPREK - Jasa Titip Geprek Online",
  description: "Geprek-in aja, biar beres! Jasa titip geprek online untuk mahasiswa UPN Veteran Jawa Timur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.variable} ${poppins.variable} font-body`}>
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```

**Step 4: Commit**

```bash
git add src/components/layout/ src/app/layout.tsx && git commit -m "feat: add navbar and footer components"
```

---

## Task 8: Homepage

**Files:**
- Create: `src/app/page.tsx`

**Step 1: Create homepage**

```tsx
// src/app/page.tsx
import Link from 'next/link';

export default function HomePage() {
  return (
    <div>
      {/* HERO */}
      <section className="bg-gradient-to-r from-primary to-primary-dark text-white py-20">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-5xl font-heading font-bold mb-4">JASPREK</h1>
          <p className="text-2xl mb-6 font-medium">Geprek-in aja, biar beres!</p>
          <p className="text-lg mb-8 max-w-2xl mx-auto text-white/90">
            Jasa titip geprek online untuk mahasiswa UPN Veteran Jawa Timur.
            Praktis, cepat, dan aman.
          </p>
          <Link
            href="/menu"
            className="inline-block bg-accent text-secondary px-8 py-4 rounded-lg font-bold text-lg hover:bg-accent-dark transition"
          >
            Pesan Sekarang
          </Link>
        </div>
      </section>

      {/* KEUNGGULAN */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-heading font-bold text-center mb-12">
            Kenapa Pilih Jasprek?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="text-5xl mb-4">🍗</div>
              <h3 className="text-xl font-bold mb-2">2 Pilihan Warung</h3>
              <p className="text-gray-600">Geprek Bu Choy & Geprek Bu Rara</p>
            </div>
            <div className="text-center p-6">
              <div className="text-5xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-2">Cepat & Praktis</h3>
              <p className="text-gray-600">Pesan via website, geprek diantar</p>
            </div>
            <div className="text-center p-6">
              <div className="text-5xl mb-4">💰</div>
              <h3 className="text-xl font-bold mb-2">Harga Terjangkau</h3>
              <p className="text-gray-600">Makin rame, makin hemat jasanya</p>
            </div>
          </div>
        </div>
      </section>

      {/* CARA ORDER */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-heading font-bold text-center mb-12">Cara Order</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="text-4xl font-bold text-primary mb-2">1</div>
              <h3 className="text-xl font-bold mb-2">Pilih Menu</h3>
              <p className="text-gray-600">Pilih geprek favorit dari Bu Choy atau Bu Rara</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="text-4xl font-bold text-primary mb-2">2</div>
              <h3 className="text-xl font-bold mb-2">Bayar QRIS</h3>
              <p className="text-gray-600">Bayar otomatis via QRIS, langsung diverifikasi</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="text-4xl font-bold text-primary mb-2">3</div>
              <h3 className="text-xl font-bold mb-2">Lacak Pesanan</h3>
              <p className="text-gray-600">Pantau status pesanan via search bar</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/app/page.tsx && git commit -m "feat: add homepage with hero, features, and how-to-order sections"
```

---

## Task 9: Menu Page

**Files:**
- Create: `src/app/menu/page.tsx`
- Create: `src/components/menu/MenuCard.tsx`
- Create: `src/components/menu/MenuFilter.tsx`

**Step 1: Create MenuCard component**

```tsx
// src/components/menu/MenuCard.tsx
'use client';

import { useState } from 'react';
import { CartItem } from '@/types';
import { formatCurrency } from '@/lib/pricing';

interface MenuCardProps {
  id: string;
  nama: string;
  deskripsi: string;
  harga: number;
  kategori: string;
  warung: string;
  foto?: string;
  onAddToCart: (item: CartItem) => void;
}

export default function MenuCard({ id, nama, deskripsi, harga, kategori, warung, foto, onAddToCart }: MenuCardProps) {
  const [qty, setQty] = useState(1);
  const [levelPedas, setLevelPedas] = useState(0);
  const [catatan, setCatatan] = useState('');

  const handleAdd = () => {
    onAddToCart({
      menuId: id,
      nama,
      harga,
      qty,
      levelPedas,
      catatan,
      warung,
    });
    setQty(1);
    setLevelPedas(0);
    setCatatan('');
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100">
      {foto && (
        <div className="h-48 bg-gray-200">
          <img src={foto} alt={nama} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg">{nama}</h3>
          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">{kategori}</span>
        </div>
        <p className="text-gray-600 text-sm mb-3">{deskripsi}</p>
        <p className="text-primary font-bold text-xl mb-4">{formatCurrency(harga)}</p>

        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700">Level Pedas (0-5)</label>
            <select
              value={levelPedas}
              onChange={(e) => setLevelPedas(Number(e.target.value))}
              className="w-full mt-1 p-2 border rounded-lg"
            >
              {[0, 1, 2, 3, 4, 5].map((level) => (
                <option key={level} value={level}>Level {level}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Catatan (opsional)</label>
            <input
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: tanpa bawang"
              className="w-full mt-1 p-2 border rounded-lg"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setQty(Math.max(1, qty - 1))}
              className="w-8 h-8 rounded-lg border flex items-center justify-center"
            >
              -
            </button>
            <span className="w-8 text-center font-medium">{qty}</span>
            <button
              onClick={() => setQty(qty + 1)}
              className="w-8 h-8 rounded-lg border flex items-center justify-center"
            >
              +
            </button>
          </div>

          <button
            onClick={handleAdd}
            className="w-full bg-primary text-white py-2 rounded-lg font-semibold hover:bg-primary-dark transition"
          >
            Tambah ke Keranjang
          </button>
        </div>
      </div>
    </div>
  );
}
```

**Step 2: Create MenuFilter component**

```tsx
// src/components/menu/MenuFilter.tsx
'use client';

interface MenuFilterProps {
  selectedWarung: string;
  onWarungChange: (warung: string) => void;
}

export default function MenuFilter({ selectedWarung, onWarungChange }: MenuFilterProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      <button
        onClick={() => onWarungChange('all')}
        className={`px-4 py-2 rounded-full font-medium transition ${
          selectedWarung === 'all'
            ? 'bg-primary text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        Semua
      </button>
      <button
        onClick={() => onWarungChange('geprek-bu-choy')}
        className={`px-4 py-2 rounded-full font-medium transition ${
          selectedWarung === 'geprek-bu-choy'
            ? 'bg-primary text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        Geprek Bu Choy
      </button>
      <button
        onClick={() => onWarungChange('geprek-bu-rara')}
        className={`px-4 py-2 rounded-full font-medium transition ${
          selectedWarung === 'geprek-bu-rara'
            ? 'bg-primary text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        Geprek Bu Rara
      </button>
    </div>
  );
}
```

**Step 3: Create Menu page**

```tsx
// src/app/menu/page.tsx
'use client';

import { useState } from 'react';
import MenuCard from '@/components/menu/MenuCard';
import MenuFilter from '@/components/menu/MenuFilter';
import { CartItem } from '@/types';

const MOCK_MENU = [
  { id: '1', nama: 'Geprek Original', deskripsi: 'Ayam geprek dengan sambal bawang', harga: 15000, kategori: 'original', warung: 'geprek-bu-choy', tersedia: true },
  { id: '2', nama: 'Geprek Keju', deskripsi: 'Ayam geprek dengan keju mozarella', harga: 18000, kategori: 'keju', warung: 'geprek-bu-choy', tersedia: true },
  { id: '3', nama: 'Geprek Sambal Matah', deskripsi: 'Ayam geprek dengan sambal matah segar', harga: 16000, kategori: 'sambal-matah', warung: 'geprek-bu-rara', tersedia: true },
  { id: '4', nama: 'Paket Hemat Geprek', deskripsi: 'Geprek + Nasi + Lalapan', harga: 20000, kategori: 'paket', warung: 'geprek-bu-rara', tersedia: true },
];

export default function MenuPage() {
  const [selectedWarung, setSelectedWarung] = useState('all');
  const [cart, setCart] = useState<CartItem[]>([]);

  const filteredMenu = MOCK_MENU.filter(
    (item) => selectedWarung === 'all' || item.warung === selectedWarung
  );

  const handleAddToCart = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuId === item.menuId && c.levelPedas === item.levelPedas);
      if (existing) {
        return prev.map((c) =>
          c.menuId === item.menuId && c.levelPedas === item.levelPedas
            ? { ...c, qty: c.qty + item.qty }
            : c
        );
      }
      return [...prev, item];
    });
    alert('Berhasil ditambahkan ke keranjang!');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-heading font-bold mb-6">Menu Geprek</h1>

      <MenuFilter selectedWarung={selectedWarung} onWarungChange={setSelectedWarung} />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMenu.map((item) => (
          <MenuCard
            key={item.id}
            {...item}
            onAddToCart={handleAddToCart}
          />
        ))}
      </div>
    </div>
  );
}
```

**Step 4: Commit**

```bash
git add src/app/menu/ src/components/menu/ && git commit -m "feat: add menu page with filtering and cart functionality"
```

---

## Task 10: Cart Page

**Files:**
- Create: `src/app/cart/page.tsx`
- Create: `src/components/cart/CartItem.tsx`

**Step 1: Create CartItem component**

```tsx
// src/components/cart/CartItem.tsx
'use client';

import { CartItem as CartItemType } from '@/types';
import { formatCurrency } from '@/lib/pricing';

interface CartItemProps {
  item: CartItemType;
  onUpdateQty: (menuId: string, levelPedas: number, qty: number) => void;
  onRemove: (menuId: string, levelPedas: number) => void;
}

export default function CartItem({ item, onUpdateQty, onRemove }: CartItemProps) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold">{item.nama}</h3>
          <p className="text-sm text-gray-500">Level {item.levelPedas}</p>
          {item.catatan && <p className="text-sm text-gray-500">Catatan: {item.catatan}</p>}
          <p className="text-primary font-semibold mt-1">{formatCurrency(item.harga)}</p>
        </div>
        <button
          onClick={() => onRemove(item.menuId, item.levelPedas)}
          className="text-red-500 hover:text-red-700"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onUpdateQty(item.menuId, item.levelPedas, Math.max(1, item.qty - 1))}
            className="w-8 h-8 rounded-lg border flex items-center justify-center"
          >
            -
          </button>
          <span className="w-8 text-center font-medium">{item.qty}</span>
          <button
            onClick={() => onUpdateQty(item.menuId, item.levelPedas, item.qty + 1)}
            className="w-8 h-8 rounded-lg border flex items-center justify-center"
          >
            +
          </button>
        </div>
        <p className="font-bold">{formatCurrency(item.harga * item.qty)}</p>
      </div>
    </div>
  );
}
```

**Step 2: Create Cart page**

```tsx
// src/app/cart/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CartItem from '@/components/cart/CartItem';
import { CartItem as CartItemType } from '@/types';
import { formatCurrency, calculateJasprekFee } from '@/lib/pricing';

export default function CartPage() {
  const [cart, setCart] = useState<CartItemType[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('jasprek-cart');
    if (saved) setCart(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('jasprek-cart', JSON.stringify(cart));
  }, [cart]);

  const subtotal = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const totalGeprek = cart.reduce((sum, item) => sum + item.qty, 0);
  const jasa = calculateJasprekFee(totalGeprek);
  const total = subtotal + jasa;

  const handleUpdateQty = (menuId: string, levelPedas: number, qty: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.menuId === menuId && item.levelPedas === levelPedas
          ? { ...item, qty }
          : item
      )
    );
  };

  const handleRemove = (menuId: string, levelPedas: number) => {
    setCart((prev) =>
      prev.filter((item) => !(item.menuId === menuId && item.levelPedas === levelPedas))
    );
  };

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-heading font-bold mb-4">Keranjang Kosong</h1>
        <p className="text-gray-600 mb-6">Belum ada menu yang dipilih</p>
        <Link
          href="/menu"
          className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition"
        >
          Pilih Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-heading font-bold mb-6">Keranjang</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <CartItem
              key={`${item.menuId}-${item.levelPedas}`}
              item={item}
              onUpdateQty={handleUpdateQty}
              onRemove={handleRemove}
            />
          ))}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-fit">
          <h2 className="font-bold text-xl mb-4">Ringkasan</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Jasa Jasprek ({totalGeprek} geprek)</span>
              <span>{formatCurrency(jasa)}</span>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(total)}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="block w-full mt-6 bg-primary text-white py-3 rounded-lg font-semibold text-center hover:bg-primary-dark transition"
          >
            Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add src/app/cart/ src/components/cart/ && git commit -m "feat: add cart page with quantity management"
```

---

## Task 11: Checkout Page

**Files:**
- Create: `src/app/checkout/page.tsx`

**Step 1: Create Checkout page**

```tsx
// src/app/checkout/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CartItem, CustomerData } from '@/types';
import { formatCurrency, calculateJasprekFee, generateOrderId } from '@/lib/pricing';

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [customerData, setCustomerData] = useState<CustomerData>({
    nama: '',
    noHP: '',
    alamat: '',
    catatan: '',
  });

  useEffect(() => {
    const saved = localStorage.getItem('jasprek-cart');
    if (saved) setCart(JSON.parse(saved));
    else router.push('/cart');
  }, [router]);

  const subtotal = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const totalGeprek = cart.reduce((sum, item) => sum + item.qty, 0);
  const jasa = calculateJasprekFee(totalGeprek);
  const total = subtotal + jasa;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderId = generateOrderId();

      const res = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          amount: { subtotal, jasa, ongkir: 0, total },
          items: cart,
          customerData,
        }),
      });

      const data = await res.json();

      if (data.success) {
        localStorage.removeItem('jasprek-cart');
        localStorage.setItem('jasprek-order-id', orderId);
        router.push(`/payment/${orderId}`);
      } else {
        alert('Gagal membuat pesanan');
      }
    } catch (error) {
      alert('Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-heading font-bold mb-6">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="font-bold text-xl mb-4">Data Diri</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={customerData.nama}
                  onChange={(e) => setCustomerData({ ...customerData, nama: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Masukkan nama"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">No. HP / WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={customerData.noHP}
                  onChange={(e) => setCustomerData({ ...customerData, noHP: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="08xxxxxxxxxx"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alamat + Patokan</label>
                <textarea
                  required
                  value={customerData.alamat}
                  onChange={(e) => setCustomerData({ ...customerData, alamat: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  rows={3}
                  placeholder="Contoh: Kost Putra Melati, Jl. Kenanga No. 10, depan Indomaret"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catatan (opsional)</label>
                <input
                  type="text"
                  value={customerData.catatan}
                  onChange={(e) => setCustomerData({ ...customerData, catatan: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Contoh: pesanan untuk 2 orang"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-fit">
          <h2 className="font-bold text-xl mb-4">Ringkasan Pesanan</h2>
          <div className="space-y-3 mb-4">
            {cart.map((item) => (
              <div key={`${item.menuId}-${item.levelPedas}`} className="flex justify-between text-sm">
                <span>{item.nama} x{item.qty}</span>
                <span>{formatCurrency(item.harga * item.qty)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Jasa Jasprek</span>
              <span>{formatCurrency(jasa)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Metode Pembayaran: <strong>QRIS</strong></p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-dark transition disabled:opacity-50"
          >
            {loading ? 'Memproses...' : 'Bayar Sekarang'}
          </button>
        </div>
      </form>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/app/checkout/ && git commit -m "feat: add checkout page with customer form"
```

---

## Task 12: Payment API Route

**Files:**
- Create: `src/app/api/payment/create/route.ts`
- Create: `src/app/api/payment/[orderId]/route.ts`
- Create: `src/app/api/payment/[orderId]/status/route.ts`

**Step 1: Create payment create API**

```typescript
// src/app/api/payment/create/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function POST(req: NextRequest) {
  try {
    const { orderId, amount, items, customerData } = await req.json();

    // Save order to Supabase
    const { error } = await supabaseAdmin.from('orders').insert({
      order_id: orderId,
      customer_name: customerData.nama,
      customer_phone: customerData.noHP,
      customer_address: customerData.alamat,
      notes: customerData.catatan,
      items,
      subtotal: amount.subtotal,
      jasa_jasprek: amount.jasa,
      ongkir: amount.ongkir,
      total: amount.total,
      status: 'pending',
      payment_status: 'pending',
      payment_method: 'qris',
      warung: items[0]?.warung || 'geprek-bu-choy',
    });

    if (error) throw error;

    // Note: In production, you would call Pakasir SDK here
    // For now, we return a mock response
    return NextResponse.json({
      success: true,
      orderId,
      qrString: `https://app.pakasir.com/pay/jasprek/${orderId}`,
      totalPayment: amount.total,
      fee: Math.round(amount.total * 0.007),
      expiredAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    });
  } catch (error) {
    console.error('Payment creation error:', error);
    return NextResponse.json(
      { success: false, error: 'Payment creation failed' },
      { status: 500 }
    );
  }
}
```

**Step 2: Create payment detail API**

```typescript
// src/app/api/payment/[orderId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET(
  req: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('order_id', params.orderId)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      orderId: data.order_id,
      status: data.payment_status,
      totalPayment: data.total,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch payment' },
      { status: 500 }
    );
  }
}
```

**Step 3: Create payment status API**

```typescript
// src/app/api/payment/[orderId]/status/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET(
  req: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('payment_status')
      .eq('order_id', params.orderId)
      .single();

    if (error || !data) {
      return NextResponse.json({ success: false, status: 'not_found' });
    }

    return NextResponse.json({
      success: true,
      status: data.payment_status,
    });
  } catch (error) {
    return NextResponse.json({ success: false, status: 'error' });
  }
}
```

**Step 4: Commit**

```bash
git add src/app/api/payment/ && git commit -m "feat: add payment API routes for create, detail, and status"
```

---

## Task 13: Webhook API Route

**Files:**
- Create: `src/app/api/webhook/pakasir/route.ts`

**Step 1: Create webhook handler**

```typescript
// src/app/api/webhook/pakasir/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { order_id, amount, status, payment_method, completed_at } = body;

    // Verify order exists
    const { data: order, error: fetchError } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('order_id', order_id)
      .single();

    if (fetchError || !order) {
      return NextResponse.json({ success: false, error: 'Order not found' });
    }

    // Update order based on payment status
    if (status === 'completed') {
      const { error: updateError } = await supabaseAdmin
        .from('orders')
        .update({
          payment_status: 'paid',
          status: 'diterima',
          paid_at: completed_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('order_id', order_id);

      if (updateError) throw updateError;

      // TODO: Send WhatsApp notification to admin
      // await sendWhatsappNotification(order_id, order.customer_name);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { success: false, error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
```

**Step 2: Commit**

```bash
git add src/app/api/webhook/ && git commit -m "feat: add pakasir webhook handler for payment confirmation"
```

---

## Task 14: Payment Page

**Files:**
- Create: `src/app/payment/[orderId]/page.tsx`

**Step 1: Create Payment page**

```tsx
// src/app/payment/[orderId]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import QRCode from 'qrcode';

export default function PaymentPage() {
  const { orderId } = useParams();
  const router = useRouter();
  const [qrImage, setQrImage] = useState('');
  const [status, setStatus] = useState('pending');
  const [totalPayment, setTotalPayment] = useState(0);
  const [expiredAt, setExpiredAt] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPaymentDetails();
    const interval = setInterval(checkStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  async function fetchPaymentDetails() {
    try {
      const res = await fetch(`/api/payment/${orderId}`);
      const data = await res.json();

      if (data.success) {
        setTotalPayment(data.totalPayment);

        // Generate QR code
        const qr = await QRCode.toDataURL(
          `https://app.pakasir.com/pay/jasprek/${orderId}`,
          { width: 300, margin: 2 }
        );
        setQrImage(qr);
        setExpiredAt(new Date(Date.now() + 30 * 60 * 1000));
      }
    } catch (error) {
      console.error('Failed to fetch payment:', error);
    } finally {
      setLoading(false);
    }
  }

  async function checkStatus() {
    try {
      const res = await fetch(`/api/payment/${orderId}/status`);
      const data = await res.json();
      if (data.status === 'paid') {
        router.push(`/nota/${orderId}`);
      }
    } catch (error) {
      console.error('Status check failed:', error);
    }
  }

  useEffect(() => {
    if (!expiredAt) return;
    const timer = setInterval(() => {
      const diff = expiredAt.getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('EXPIRED');
        clearInterval(timer);
      } else {
        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        setTimeLeft(`${mins}:${secs.toString().padStart(2, '0')}`);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [expiredAt]);

  if (loading) {
    return (
      <div className="container mx-auto p-6 max-w-md text-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mx-auto mb-4" />
          <div className="h-96 bg-gray-200 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-md">
      <h1 className="text-2xl font-heading font-bold mb-4 text-center">Selesaikan Pembayaran</h1>
      <p className="text-gray-600 mb-2 text-center">Order ID: <span className="font-mono font-medium">{orderId}</span></p>

      {timeLeft && (
        <p className="text-center mb-4">
          <span className={`text-sm font-medium ${timeLeft === 'EXPIRED' ? 'text-red-500' : 'text-gray-500'}`}>
            Batas waktu: {timeLeft}
          </span>
        </p>
      )}

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        {qrImage ? (
          <img src={qrImage} alt="QRIS" className="w-full" />
        ) : (
          <div className="animate-pulse bg-gray-200 h-72 rounded-lg" />
        )}
      </div>

      <div className="mt-4 text-center">
        <p className="text-primary font-bold text-xl">
          Rp {totalPayment.toLocaleString('id-ID')}
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Scan QR Code di atas menggunakan aplikasi e-wallet atau mobile banking Anda
        </p>
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/app/payment/ && git commit -m "feat: add payment page with QR code and countdown timer"
```

---

## Task 15: Nota/Invoice Page

**Files:**
- Create: `src/app/nota/[orderId]/page.tsx`

**Step 1: Create Nota page**

```tsx
// src/app/nota/[orderId]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Order } from '@/types';
import { formatCurrency } from '@/lib/pricing';

export default function NotaPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, []);

  async function fetchOrder() {
    try {
      const res = await fetch(`/api/payment/${orderId}`);
      const data = await res.json();
      if (data.success) {
        setOrder(data.order);
      }
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6 max-w-md">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-64 bg-gray-200 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto p-6 max-w-md text-center">
        <h1 className="text-2xl font-bold mb-4">Order Tidak Ditemukan</h1>
        <Link href="/" className="text-primary hover:underline">Kembali ke Beranda</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-md">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-heading font-bold text-primary">JASPREK</h1>
          <p className="text-sm text-gray-500">Nota Pembelian</p>
        </div>

        <div className="border-t border-b py-4 mb-4">
          <div className="flex justify-between mb-2">
            <span className="text-gray-600">Order ID</span>
            <span className="font-mono font-medium">{order.order_id}</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-gray-600">Tanggal</span>
            <span>{new Date(order.created_at).toLocaleDateString('id-ID')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Status</span>
            <span className={`px-2 py-1 rounded text-xs font-medium ${
              order.status === 'selesai' ? 'bg-green-100 text-green-800' :
              order.status === 'dibatalkan' ? 'bg-red-100 text-red-800' :
              'bg-blue-100 text-blue-800'
            }`}>
              {order.status.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="font-bold mb-2">Item</h3>
          {order.items?.map((item: any, idx: number) => (
            <div key={idx} className="flex justify-between text-sm mb-1">
              <span>{item.nama} x{item.qty}</span>
              <span>{formatCurrency(item.harga * item.qty)}</span>
            </div>
          ))}
        </div>

        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Jasa Jasprek</span>
            <span>{formatCurrency(order.jasa_jasprek)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg pt-2 border-t">
            <span>Total</span>
            <span className="text-primary">{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 text-center space-y-3">
        <Link
          href={`/lacak?orderId=${order.order_id}`}
          className="block w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-dark transition"
        >
          Lacak Pesanan
        </Link>
        <Link
          href="/"
          className="block w-full border border-primary text-primary py-3 rounded-lg font-semibold hover:bg-primary/5 transition"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/app/nota/ && git commit -m "feat: add nota/invoice page with order details"
```

---

## Task 16: Tracking Page

**Files:**
- Create: `src/app/lacak/page.tsx`

**Step 1: Create Lacak page**

```tsx
// src/app/lacak/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Order } from '@/types';

const STATUS_STEPS = [
  { key: 'diterima', label: 'Pesanan Diterima', icon: '📋' },
  { key: 'dimasak', label: 'Sedang Dimasak', icon: '🍳' },
  { key: 'diantar', label: 'Sedang Diantar', icon: '🛵' },
  { key: 'selesai', label: 'Selesai', icon: '✅' },
];

function getStepIndex(status: string): number {
  const idx = STATUS_STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : -1;
}

export default function LacakPage() {
  const searchParams = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get('orderId') || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const id = searchParams.get('orderId');
    if (id) {
      setOrderId(id);
      handleSearch(null, id);
    }
  }, [searchParams]);

  async function handleSearch(e: React.FormEvent | null, id?: string) {
    e?.preventDefault();
    const searchId = id || orderId;
    if (!searchId.trim()) return;

    setLoading(true);
    setError('');
    setOrder(null);

    try {
      const res = await fetch(`/api/orders/${searchId}`);
      const data = await res.json();

      if (data.success) {
        setOrder(data.order);
      } else {
        setError('Pesanan tidak ditemukan');
      }
    } catch (error) {
      setError('Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-2xl">
      <h1 className="text-3xl font-heading font-bold mb-6 text-center">Lacak Pesanan</h1>

      <form onSubmit={(e) => handleSearch(e)} className="mb-8">
        <div className="flex gap-2">
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Masukkan Order ID (mis. JSP-20260906-001)"
            className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition disabled:opacity-50"
          >
            {loading ? 'Cek...' : 'Cek Status'}
          </button>
        </div>
      </form>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-xl font-bold">Order {order.order_id}</h2>
              <p className="text-gray-600">{order.customer_name}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              order.payment_status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
            }`}>
              {order.payment_status === 'paid' ? 'Sudah Bayar' : 'Belum Bayar'}
            </span>
          </div>

          <div className="space-y-4">
            {STATUS_STEPS.map((step, idx) => {
              const currentIdx = getStepIndex(order.status);
              const stepIdx = getStepIndex(step.key);
              const isCompleted = currentIdx >= stepIdx;
              const isActive = currentIdx === stepIdx;

              return (
                <div key={step.key} className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                    isCompleted ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
                  } ${isActive ? 'ring-4 ring-green-200' : ''}`}>
                    {isCompleted ? '✓' : step.icon}
                  </div>
                  <div className="flex-1">
                    <p className={`font-medium ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                      {step.label}
                    </p>
                    {isActive && (
                      <p className="text-sm text-green-600">Saat ini</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t">
            <p className="text-sm text-gray-600">
              Terakhir diperbarui: {new Date(order.updated_at).toLocaleString('id-ID')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
```

**Step 2: Create orders API for tracking**

```typescript
// src/app/api/orders/[orderId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET(
  req: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('order_id, customer_name, status, payment_status, updated_at')
      .eq('order_id', params.orderId)
      .single();

    if (error || !data) {
      return NextResponse.json({ success: false });
    }

    return NextResponse.json({ success: true, order: data });
  } catch (error) {
    return NextResponse.json({ success: false });
  }
}
```

**Step 3: Commit**

```bash
git add src/app/lacak/ src/app/api/orders/ && git commit -m "feat: add tracking page with status visualization"
```

---

## Task 17: About & Contact Pages

**Files:**
- Create: `src/app/about/page.tsx`
- Create: `src/app/contact/page.tsx`

**Step 1: Create About page**

```tsx
// src/app/about/page.tsx
export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-heading font-bold mb-6">Tentang JASPREK</h1>

        <div className="prose prose-lg">
          <p className="text-gray-600 text-lg mb-6">
            <strong>JASPREK</strong> adalah jasa titip geprek online yang hadir untuk mahasiswa UPN Veteran Jawa Timur.
            Kami memudahkan kamu untuk memesan geprek favorit tanpa perlu antre.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">Visi</h2>
          <p className="text-gray-600">
            Menjadi solusi praktis bagi mahasiswa UPN Veteran Jawa Timur untuk mendapatkan geprek enak dengan cepat dan mudah.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">Mitra Warung</h2>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-bold text-lg">Geprek Bu Choy</h3>
              <p className="text-gray-600">Geprek legendaris dengan sambal bawang yang menggugah selera.</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-bold text-lg">Geprek Bu Rara</h3>
              <p className="text-gray-600">Geprek dengan berbagai varian sambal, termasuk sambal matah.</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold mt-8 mb-4">Cara Kerja</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-600">
            <li>Pilih menu dari warung favorit kamu</li>
            <li>Bayar via QRIS (otomatis diverifikasi)</li>
            <li>Kami belikan dan antarkan geprek pesanan kamu</li>
            <li>Pantau status pesanan real-time</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
```

**Step 2: Create Contact page**

```tsx
// src/app/contact/page.tsx
export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-heading font-bold mb-6">Hubungi Kami</h1>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-lg mb-2">WhatsApp</h3>
              <p className="text-gray-600">08123456789</p>
              <p className="text-sm text-gray-500">Klik untuk chat langsung</p>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-2">Lokasi</h3>
              <p className="text-gray-600">UPN Veteran Jawa Timur</p>
              <p className="text-gray-600">Jl. Raya Rungkut Madya, Gn. Anyar, Surabaya</p>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-2">Jam Operasional</h3>
              <p className="text-gray-600">Senin - Minggu</p>
              <p className="text-gray-600">10:00 - 21:00 WIB</p>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-2">Email</h3>
              <p className="text-gray-600">hello@jasprek.my.id</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add src/app/about/ src/app/contact/ && git commit -m "feat: add about and contact pages"
```

---

## Task 18: Admin Login Page

**Files:**
- Create: `src/app/admin/login/page.tsx`
- Create: `src/components/admin/AdminGuard.tsx`

**Step 1: Create AdminGuard component**

```tsx
// src/components/admin/AdminGuard.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const adminToken = localStorage.getItem('admin-token');
    if (adminToken) {
      setIsAuthenticated(true);
    } else {
      router.push('/admin/login');
    }
    setLoading(false);
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return <>{children}</>;
}
```

**Step 2: Create Admin Login page**

```tsx
// src/app/admin/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simple auth check (in production, use proper auth)
    if (username === 'admin' && password === 'jasprek123') {
      localStorage.setItem('admin-token', 'authenticated');
      router.push('/admin');
    } else {
      setError('Username atau password salah');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100 w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-heading font-bold text-primary">JASPREK</h1>
          <p className="text-gray-500">Admin Dashboard</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-3 border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 border rounded-lg"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-dark transition disabled:opacity-50"
          >
            {loading ? 'Masuk...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add src/app/admin/login/ src/components/admin/ && git commit -m "feat: add admin login page with auth guard"
```

---

## Task 19: Admin Dashboard

**Files:**
- Create: `src/app/admin/page.tsx`
- Create: `src/components/admin/Sidebar.tsx`

**Step 1: Create Admin Sidebar**

```tsx
// src/components/admin/Sidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const menuItems = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/orders', label: 'Pesanan', icon: '📋' },
  { href: '/admin/menu', label: 'Menu', icon: '🍽️' },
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
```

**Step 2: Create Admin Dashboard**

```tsx
// src/app/admin/page.tsx
'use client';

import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default function AdminDashboard() {
  return (
    <AdminGuard>
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <h1 className="text-3xl font-heading font-bold mb-8">Dashboard</h1>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm">Pesanan Hari Ini</p>
              <p className="text-3xl font-bold text-primary">12</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm">Pendapatan Jasa</p>
              <p className="text-3xl font-bold text-accent">Rp 18.000</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm">Selesai</p>
              <p className="text-3xl font-bold text-green-600">8</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-100">
            <div className="p-4 border-b">
              <h2 className="font-bold text-lg">Pesanan Terbaru</h2>
            </div>
            <div className="p-4">
              <p className="text-gray-500 text-center py-8">
                Memuat data pesanan...
              </p>
            </div>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
```

**Step 3: Commit**

```bash
git add src/app/admin/page.tsx src/components/admin/Sidebar.tsx && git commit -m "feat: add admin dashboard with sidebar navigation"
```

---

## Task 20: Admin Orders Page

**Files:**
- Create: `src/app/admin/orders/page.tsx`
- Create: `src/app/admin/orders/[id]/page.tsx`

**Step 1: Create Admin Orders list page**

```tsx
// src/app/admin/orders/page.tsx
'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Order } from '@/types';
import { formatCurrency } from '@/lib/pricing';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    try {
      const res = await fetch('/api/admin/orders');
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredOrders = filter === 'all'
    ? orders
    : orders.filter((o) => o.status === filter);

  const statusColors: Record<string, string> = {
    pending: 'bg-gray-100 text-gray-800',
    diterima: 'bg-blue-100 text-blue-800',
    dimasak: 'bg-yellow-100 text-yellow-800',
    diantar: 'bg-purple-100 text-purple-800',
    selesai: 'bg-green-100 text-green-800',
    dibatalkan: 'bg-red-100 text-red-800',
  };

  return (
    <AdminGuard>
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-heading font-bold">Pesanan</h1>
            <button className="bg-primary text-white px-4 py-2 rounded-lg">
              Export Excel
            </button>
          </div>

          <div className="flex gap-2 mb-6">
            {['all', 'pending', 'diterima', 'dimasak', 'diantar', 'selesai'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  filter === status ? 'bg-primary text-white' : 'bg-white border'
                }`}
              >
                {status === 'all' ? 'Semua' : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Order ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Pelanggan</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Total</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      Memuat data...
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      Tidak ada pesanan
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-sm">{order.order_id}</td>
                      <td className="px-4 py-3">{order.customer_name}</td>
                      <td className="px-4 py-3">{formatCurrency(order.total)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[order.status]}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <a href={`/admin/orders/${order.id}`} className="text-primary hover:underline">
                          Detail
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
```

**Step 2: Create Admin Orders API**

```typescript
// src/app/api/admin/orders/route.ts
import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ success: true, orders: data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}
```

**Step 3: Create Admin Order Detail page**

```tsx
// src/app/admin/orders/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Order } from '@/types';
import { formatCurrency } from '@/lib/pricing';

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  async function fetchOrder() {
    try {
      const res = await fetch(`/api/admin/orders/${id}`);
      const data = await res.json();
      if (data.success) {
        setOrder(data.order);
      }
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(newStatus: string) {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (data.success) {
        setOrder((prev) => prev ? { ...prev, status: newStatus as Order['status'] } : null);
      }
    } catch (error) {
      alert('Gagal update status');
    } finally {
      setUpdating(false);
    }
  }

  const statusFlow = ['diterima', 'dimasak', 'diantar', 'selesai'];

  if (loading) {
    return (
      <AdminGuard>
        <div className="flex min-h-screen">
          <AdminSidebar />
          <main className="flex-1 p-8 bg-gray-50">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-200 rounded w-48" />
              <div className="h-64 bg-gray-200 rounded-lg" />
            </div>
          </main>
        </div>
      </AdminGuard>
    );
  }

  if (!order) {
    return (
      <AdminGuard>
        <div className="flex min-h-screen">
          <AdminSidebar />
          <main className="flex-1 p-8 bg-gray-50">
            <p>Pesanan tidak ditemukan</p>
          </main>
        </div>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <button
            onClick={() => router.back()}
            className="mb-4 text-primary hover:underline"
          >
            ← Kembali
          </button>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold mb-4">Detail Pesanan</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Order ID</p>
                    <p className="font-mono font-medium">{order.order_id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tanggal</p>
                    <p>{new Date(order.created_at).toLocaleString('id-ID')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Pelanggan</p>
                    <p>{order.customer_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">WhatsApp</p>
                    <p>{order.customer_phone}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">Alamat</p>
                    <p>{order.customer_address}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <h3 className="font-bold mb-4">Item</h3>
                <div className="space-y-2">
                  {order.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between py-2 border-b">
                      <div>
                        <p className="font-medium">{item.nama}</p>
                        <p className="text-sm text-gray-500">Level {item.levelPedas} x{item.qty}</p>
                      </div>
                      <p>{formatCurrency(item.harga * item.qty)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span>{formatCurrency(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Jasa Jasprek</span>
                    <span>{formatCurrency(order.jasa_jasprek)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-primary">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <h3 className="font-bold mb-4">Update Status</h3>
                <div className="space-y-2">
                  {statusFlow.map((status) => (
                    <button
                      key={status}
                      onClick={() => updateStatus(status)}
                      disabled={updating || order.status === status}
                      className={`w-full py-2 rounded-lg font-medium transition ${
                        order.status === status
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}
                  <button
                    onClick={() => updateStatus('dibatalkan')}
                    disabled={updating}
                    className="w-full py-2 rounded-lg font-medium bg-red-100 text-red-600 hover:bg-red-200 transition"
                  >
                    Batalkan
                  </button>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <h3 className="font-bold mb-2">Status Saat Ini</h3>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                  order.status === 'selesai' ? 'bg-green-100 text-green-800' :
                  order.status === 'dibatalkan' ? 'bg-red-100 text-red-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {order.status}
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}
```

**Step 4: Create Admin Order Detail API**

```typescript
// src/app/api/admin/orders/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error || !data) {
      return NextResponse.json({ success: false });
    }

    return NextResponse.json({ success: true, order: data });
  } catch (error) {
    return NextResponse.json({ success: false });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { status } = await req.json();

    const { error } = await supabaseAdmin
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', params.id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
```

**Step 5: Commit**

```bash
git add src/app/admin/orders/ src/app/api/admin/ && git commit -m "feat: add admin orders page with detail and status update"
```

---

## Task 21: WhatsApp Notification Utility

**Files:**
- Create: `src/lib/notify.ts`

**Step 1: Create notification utility**

```typescript
// src/lib/notify.ts
import axios from 'axios';

export async function sendWhatsappNotification(
  orderId: string,
  customerName: string,
  customerPhone: string,
  status: string
): Promise<boolean> {
  try {
    const statusMessages: Record<string, string> = {
      diterima: '✅ Pesanan kamu sudah diterima dan sedang diproses!',
      dimasak: '🍳 Pesanan kamu sedang dimasak, sebentar ya!',
      diantar: '🛵 Pesanan kamu sedang dalam perjalanan!',
      selesai: '✅ Pesanan kamu sudah selesai! Selamat menikmati!',
      dibatalkan: '❌ Pesanan kamu dibatalkan.',
    };

    const message = `Halo ${customerName}! 👋\n\nOrder ID: ${orderId}\n${statusMessages[status] || 'Status pesanan diperbarui.'}\n\nTerima kasih sudah pesan di JASPREK! 🔥`;

    // Using Fonnte API
    await axios.post(
      'https://api.fonnte.com/send',
      {
        target: customerPhone,
        message,
      },
      {
        headers: {
          Authorization: process.env.WHATSAPP_API_KEY,
        },
      }
    );

    return true;
  } catch (error) {
    console.error('WhatsApp notification failed:', error);
    return false;
  }
}
```

**Step 2: Commit**

```bash
git add src/lib/notify.ts && git commit -m "feat: add WhatsApp notification utility"
```

---

## Task 22: Final Setup & Testing

**Step 1: Update package.json scripts**

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```

**Step 2: Run development server**

```bash
npm run dev
```

**Step 3: Test all pages**

Visit each route and verify:
- `/` - Homepage loads
- `/menu` - Menu displays
- `/cart` - Cart works
- `/checkout` - Checkout form works
- `/payment/test` - Payment page loads
- `/lacak` - Tracking page loads
- `/about` - About page loads
- `/contact` - Contact page loads
- `/admin/login` - Admin login works
- `/admin` - Dashboard loads

**Step 4: Final commit**

```bash
git add . && git commit -m "feat: jasprek project complete"
```

---

## Summary

This plan covers:
1. Project initialization with Next.js, TypeScript, Tailwind
2. Brand colors and typography setup
3. Supabase database schema
4. Utility functions (pricing, notifications)
5. Type definitions
6. Layout components (Navbar, Footer)
7. 8 public pages (Home, Menu, Cart, Checkout, Payment, Nota, Lacak, About, Contact)
8. API routes (payment, webhook, orders)
9. Admin pages (Login, Dashboard, Orders, Order Detail)
10. WhatsApp notification system

**Total Tasks:** 22
**Estimated Time:** 2-3 days for full implementation
