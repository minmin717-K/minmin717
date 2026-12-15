import { StoryItem, YearPastelStyle } from '../types/story';

export const YEAR_PASTEL_PALETTE: YearPastelStyle[] = [
  {
    name: '파스텔 핑크',
    bg: '#F4D8DC',
    text: '#5A353A',
    border: '#E5BEC4',
  },
  {
    name: '파스텔 피치',
    bg: '#F7E0CC',
    text: '#5C3F28',
    border: '#E6C6AA',
  },
  {
    name: '파스텔 민트',
    bg: '#D6E9DD',
    text: '#2B4A38',
    border: '#B9D6C4',
  },
  {
    name: '버터 옐로우',
    bg: '#F6EAC2',
    text: '#564920',
    border: '#E3D19B',
  },
  {
    name: '파스텔 라벤더',
    bg: '#E3DDF1',
    text: '#40365A',
    border: '#C9C0E0',
  },
  {
    name: '스카이 블루',
    bg: '#D5E7F2',
    text: '#2A4558',
    border: '#B8D2E3',
  },
];

export function getPastelForYearIndex(index: number): YearPastelStyle {
  return YEAR_PASTEL_PALETTE[index % YEAR_PASTEL_PALETTE.length];
}

export function extractYearsWithStories(stories: StoryItem[]): number[] {
  const yearSet = new Set<number>();
  for (const story of stories) {
    const year = Number(story.date.slice(0, 4));
    if (!Number.isNaN(year) && year > 1900) {
      yearSet.add(year);
    }
  }
  return Array.from(yearSet).sort((a, b) => a - b);
}

/**
 * Finds the first month (1-12) in the given year that has at least one story.
 */
export function getFirstMonthWithStory(stories: StoryItem[], year: number): number {
  const months = stories
    .filter((s) => Number(s.date.slice(0, 4)) === year)
    .map((s) => Number(s.date.slice(5, 7)))
    .filter((m) => !Number.isNaN(m) && m >= 1 && m <= 12)
    .sort((a, b) => a - b);

  return months.length > 0 ? months[0] : 1;
}

/**
 * Finds the first day string (YYYY-MM-DD) in a given year/month that has a story.
 */
export function getFirstStoryDateInMonth(
  stories: StoryItem[],
  year: number,
  month: number
): string | null {
  const prefix = `${year}-${String(month).padStart(2, '0')}-`;
  const matching = stories
    .filter((s) => s.date.startsWith(prefix))
    .sort((a, b) => a.date.localeCompare(b.date));
  return matching.length > 0 ? matching[0].date : null;
}

export function formatKoreanDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  const d = new Date(year, month - 1, day);
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  const weekday = Number.isNaN(d.getDay()) ? '' : ` (${weekdays[d.getDay()]})`;
  return `${year}년 ${month}월 ${day}일${weekday}`;
}

export function formatShortDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[0]}.${parts[1]}.${parts[2]}`;
}

export function getCalendarDays(year: number, month: number): Array<{
  dateStr: string | null;
  dayNum: number | null;
}> {
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay(); // 0 (Sun) - 6 (Sat)
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: Array<{ dateStr: string | null; dayNum: number | null }> = [];

  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push({ dateStr: null, dayNum: null });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push({ dateStr, dayNum: day });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ dateStr: null, dayNum: null });
  }

  return cells;
}
