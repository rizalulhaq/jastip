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
