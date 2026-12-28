import { useState } from 'react';

interface BrandImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
  accent?: 'orange' | 'blue' | 'purple' | 'green';
}

export function BrandImage({
  src,
  alt,
  fallbackLabel,
  className = '',
  accent = 'orange',
}: BrandImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    const bgClass =
      accent === 'blue'
        ? 'bg-sky-50 text-sky-800 border-sky-200'
        : accent === 'purple'
          ? 'bg-purple-50 text-purple-900 border-purple-200'
          : accent === 'green'
            ? 'bg-lime-50 text-green-900 border-green-200'
            : 'bg-orange-50 text-orange-800 border-orange-200';
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center rounded-xl border font-semibold tracking-tight select-none ${bgClass} ${className}`}
      >
        <span className="px-2 text-center text-xs">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
