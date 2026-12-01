'use client';

import { useState, useEffect } from 'react';

interface Warung {
  id: string;
  nama: string;
  slug: string;
}

interface MenuFilterProps {
  selectedWarung: string;
  onWarungChange: (warung: string) => void;
}

export default function MenuFilter({ selectedWarung, onWarungChange }: MenuFilterProps) {
  const [warungs, setWarungs] = useState<Warung[]>([]);

  useEffect(() => {
    fetch('/api/warung')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setWarungs(data.warung);
      })
      .catch(() => {});
  }, []);

  const options = [
    { value: 'all', label: 'Semua' },
    ...warungs.map((w) => ({ value: w.slug, label: w.nama.replace(/^Geprek\s*/i, '') })),
  ];

  return (
    <div className="flex gap-2 mb-8 flex-wrap" role="group" aria-label="Filter warung">
      {options.map((warung) => (
        <button
          key={warung.value}
          onClick={() => onWarungChange(warung.value)}
          aria-pressed={selectedWarung === warung.value}
          className={`min-h-11 px-4 py-2 rounded-full eyebrow transition ${
            selectedWarung === warung.value
              ? 'bg-secondary text-white dark:bg-white dark:text-secondary'
              : 'border border-gray-300 text-gray-600 hover:border-secondary hover:text-secondary dark:border-gray-700 dark:text-gray-300 dark:hover:border-gray-400 dark:hover:text-white'
          }`}
        >
          {warung.label}
        </button>
      ))}
    </div>
  );
}
