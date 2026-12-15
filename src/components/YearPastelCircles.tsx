import { getPastelForYearIndex } from '../utils/dateHelpers';

interface YearPastelCirclesProps {
  years: number[];
  activeYear: number;
  storyCountByYear: Record<number, number>;
  onSelectYear: (year: number) => void;
}

export function YearPastelCircles({
  years,
  activeYear,
  storyCountByYear,
  onSelectYear,
}: YearPastelCirclesProps) {
  return (
    <aside aria-label="추억 연도 선택" className="flex flex-col">
      <div className="mb-4">
        <h2 className="font-serif-diary text-lg font-bold text-[#3A2F26]">
          연도별 책갈피
        </h2>
        <p className="text-xs text-[#756556] mt-0.5">
          이야기가 담긴 해만 모여 있어요
        </p>
      </div>

      {years.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DFD2BC] bg-[#F8F3E8] p-5 text-center text-xs text-[#756556]">
          아직 기록된 연도가 없습니다.
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-2 gap-3.5 sm:gap-4 justify-items-center lg:justify-items-start">
          {years.map((year, index) => {
            const palette = getPastelForYearIndex(index);
            const isSelected = year === activeYear;
            const count = storyCountByYear[year] ?? 0;

            return (
              <button
                key={year}
                type="button"
                onClick={() => onSelectYear(year)}
                aria-pressed={isSelected}
                aria-label={`${year}년 (${count}개의 이야기)`}
                style={{
                  backgroundColor: palette.bg,
                  color: palette.text,
                  borderColor: isSelected ? '#4A3B30' : palette.border,
                }}
                className={`group relative w-[78px] h-[78px] sm:w-[84px] sm:h-[84px] rounded-full border-2 flex flex-col items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B56547] ${
                  isSelected
                    ? 'scale-105 shadow-[0_6px_16px_rgba(74,59,48,0.18)] ring-2 ring-[#4A3B30]/25 ring-offset-2 ring-offset-[#FCF8EF]'
                    : 'hover:scale-105 shadow-[0_2px_6px_rgba(74,59,48,0.08)] opacity-90 hover:opacity-100'
                }`}
              >
                <span className="font-serif-diary text-base sm:text-[17px] font-bold tabular-nums leading-none">
                  {year}
                </span>
                <span className="text-[11px] mt-1 opacity-75 tabular-nums font-medium">
                  {count}편
                </span>
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
}
