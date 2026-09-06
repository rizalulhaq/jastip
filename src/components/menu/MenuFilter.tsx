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
