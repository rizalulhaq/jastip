interface SkeletonProps {
  /** Kelas Tailwind untuk ukuran, mis. 'h-6 w-40' */
  className?: string;
}

/**
 * Blok loading shimmer gaya editorial.
 * Contoh: <Skeleton className="h-8 w-48" /> atau <Skeleton className="aspect-[4/3] w-full rounded-none" />
 */
export default function Skeleton({ className = '' }: SkeletonProps) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}

/** Skeleton baris teks (judul + 2 baris isi) */
export function SkeletonText({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`space-y-3 ${className}`}>
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  );
}
