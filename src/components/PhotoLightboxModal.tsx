import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { formatKoreanDate } from '../utils/dateHelpers';
import { ResilientPhoto } from './ResilientPhoto';

interface PhotoLightboxModalProps {
  photos: string[];
  initialIndex: number;
  isOpen: boolean;
  dateLabel?: string;
  caption?: string;
  onClose: () => void;
}

export function PhotoLightboxModal({
  photos,
  initialIndex,
  isOpen,
  dateLabel,
  caption,
  onClose,
}: PhotoLightboxModalProps) {
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setIndex(Math.min(Math.max(0, initialIndex), Math.max(0, photos.length - 1)));
    setZoomed(false);
  }, [isOpen, initialIndex, photos.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && photos.length > 1) {
        setZoomed(false);
        setIndex((i) => (i - 1 + photos.length) % photos.length);
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        setZoomed(false);
        setIndex((i) => (i + 1) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, photos.length, onClose]);

  if (!isOpen || photos.length === 0) return null;

  const activePhoto = photos[index] ?? photos[0];
  const hasMultiple = photos.length > 1;

  const goPrev = () => {
    setZoomed(false);
    setIndex((i) => (i - 1 + photos.length) % photos.length);
  };

  const goNext = () => {
    setZoomed(false);
    setIndex((i) => (i + 1) % photos.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoomed) return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (zoomed || touchStartX.current === null || !hasMultiple) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) > 45) {
      if (diff > 0) goPrev();
      else goNext();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/95 flex flex-col justify-between select-none"
      role="dialog"
      aria-modal="true"
      aria-label="사진 확대 보기"
      onClick={onClose}
    >
      {/* Top Controls */}
      <div
        className="flex items-center justify-between px-4 sm:px-6 py-3.5 text-white/90 bg-gradient-to-b from-black/70 to-transparent"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 min-w-0">
          {hasMultiple && (
            <span className="text-sm font-medium tabular-nums text-white/90">
              {index + 1} / {photos.length}
            </span>
          )}
          {dateLabel && (
            <span className="text-xs sm:text-sm text-white/75 truncate">
              {formatKoreanDate(dateLabel)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? '화면 크기에 맞추기' : '사진 확대하기'}
            className="h-11 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
            <span>{zoomed ? '축소' : '확대'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Photo Viewport */}
      <div
        className={`relative flex-1 flex items-center justify-center p-2 sm:p-6 ${
          zoomed ? 'overflow-auto' : 'overflow-hidden'
        }`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          onClick={() => setZoomed((z) => !z)}
          className={`transition-transform duration-200 cursor-zoom-in ${
            zoomed
              ? 'w-[165vw] sm:w-[130vw] max-w-none cursor-zoom-out'
              : 'w-full h-full flex items-center justify-center'
          }`}
        >
          <ResilientPhoto
            src={activePhoto}
            alt={caption ? `${caption} 확대 사진` : '확대 사진'}
            className={
              zoomed
                ? 'w-full h-auto object-contain rounded-md'
                : 'max-w-full max-h-[78vh] w-auto h-auto object-contain rounded-lg shadow-2xl'
            }
          />
        </div>

        {hasMultiple && !zoomed && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="이전 사진"
              className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="다음 사진"
              className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      {/* Bottom Caption & Dots */}
      <div
        className="px-4 sm:px-6 py-4 bg-gradient-to-t from-black/80 to-transparent text-center text-white/85"
        onClick={(e) => e.stopPropagation()}
      >
        {caption && (
          <p className="text-xs sm:text-sm text-white/90 line-clamp-2 max-w-2xl mx-auto mb-2">
            {caption}
          </p>
        )}
        {hasMultiple && (
          <div className="flex items-center justify-center gap-1.5 pt-1">
            {photos.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setIndex(idx);
                }}
                aria-label={`${idx + 1}번째 사진 보기`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === index ? 'w-5 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
