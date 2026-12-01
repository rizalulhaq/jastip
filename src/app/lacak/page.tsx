import { Suspense } from 'react';
import type { Metadata } from 'next';
import LacakClient from './LacakClient';

export const metadata: Metadata = {
  title: 'Lacak Pesanan',
  description:
    'Lacak status pesanan JASPREK secara real-time, dari diterima, sedang dimasak, hingga diantar ke tempatmu.',
};

export default function LacakPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-8">
          <div className="h-8 w-48 bg-gray-200 dark:bg-gray-800 rounded animate-pulse mb-6" />
          <div className="h-40 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse" />
        </div>
      }
    >
      <LacakClient />
    </Suspense>
  );
}
