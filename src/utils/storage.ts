import { LEGACY_SAMPLE_IDS } from '../data/sampleStories';
import { StoryItem } from '../types/story';

const STORAGE_KEY = 'kakaostory_web_album_v1';

export function loadStoriesFromStorage(): StoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    let items: StoryItem[] = [];
    if (Array.isArray(parsed)) {
      items = normalizeStories(parsed);
    } else if (parsed && Array.isArray(parsed.stories)) {
      items = normalizeStories(parsed.stories);
    }
    const userOnly = items.filter((item) => !LEGACY_SAMPLE_IDS.has(item.id));
    if (userOnly.length !== items.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userOnly));
    }
    return userOnly;
  } catch {
    return [];
  }
}

export function saveStoriesToStorage(stories: StoryItem[]): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stories));
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'QuotaExceededError'
        ? '브라우저 저장 공간이 부족합니다. 기존 데이터를 JSON으로 백업한 뒤 사진 용량을 줄여주세요.'
        : '저장에 실패했습니다.';
    return { ok: false, error: message };
  }
}

export function resetToSampleStories(): StoryItem[] {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  return [];
}

function normalizeDateString(input: unknown): string {
  if (typeof input !== 'string' || !input.trim()) {
    return new Date().toISOString().slice(0, 10);
  }
  const trimmed = input.trim();
  // Match YYYY-MM-DD or YYYY.MM.DD or YYYY/MM/DD
  const match = trimmed.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (match) {
    const y = match[1];
    const m = match[2].padStart(2, '0');
    const d = match[3].padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

/**
 * Accepts our native StoryItem[] format as well as common KakaoStory export structures.
 */
export function parseImportedStoriesJson(rawJsonText: string): StoryItem[] {
  const parsed = JSON.parse(rawJsonText);
  let rawList: unknown[] = [];

  if (Array.isArray(parsed)) {
    rawList = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.stories)) rawList = obj.stories;
    else if (Array.isArray(obj.posts)) rawList = obj.posts;
    else if (Array.isArray(obj.items)) rawList = obj.items;
    else if (Array.isArray(obj.data)) rawList = obj.data;
  }

  if (rawList.length === 0) {
    throw new Error('유효한 스토리 목록을 찾지 못했습니다. JSON 형식을 확인해 주세요.');
  }

  const normalized = normalizeStories(rawList);
  if (normalized.length === 0) {
    throw new Error('불러올 수 있는 스토리 항목이 없습니다.');
  }

  return normalized;
}

function normalizeStories(rawList: unknown[]): StoryItem[] {
  const result: StoryItem[] = [];

  rawList.forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const obj = item as Record<string, unknown>;

    const rawDate = obj.date ?? obj.createdAt ?? obj.created_at ?? obj.writtenAt;
    const date = normalizeDateString(rawDate);

    const rawContent = obj.content ?? obj.text ?? obj.body ?? obj.message ?? '';
    const content = typeof rawContent === 'string' ? rawContent : String(rawContent || '');

    let photos: string[] = [];
    if (Array.isArray(obj.photos)) {
      photos = obj.photos.filter((p): p is string => typeof p === 'string' && p.trim().length > 0);
    } else if (Array.isArray(obj.images)) {
      photos = obj.images.filter((p): p is string => typeof p === 'string' && p.trim().length > 0);
    } else if (Array.isArray(obj.media)) {
      photos = obj.media
        .map((m) => {
          if (typeof m === 'string') return m;
          if (m && typeof m === 'object') {
            const mediaObj = m as Record<string, unknown>;
            return (
              (typeof mediaObj.url === 'string' && mediaObj.url) ||
              (typeof mediaObj.origin_url === 'string' && mediaObj.origin_url) ||
              (typeof mediaObj.src === 'string' && mediaObj.src) ||
              ''
            );
          }
          return '';
        })
        .filter((s) => s.length > 0);
    } else if (typeof obj.photo === 'string' && obj.photo.trim()) {
      photos = [obj.photo.trim()];
    }

    if (!content.trim() && photos.length === 0) {
      return;
    }

    const location =
      typeof obj.location === 'string' && obj.location.trim()
        ? obj.location.trim()
        : undefined;

    result.push({
      id:
        typeof obj.id === 'string' && obj.id.trim()
          ? obj.id.trim()
          : `story-${date}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      date,
      content: content.trim(),
      photos,
      location,
      createdAt:
        typeof obj.createdAt === 'string' && obj.createdAt.trim()
          ? obj.createdAt
          : `${date}T12:00:00.000Z`,
    });
  });

  return result.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Compresses an uploaded image file cleanly using Canvas so beginners can store
 * dozens of phone photos safely inside browser localStorage.
 */
export function compressImageFileToDataUrl(file: File, maxDimension = 760): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('이미지 파일을 읽을 수 없습니다.'));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('잘못된 이미지 형식입니다.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('이미지를 불러오지 못했습니다.'));
      img.onload = () => {
        const renderAt = (maxDim: number, quality: number): string => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return dataUrl;
          ctx.drawImage(img, 0, 0, width, height);
          return canvas.toDataURL('image/jpeg', quality);
        };

        let result = renderAt(maxDimension, 0.68);
        if (result.length > 85000) {
          result = renderAt(600, 0.58);
        }
        if (result.length > 85000) {
          result = renderAt(460, 0.50);
        }
        resolve(result);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function downloadStoriesAsJson(stories: StoryItem[]) {
  const payload = {
    albumTitle: '나의 카카오스토리 웹앨범',
    exportedAt: new Date().toISOString(),
    count: stories.length,
    stories,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `kakaostory-album-backup-${today}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
