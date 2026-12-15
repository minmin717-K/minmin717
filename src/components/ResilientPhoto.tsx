import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { resolvePhotoUrl } from '../data/sampleStories';

interface ResilientPhotoProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientPhoto({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel = '추억 사진',
}: ResilientPhotoProps) {
  const [hasError, setHasError] = useState(false);
  const resolvedSrc = resolvePhotoUrl(src);

  if (hasError || !resolvedSrc) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#EFE6D6] text-[#7D6E60] p-3 text-center">
        <ImageOff className="w-5 h-5 mb-1.5 opacity-70" />
        <span className="text-[11px] font-medium leading-tight line-clamp-2">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
