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
