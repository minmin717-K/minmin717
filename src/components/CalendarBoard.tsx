import { ChevronLeft, ChevronRight, Expand, MapPin, PenLine, BookOpen } from 'lucide-react';
import { StoryItem } from '../types/story';
import {
  formatKoreanDate,
  getCalendarDays,
  getFirstMonthWithStory,
} from '../utils/dateHelpers';
import { ResilientPhoto } from './ResilientPhoto';

interface CalendarBoardProps {
  year: number;
  month: number; // 1-12
  selectedDate: string | null;
  stories: StoryItem[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (dateStr: string) => void;
  onOpenStoryModal: (story: StoryItem, photoIndex?: number) => void;
  onZoomPhoto: (story: StoryItem, photoIndex: number) => void;
  onAddStoryOnDate: (dateStr: string) => void;
  onJumpToMonth: (year: number, month: number) => void;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function CalendarBoard({
  year,
  month,
  selectedDate,
  stories,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  onOpenStoryModal,
  onZoomPhoto,
  onAddStoryOnDate,
  onJumpToMonth,
}: CalendarBoardProps) {
  const cells = getCalendarDays(year, month);

  // Group stories by YYYY-MM-DD for quick lookup
  const storiesByDate: Record<string, StoryItem[]> = {};
  for (const story of stories) {
    if (!storiesByDate[story.date]) {
      storiesByDate[story.date] = [];
    }
    storiesByDate[story.date].push(story);
  }

  const monthPrefix = `${year}-${String(month).padStart(2, '0')}-`;
  const monthStoriesCount = stories.filter((s) => s.date.startsWith(monthPrefix)).length;
  const yearHasAnyStories = stories.some((s) => Number(s.date.slice(0, 4)) === year);

  const selectedDayStories = selectedDate ? storiesByDate[selectedDate] ?? [] : [];

  return (
    <div className="flex-1 min-w-0">
      {/* Calendar Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#EAE0CE]">
        <div className="flex items-baseline gap-3">
          <h2 className="font-serif-diary text-2xl sm:text-[28px] font-bold text-[#3A2F26] tabular-nums tracking-tight">
            {year}년 {month}월
          </h2>
          <span className="text-xs sm:text-[13px] text-[#756556] tabular-nums">
            {monthStoriesCount > 0 ? `${monthStoriesCount}개의 기록` : '기록 없음'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {monthStoriesCount === 0 && yearHasAnyStories && (
            <button
              type="button"
              onClick={() => onJumpToMonth(year, getFirstMonthWithStory(stories, year))}
              className="px-3 py-2 rounded-xl text-xs font-medium text-[#5A4636] bg-[#F4EBDC] hover:bg-[#EBDEC8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {year}년 첫 기록 보기
            </button>
          )}
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="이전 달"
            className="w-10 h-10 rounded-xl border border-[#DFD2BC] bg-[#FFFDF8] hover:bg-[#F3EBD9] text-[#4E3E31] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#B56547]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            aria-label="다음 달"
            className="w-10 h-10 rounded-xl border border-[#DFD2BC] bg-[#FFFDF8] hover:bg-[#F3EBD9] text-[#4E3E31] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#B56547]"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Weekday Header */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2 text-center">
        {WEEKDAYS.map((day, idx) => (
          <div
            key={day}
            className={`text-xs font-medium py-1 ${
              idx === 0
                ? 'text-[#B55D58]'
                : idx === 6
                ? 'text-[#55748C]'
                : 'text-[#756556]'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {cells.map((cell, idx) => {
          if (!cell.dateStr || cell.dayNum === null) {
            return (
              <div
                key={`empty-${idx}`}
                className="min-h-[60px] sm:min-h-[78px] rounded-xl bg-[#F8F3E8]/55"
                aria-hidden="true"
              />
            );
          }

          const dateStr = cell.dateStr;
          const dayStories = storiesByDate[dateStr] ?? [];
          const hasStory = dayStories.length > 0;
          const firstPhoto = dayStories.find((s) => s.photos.length > 0)?.photos[0];
          const isSelected = selectedDate === dateStr;
          const dayOfWeek = idx % 7;

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onSelectDate(dateStr)}
              aria-label={`${formatKoreanDate(dateStr)}${
                hasStory ? `, 이야기 ${dayStories.length}개` : ''
              }`}
              aria-pressed={isSelected}
              className={`group relative min-h-[62px] sm:min-h-[80px] rounded-xl p-1.5 sm:p-2 flex flex-col justify-between text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B56547] ${
                isSelected
                  ? 'bg-[#F8EFE0] border-2 border-[#B56547] shadow-sm'
                  : hasStory
                  ? 'bg-[#FFFDF8] border border-[#DFD1BA] hover:border-[#B56547]/70 hover:bg-[#FBF6EB]'
                  : 'bg-[#FBF8F1] border border-[#EFE6D6] hover:border-[#DFD1BA] hover:bg-[#F7F1E4]'
              }`}
            >
              <div className="flex items-start justify-between w-full">
                <span
                  className={`text-xs sm:text-[13px] tabular-nums leading-none ${
                    hasStory ? 'font-bold' : 'font-medium'
                  } ${
                    dayOfWeek === 0
                      ? 'text-[#B55D58]'
                      : dayOfWeek === 6
                      ? 'text-[#55748C]'
                      : 'text-[#3A2F26]'
                  }`}
                >
                  {cell.dayNum}
                </span>

                {hasStory && dayStories.length > 1 && (
                  <span className="text-[10px] font-semibold text-[#B56547] tabular-nums leading-none">
                    {dayStories.length}
                  </span>
                )}
              </div>

              {/* Story thumbnail or note dot indicator */}
              {hasStory && (
                <div className="mt-1 w-full flex items-end justify-end">
                  {firstPhoto ? (
                    <div className="w-full h-7 sm:h-9 rounded-md overflow-hidden border border-[#E5D9C3] bg-[#EFE6D6]">
                      <ResilientPhoto
                        src={firstPhoto}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 px-1 py-0.5 text-[10px] text-[#9E5438]">
                      <span className="w-2 h-2 rounded-full bg-[#B56547] inline-block shrink-0" />
                      <span className="hidden sm:inline truncate">글</span>
                    </div>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Stories Panel */}
      <div className="mt-7 pt-6 border-t border-[#EAE0CE]">
        {selectedDate ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#B56547] shrink-0" />
                <h3 className="font-serif-diary text-base sm:text-lg font-bold text-[#3A2F26]">
                  {formatKoreanDate(selectedDate)}의 이야기
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onAddStoryOnDate(selectedDate)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#4E3E31] bg-[#F4EBDC] hover:bg-[#EBDEC8] border border-[#DFD1BA] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <PenLine className="w-3.5 h-3.5" />
                <span>이 날에 글 추가하기</span>
              </button>
            </div>

            {selectedDayStories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DFD2BC] bg-[#F9F4EA] py-8 px-4 text-center">
                <p className="text-sm text-[#756556]">
                  이 날짜에는 아직 남겨진 이야기가 없어요.
                </p>
                <button
                  type="button"
                  onClick={() => onAddStoryOnDate(selectedDate)}
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-white bg-[#B56547] hover:bg-[#9E5438] transition-colors cursor-pointer"
                >
                  <PenLine className="w-3.5 h-3.5" />
                  <span>첫 이야기 남기기</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {selectedDayStories.map((story) => (
                  <article
                    key={story.id}
                    className="rounded-2xl bg-[#FFFDF8] border border-[#E6DBC7] p-4 sm:p-5 shadow-[0_2px_10px_rgba(74,59,48,0.04)] space-y-4"
                  >
                    {/* Story Header / Location + Prose */}
                    <div>
                      {story.location && (
                        <div className="flex items-center gap-1.5 text-xs text-[#756556] mb-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#B56547] shrink-0" />
                          <span>{story.location}</span>
                          {story.photos.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">사진 {story.photos.length}장</span>
                            </>
                          )}
                        </div>
                      )}
                      <p className="font-serif-diary text-[15px] leading-[1.8] text-[#3A2F26] whitespace-pre-wrap">
                        {story.content || '사진으로 남긴 소중한 기억'}
                      </p>
                    </div>

                    {/* Photos: tap any photo to view zoomed in fullscreen lightbox */}
                    {story.photos.length === 1 && (
                      <button
                        type="button"
                        onClick={() => onZoomPhoto(story, 0)}
                        aria-label="사진 크게 확대 보기"
                        className="relative w-full sm:w-80 aspect-[4/3] rounded-xl overflow-hidden bg-[#EFE6D6] border border-[#E5D9C3] cursor-zoom-in group block focus-visible:outline-2 focus-visible:outline-[#B56547]"
                      >
                        <ResilientPhoto
                          src={story.photos[0]}
                          alt={`${formatKoreanDate(story.date)} 사진`}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                        />
                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2A2018]/70 text-white text-[11px] font-medium">
                          <Expand className="w-3 h-3" />
                          <span>확대 보기</span>
                        </span>
                      </button>
                    )}

                    {story.photos.length > 1 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                        {story.photos.map((photoUrl, photoIdx) => (
                          <button
                            key={`${story.id}-p-${photoIdx}`}
                            type="button"
                            onClick={() => onZoomPhoto(story, photoIdx)}
                            aria-label={`${photoIdx + 1}번째 사진 크게 확대 보기`}
                            className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#EFE6D6] border border-[#E5D9C3] cursor-zoom-in group focus-visible:outline-2 focus-visible:outline-[#B56547]"
                          >
                            <ResilientPhoto
                              src={photoUrl}
                              alt={`${formatKoreanDate(story.date)} 사진 ${photoIdx + 1}`}
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                            />
                            <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-md bg-[#2A2018]/65 text-white flex items-center justify-center opacity-85 group-hover:opacity-100">
                              <Expand className="w-3 h-3" />
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="pt-1 flex items-center justify-between gap-2 text-xs">
                      {story.photos.length > 0 ? (
                        <span className="text-[#8C7B6B]">사진을 누르면 크게 확대돼요</span>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenStoryModal(story, 0)}
                        className="font-medium text-[#B56547] hover:text-[#8E4930] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        글 상세 · 수정 / 삭제
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#F8F3E8] border border-[#EAE0CE] py-6 px-4 text-center text-sm text-[#756556]">
            달력에서 날짜를 누르면 그날의 사진과 이야기를 한눈에 볼 수 있어요.
          </div>
        )}
      </div>
    </div>
  );
}
