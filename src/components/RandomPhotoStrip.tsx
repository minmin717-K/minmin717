import { Shuffle } from 'lucide-react';
import { RandomPhotoTile, StoryItem } from '../types/story';
import { formatShortDate } from '../utils/dateHelpers';
import { ResilientPhoto } from './ResilientPhoto';

interface RandomPhotoStripProps {
  tiles: RandomPhotoTile[];
  totalPhotoCount: number;
  onShuffle: () => void;
  onSelectStory: (story: StoryItem, initialPhotoIndex?: number) => void;
}

export function RandomPhotoStrip({
  tiles,
  totalPhotoCount,
  onShuffle,
  onSelectStory,
}: RandomPhotoStripProps) {
  return (
    <section aria-labelledby="random-strip-heading" className="px-5 sm:px-9 pt-3 pb-7 border-b border-[#EAE0CE]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2
            id="random-strip-heading"
            className="font-serif-diary text-lg sm:text-xl font-bold text-[#3A2F26] tracking-tight"
          >
            문득 꺼내 본 그날의 사진들
          </h2>
          <p className="text-xs sm:text-[13px] text-[#756556] mt-0.5">
            사진을 누르면 그날의 이야기와 날짜를 바로 읽을 수 있어요 · 전체 사진{' '}
            <span className="tabular-nums font-medium text-[#5A4636]">{totalPhotoCount}장</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onShuffle}
          disabled={totalPhotoCount === 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4EBDC] hover:bg-[#EBDEC8] active:scale-[0.98] text-[#4E3E31] border border-[#DFD1BA] text-[13px] font-medium transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B56547]"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>다른 사진 보기</span>
        </button>
      </div>

      {tiles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DDD0B9] bg-[#F8F3E8] py-10 px-4 text-center">
          <p className="text-sm text-[#756556]">
            아직 등록된 사진이 없어요. 상단의 <strong>새 이야기 쓰기</strong>로 첫 사진 추억을 남겨보세요.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {tiles.map((tile, idx) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => onSelectStory(tile.story, tile.photoIndex)}
              className={`group text-left bg-[#FFFDF8] p-2 pb-2.5 rounded-xl border border-[#E7DCC8] shadow-[0_3px_10px_rgba(74,59,48,0.06)] hover:shadow-[0_8px_18px_rgba(74,59,48,0.12)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B56547] ${
                idx === 4 ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#EFE7D8]">
                <ResilientPhoto
                  src={tile.photoUrl}
                  alt={`${formatShortDate(tile.story.date)} 기억 사진`}
                  fallbackLabel={formatShortDate(tile.story.date)}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="mt-2 px-0.5 flex items-center justify-between gap-2 text-[12px] text-[#756556]">
                <span className="tabular-nums font-medium text-[#4A3B30]">
                  {formatShortDate(tile.story.date)}
                </span>
                {tile.story.location ? (
                  <span className="truncate text-[#8C7B6B]">{tile.story.location}</span>
                ) : (
                  <span className="truncate text-[#8C7B6B]">이야기 보기</span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
