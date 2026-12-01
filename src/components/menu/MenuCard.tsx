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
    <div className="group card-lift relative flex h-full flex-col overflow-hidden rounded-sm border border-transparent bg-white transition-shadow duration-500 hover:border-gray-200 hover:shadow-[0_20px_44px_-26px_rgba(26,26,26,0.4)] dark:bg-gray-900 dark:hover:border-gray-700">
      <div className="relative h-52 sm:h-60 overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        {foto ? (
          <img
            src={foto}
            alt={nama}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-gray-300 dark:text-gray-600">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm">Tidak ada foto</span>
          </div>
        )}
        <span className="absolute left-3 top-3 eyebrow bg-white/95 px-2.5 py-1 text-gray-600 transition-colors duration-300 group-hover:bg-primary group-hover:text-white dark:bg-gray-900/95 dark:text-gray-300">
          {kategori}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="title-lg text-lg break-words text-secondary dark:text-white">
          {nama}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 mb-3">{deskripsi}</p>
        <p className="font-heading font-extrabold text-xl text-secondary dark:text-white mb-5">
          {formatCurrency(harga)}
        </p>

        <div className="mt-auto space-y-3">
          <div>
            <label className="eyebrow text-gray-500 dark:text-gray-400">Level Pedas (0-5)</label>
            <select
              value={levelPedas}
              onChange={(e) => setLevelPedas(Number(e.target.value))}
              className="w-full mt-1 p-2.5 min-h-11 bg-transparent border-b border-gray-300 dark:border-gray-700 rounded-none outline-none transition focus:border-primary dark:text-gray-100"
            >
              {[0, 1, 2, 3, 4, 5].map((level) => (
                <option key={level} value={level}>Level {level}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="eyebrow text-gray-500 dark:text-gray-400">Catatan (opsional)</label>
            <input
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: tanpa bawang"
              className="w-full mt-1 p-2.5 min-h-11 bg-transparent border-b border-gray-300 dark:border-gray-700 rounded-none outline-none transition focus:border-primary dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setQty(Math.max(1, qty - 1))}
              aria-label="Kurangi jumlah"
              className="min-h-11 min-w-11 border border-gray-900 dark:border-gray-100 flex items-center justify-center text-lg text-secondary dark:text-gray-100 hover:bg-secondary hover:text-white dark:hover:bg-white dark:hover:text-secondary transition active:scale-95"
            >
              -
            </button>
            <span className="w-8 text-center font-heading font-bold">{qty}</span>
            <button
              onClick={() => setQty(qty + 1)}
              aria-label="Tambah jumlah"
              className="min-h-11 min-w-11 border border-gray-900 dark:border-gray-100 flex items-center justify-center text-lg text-secondary dark:text-gray-100 hover:bg-secondary hover:text-white dark:hover:bg-white dark:hover:text-secondary transition active:scale-95"
            >
              +
            </button>
          </div>

          <button
            onClick={handleAdd}
            className="btn btn-outline btn-arrow w-full"
          >
            Tambah ke Keranjang
          </button>
        </div>
      </div>
    </div>
  );
}
