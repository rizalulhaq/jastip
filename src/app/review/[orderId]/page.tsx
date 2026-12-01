import { Suspense } from 'react';
import type { Metadata } from 'next';
import ReviewClient from './ReviewClient';

export const metadata: Metadata = {
  title: 'Beri Rating',
  description:
    'Beri rating bintang dan ulasan untuk pesanan JASPREK kamu agar makin juara.',
};

export default function ReviewPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-8">
          <div className="h-8 w-48 bg-gray-200 dark:bg-gray-800 rounded animate-pulse mb-6" />
          <div className="h-40 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse" />
        </div>
      }
    >
      <ReviewClient />
    </Suspense>
  );
}
