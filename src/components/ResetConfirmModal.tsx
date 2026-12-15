import { RotateCcw, X } from 'lucide-react';

interface ResetConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ResetConfirmModal({ isOpen, onClose, onConfirm }: ResetConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2A2018]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-confirm-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#FCF8EF] border border-[#E4D8C3] shadow-2xl p-6 text-[#3A2F26]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FAEDEB] text-[#A3483F] flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4" />
            </div>
            <h2 id="reset-confirm-title" className="font-serif-diary text-lg font-bold">
              샘플 데이터로 초기화할까요?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-9 h-9 flex items-center justify-center rounded-xl text-[#6A5A4B] hover:bg-[#EFE7D7] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#6B5B4D] leading-relaxed mb-6">
          직접 추가한 글과 사진이 사라지고, 처음 제공된 카카오스토리 샘플 이야기들로 되돌아갑니다.
          필요하다면 먼저 <strong>내보내기(백업)</strong>를 눌러 저장해 주세요.
        </p>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#756556] hover:bg-[#EFE7D7] cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#B54B41] hover:bg-[#9E3D34] cursor-pointer"
          >
            초기화하기
          </button>
        </div>
      </div>
    </div>
  );
}
