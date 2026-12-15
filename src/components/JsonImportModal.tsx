import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, FileJson, Upload, X } from 'lucide-react';
import { StoryItem } from '../types/story';
import { parseImportedStoriesJson } from '../utils/storage';

interface JsonImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (stories: StoryItem[], mode: 'merge' | 'replace') => void;
}

const EXAMPLE_JSON = `[
  {
    "date": "2019-05-12",
    "location": "경주 황리단길",
    "content": "따뜻한 햇살 아래 걷기 좋았던 오후의 기록.",
    "photos": [
      "https://example.com/my-photo.jpg"
    ]
  }
]`;

export function JsonImportModal({ isOpen, onClose, onImport }: JsonImportModalProps) {
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [jsonText, setJsonText] = useState('');
  const [showGuide, setShowGuide] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setJsonText('');
    setErrorMsg(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const parsed = parseImportedStoriesJson(text);
        onImport(parsed, importMode);
        onClose();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'JSON 파일을 읽지 못했어요.');
      }
    };
    reader.readAsText(file, 'utf-8');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePasteImport = () => {
    if (!jsonText.trim()) {
      setErrorMsg('JSON 파일을 선택하거나 아래 칸에 JSON 내용을 붙여넣어 주세요.');
      return;
    }
    try {
      const parsed = parseImportedStoriesJson(jsonText);
      onImport(parsed, importMode);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'JSON 형식을 확인해 주세요.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2A2018]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="json-import-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FCF8EF] border border-[#E4D8C3] shadow-2xl text-[#3A2F26]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE0CE]">
          <div className="flex items-center gap-2">
            <FileJson className="w-5 h-5 text-[#B56547]" />
            <h2 id="json-import-title" className="font-serif-diary text-lg font-bold">
              JSON 파일 불러오기
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-10 h-10 flex items-center justify-center rounded-xl text-[#6A5A4B] hover:bg-[#EFE7D7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[#6B5B4D] leading-relaxed">
            이전에 백업해 둔 <strong className="text-[#3A2F26]">.json</strong> 파일이나 카카오스토리
            데이터 파일을 불러와 앨범에 바로 채울 수 있어요.
          </p>

          {/* Merge vs Replace */}
          <div className="grid grid-cols-2 gap-2.5 p-1 rounded-xl bg-[#F2E9D8]">
            <button
              type="button"
              onClick={() => setImportMode('merge')}
              className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                importMode === 'merge'
                  ? 'bg-[#FFFDF8] text-[#3A2F26] shadow-sm'
                  : 'text-[#6B5B4D] hover:text-[#3A2F26]'
              }`}
            >
              기존 앨범에 합치기
            </button>
            <button
              type="button"
              onClick={() => setImportMode('replace')}
              className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                importMode === 'replace'
                  ? 'bg-[#FFFDF8] text-[#3A2F26] shadow-sm'
                  : 'text-[#6B5B4D] hover:text-[#3A2F26]'
              }`}
            >
              새로 덮어쓰기
            </button>
          </div>

          {/* File drop / upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-6 px-4 rounded-2xl border-2 border-dashed border-[#D6C6AC] hover:border-[#B56547] bg-[#F8F2E6] hover:bg-[#F3EBD9] transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-6 h-6 text-[#B56547]" />
              <span className="text-sm font-semibold text-[#3A2F26]">
                컴퓨터에서 JSON 파일 고르기
              </span>
              <span className="text-xs text-[#756556]">
                내보내기(백업)로 저장한 파일도 그대로 불러올 수 있어요
              </span>
            </button>
          </div>

          {/* Paste area */}
          <div>
            <label htmlFor="json-paste-area" className="block text-xs font-semibold text-[#5A4636] mb-1.5">
              또는 JSON 내용 직접 붙여넣기
            </label>
            <textarea
              id="json-paste-area"
              rows={4}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder='[{"date": "2020-05-05", "content": "오늘의 기억", "photos": []}]'
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD0B9] bg-[#FFFDF8] text-xs font-mono text-[#3A2F26] placeholder:text-[#A49585] focus:outline-none focus:border-[#B56547]"
            />
          </div>

          {/* Example toggle for beginners */}
          <div className="rounded-xl border border-[#E7DCC8] bg-[#F7F0E2] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-medium text-[#5A4636] hover:bg-[#EFE6D4] cursor-pointer"
            >
              <span>초보자를 위한 JSON 형식 예시 보기</span>
              {showGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showGuide && (
              <div className="px-4 pb-3 pt-1 border-t border-[#E7DCC8]">
                <pre className="text-[11px] font-mono text-[#4A3B30] overflow-x-auto leading-relaxed">
                  {EXAMPLE_JSON}
                </pre>
              </div>
            )}
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-[#A84036] bg-[#FBEEEC] border border-[#EBC6C2] rounded-xl px-3.5 py-2.5">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#756556] hover:bg-[#EFE7D7] cursor-pointer"
            >
              닫기
            </button>
            <button
              type="button"
              onClick={handlePasteImport}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#B56547] hover:bg-[#9E5438] cursor-pointer"
            >
              붙여넣은 내용 불러오기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
