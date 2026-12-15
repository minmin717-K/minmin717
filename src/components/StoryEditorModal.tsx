import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Link as LinkIcon, Trash2, Upload, X } from 'lucide-react';
import { StoryItem } from '../types/story';
import { compressImageFileToDataUrl } from '../utils/storage';
import { ResilientPhoto } from './ResilientPhoto';

interface StoryEditorModalProps {
  isOpen: boolean;
  editingStory: StoryItem | null;
  defaultDate: string;
  onClose: () => void;
  onSave: (story: StoryItem) => Promise<void> | void;
}

const MAX_PHOTOS = 10;
const MAX_TOTAL_PHOTOS_CHARS = 900000;

export function StoryEditorModal({
  isOpen,
  editingStory,
  defaultDate,
  onClose,
  onSave,
}: StoryEditorModalProps) {
  const [date, setDate] = useState(defaultDate);
  const [location, setLocation] = useState('');
  const [content, setContent] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingStory) {
      setDate(editingStory.date);
      setLocation(editingStory.location ?? '');
      setContent(editingStory.content);
      setPhotos(editingStory.photos);
    } else {
      setDate(defaultDate || new Date().toISOString().slice(0, 10));
      setLocation('');
      setContent('');
      setPhotos([]);
    }
    setUrlInput('');
    setIsSaving(false);
    setErrorMsg(null);
  }, [isOpen, editingStory, defaultDate]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = MAX_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setErrorMsg(`한 이야기에 사진은 최대 ${MAX_PHOTOS}장까지 올릴 수 있어요.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    setErrorMsg(null);
    try {
      const converted: string[] = [];
      for (const file of Array.from(files).slice(0, remainingSlots)) {
        if (!file.type.startsWith('image/')) continue;
        const dataUrl = await compressImageFileToDataUrl(file);
        converted.push(dataUrl);
      }
      if (converted.length === 0) {
        setErrorMsg('이미지 파일(JPG, PNG, WEBP 등)만 추가할 수 있어요.');
      } else {
        setPhotos((prev) => [...prev, ...converted].slice(0, MAX_PHOTOS));
        if (files.length > remainingSlots) {
          setErrorMsg(`최대 ${MAX_PHOTOS}장까지만 반영되었어요.`);
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '사진을 불러오는 중 문제가 생겼어요.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddUrl = () => {
    if (photos.length >= MAX_PHOTOS) {
      setErrorMsg(`한 이야기에 사진은 최대 ${MAX_PHOTOS}장까지 올릴 수 있어요.`);
      return;
    }
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('/')) {
      setErrorMsg('올바른 이미지 주소(http:// 또는 https://로 시작)를 입력해 주세요.');
      return;
    }
    setPhotos((prev) => [...prev, trimmed]);
    setUrlInput('');
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      setErrorMsg('날짜를 선택해 주세요.');
      return;
    }
    if (!content.trim() && photos.length === 0) {
      setErrorMsg('이야기 글이나 사진 중 최소 하나는 넣어 주세요.');
      return;
    }

    const totalPhotoChars = photos.reduce((sum, p) => sum + p.length, 0);
    if (totalPhotoChars > MAX_TOTAL_PHOTOS_CHARS) {
      setErrorMsg('한 글에 담긴 사진 전체 용량이 너무 커서 저장할 수 없어요. 사진 수를 조금 줄여주세요.');
      return;
    }

    const story: StoryItem = {
      id: editingStory?.id ?? `story-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date,
      location: location.trim().slice(0, 120) || undefined,
      content: content.trim().slice(0, 5000),
      photos: photos.slice(0, MAX_PHOTOS),
      createdAt: editingStory?.createdAt ?? new Date().toISOString(),
    };

    setIsSaving(true);
    setErrorMsg(null);
    try {
      await onSave(story);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : '저장하는 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.'
      );
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2A2018]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-modal-title"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#FCF8EF] border border-[#E4D8C3] shadow-2xl text-[#3A2F26]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FCF8EF]/95 backdrop-blur-sm border-b border-[#EAE0CE]">
          <h2 id="editor-modal-title" className="font-serif-diary text-lg font-bold">
            {editingStory ? '이야기 고쳐 쓰기' : '새 이야기 · 사진 추가하기'}
          </h2>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="닫기"
            className="w-10 h-10 flex items-center justify-center rounded-xl text-[#6A5A4B] hover:bg-[#EFE7D7] cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="story-date" className="block text-xs font-semibold text-[#5A4636] mb-1.5">
                날짜 선택
              </label>
              <input
                id="story-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD0B9] bg-[#FFFDF8] text-sm text-[#3A2F26] focus:outline-none focus:border-[#B56547]"
              />
            </div>

            <div>
              <label htmlFor="story-location" className="block text-xs font-semibold text-[#5A4636] mb-1.5">
                장소 (선택)
              </label>
              <input
                id="story-location"
                type="text"
                maxLength={120}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="예: 여의도 한강공원, 동네 카페"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD0B9] bg-[#FFFDF8] text-sm text-[#3A2F26] placeholder:text-[#A49585] focus:outline-none focus:border-[#B56547]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="story-content" className="block text-xs font-semibold text-[#5A4636] mb-1.5">
              그날의 이야기
            </label>
            <textarea
              id="story-content"
              rows={5}
              maxLength={5000}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="카카오스토리에 남겼던 따뜻한 문장이나 오늘의 소소한 기억을 자유롭게 적어보세요..."
              className="w-full px-4 py-3 rounded-xl border border-[#DDD0B9] bg-[#FFFDF8] font-serif-diary text-[15px] leading-relaxed text-[#3A2F26] placeholder:text-[#A49585] focus:outline-none focus:border-[#B56547]"
            />
          </div>

          {/* Photo adding area */}
          <div className="rounded-2xl bg-[#F6EFE2] border border-[#E6DAC5] p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#5A4636] flex items-center gap-1.5">
                <ImagePlus className="w-4 h-4 text-[#B56547]" />
                <span>사진 올리기 (최대 {MAX_PHOTOS}장)</span>
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
                id="story-photo-upload"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || photos.length >= MAX_PHOTOS}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#FFFDF8] hover:bg-[#EFE6D5] text-[#4E3E31] border border-[#D8C9B0] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploading ? '사진 정리 중...' : '내 기기에서 사진 고르기'}</span>
              </button>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="w-3.5 h-3.5 text-[#948474] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddUrl();
                    }
                  }}
                  placeholder="또는 사진 주소(URL) 붙여넣기..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#DDD0B9] bg-[#FFFDF8] text-xs text-[#3A2F26] placeholder:text-[#A49585] focus:outline-none focus:border-[#B56547]"
                />
              </div>
              <button
                type="button"
                onClick={handleAddUrl}
                disabled={photos.length >= MAX_PHOTOS}
                className="px-3.5 py-2 rounded-xl text-xs font-medium bg-[#E9DEC9] hover:bg-[#DFD0B5] text-[#4A3B30] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                주소 추가
              </button>
            </div>

            {photos.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-1">
                {photos.map((photoUrl, idx) => (
                  <div
                    key={`${idx}-${photoUrl.slice(0, 24)}`}
                    className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[#DDD0B9] bg-[#EFE6D6] group"
                  >
                    <ResilientPhoto src={photoUrl} alt={`업로드 사진 ${idx + 1}`} />
                    <button
                      type="button"
                      onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="사진 제거"
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-[#2A2018]/75 text-white flex items-center justify-center opacity-90 hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-[#A84036] bg-[#FBEEEC] border border-[#EBC6C2] rounded-xl px-3.5 py-2.5">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#756556] hover:bg-[#EFE7D7] transition-colors cursor-pointer disabled:opacity-45"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSaving || isUploading}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#B56547] hover:bg-[#9E5438] transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSaving ? '저장 중...' : editingStory ? '수정한 내용 저장' : '앨범에 기록하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
