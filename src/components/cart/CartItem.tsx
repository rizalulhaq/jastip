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
    <div className="hairline py-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="title-lg text-lg break-words text-secondary sm:text-xl dark:text-white">
            {item.nama}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="eyebrow text-gray-500 dark:text-gray-400">
              Level {item.levelPedas}
            </span>
            <span className="text-sm font-medium text-secondary dark:text-gray-200">
              {formatCurrency(item.harga)}
            </span>
          </div>
          {item.catatan && (
            <p className="mt-2 flex items-start gap-1.5 break-words text-sm text-gray-600 dark:text-gray-400">
              <svg
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              {item.catatan}
            </p>
          )}
        </div>

        <button
          onClick={() => onRemove(item.menuId, item.levelPedas)}
          aria-label={`Hapus ${item.nama}`}
          className="-m-2 flex min-h-11 min-w-11 shrink-0 items-center justify-center p-2 text-gray-400 transition hover:scale-110 hover:text-primary active:scale-95 dark:text-gray-500 dark:hover:text-primary"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onUpdateQty(item.menuId, item.levelPedas, Math.max(1, item.qty - 1))}
            aria-label="Kurangi jumlah"
            className="flex min-h-11 min-w-11 items-center justify-center border border-gray-900 text-lg text-secondary transition hover:bg-secondary hover:text-white active:scale-95 dark:border-gray-100 dark:text-gray-100 dark:hover:bg-white dark:hover:text-secondary"
          >
            -
          </button>
          <span className="w-8 text-center font-heading font-bold text-secondary transition-colors dark:text-white">
            {item.qty}
          </span>
          <button
            onClick={() => onUpdateQty(item.menuId, item.levelPedas, item.qty + 1)}
            aria-label="Tambah jumlah"
            className="flex min-h-11 min-w-11 items-center justify-center border border-gray-900 text-lg text-secondary transition hover:bg-secondary hover:text-white active:scale-95 dark:border-gray-100 dark:text-gray-100 dark:hover:bg-white dark:hover:text-secondary"
          >
            +
          </button>
        </div>
        <p className="shrink-0 font-heading text-lg font-extrabold text-secondary dark:text-white">
          {formatCurrency(item.harga * item.qty)}
        </p>
      </div>
    </div>
  );
}
