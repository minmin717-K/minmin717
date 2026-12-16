import { useEffect, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Expand, MapPin, Pencil, Trash2, X } from 'lucide-react';
import { StoryItem } from '../types/story';
import { formatKoreanDate } from '../utils/dateHelpers';
import { ResilientPhoto } from './ResilientPhoto';

interface StoryDetailModalProps {
  story: StoryItem | null;
  initialPhotoIndex?: number;
  onClose: () => void;
  onEdit: (story: StoryItem) => void;
  onDelete: (storyId: string) => void;
  onJumpToDateInCalendar: (dateStr: string) => void;
  onZoomPhoto?: (story: StoryItem, photoIndex: number) => void;
}

export function StoryDetailModal({
  story,
  initialPhotoIndex = 0,
  onClose,
  onEdit,
  onDelete,
  onJumpToDateInCalendar,
  onZoomPhoto,
}: StoryDetailModalProps) {
  const [photoIdx, setPhotoIdx] = useState(initialPhotoIndex);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setPhotoIdx(initialPhotoIndex);
    setConfirmDelete(false);
  }, [story, initialPhotoIndex]);

  useEffect(() => {
    if (!story) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [story, onClose]);

  if (!story) return null;

  const photos = story.photos;
  const activePhoto = photos[photoIdx] ?? photos[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2A2018]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-modal-date"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FCF8EF] border border-[#E4D8C3] shadow-2xl text-[#3A2F26]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-[#FCF8EF]/95 backdrop-blur-sm border-b border-[#EAE0CE]">
          <div className="min-w-0">
            <h3
              id="story-modal-date"
              className="font-serif-diary text-base sm:text-lg font-bold text-[#3A2F26] truncate"
            >
              {formatKoreanDate(story.date)}
            </h3>
            {story.location && (
              <p className="flex items-center gap-1 text-xs text-[#756556] mt-0.5 truncate">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#B56547]" />
                <span>{story.location}</span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-10 h-10 flex items-center justify-center rounded-xl text-[#6A5A4B] hover:bg-[#EFE7D7] hover:text-[#3A2F26] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#B56547]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Photo viewer */}
        {photos.length > 0 && activePhoto && (
          <div className="relative bg-[#F3EBD9] border-b border-[#EAE0CE]">
            <button
              type="button"
              onClick={() => onZoomPhoto?.(story, photoIdx)}
              aria-label="사진 전체 화면으로 확대 보기"
              className="aspect-[4/3] w-full max-h-[420px] overflow-hidden flex items-center justify-center cursor-zoom-in block"
            >
              <ResilientPhoto
                src={activePhoto}
                alt={`${formatKoreanDate(story.date)} 사진`}
                className="w-full h-full object-contain bg-[#F1E8D7]"
              />
            </button>

            {onZoomPhoto && (
              <button
                type="button"
                onClick={() => onZoomPhoto(story, photoIdx)}
                className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2A2018]/75 hover:bg-[#2A2018] text-[#FCF8EF] text-xs font-medium cursor-pointer"
              >
                <Expand className="w-3.5 h-3.5" />
                <span>크게 보기</span>
              </button>
            )}

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setPhotoIdx((i) => (i - 1 + photos.length) % photos.length)}
                  aria-label="이전 사진"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FCF8EF]/90 hover:bg-white text-[#3A2F26] shadow-md flex items-center justify-center cursor-pointer transition-transform active:scale-95"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoIdx((i) => (i + 1) % photos.length)}
                  aria-label="다음 사진"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FCF8EF]/90 hover:bg-white text-[#3A2F26] shadow-md flex items-center justify-center cursor-pointer transition-transform active:scale-95"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#2A2018]/70 text-[#FCF8EF] text-xs tabular-nums">
                  {photoIdx + 1} / {photos.length}
                </div>
              </>
            )}
          </div>
        )}

        {/* Story prose */}
        <div className="px-5 sm:px-7 py-6">
          <p className="font-serif-diary text-[15px] sm:text-base leading-[1.85] text-[#3A2F26] whitespace-pre-wrap">
            {story.content || '사진으로 남긴 소중한 기억'}
          </p>

          {/* Actions */}
          <div className="mt-7 pt-4 border-t border-[#EAE0CE] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onJumpToDateInCalendar(story.date);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-medium text-[#5A4636] bg-[#F2E9D8] hover:bg-[#E7DAC3] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Calendar className="w-4 h-4" />
              <span>달력에서 이 날짜 보기</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(story)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-medium text-[#4E3E31] border border-[#DED0BA] hover:bg-[#F3EBD9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>수정</span>
              </button>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-medium text-[#A3483F] border border-[#E8CBC6] hover:bg-[#FAEDEB] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>삭제</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(story.id);
                      onClose();
                    }}
                    className="px-3.5 py-2 rounded-xl text-[13px] font-medium text-white bg-[#B54B41] hover:bg-[#9E3D34] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    정말 삭제하기
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-2 rounded-xl text-[13px] text-[#756556] hover:bg-[#EFE7D7] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    취소
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
