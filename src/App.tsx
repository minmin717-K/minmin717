import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { Cloud, CloudOff, LogIn, LogOut, Sparkles } from 'lucide-react';
import { CalendarBoard } from './components/CalendarBoard';
import { JsonImportModal } from './components/JsonImportModal';
import { RandomPhotoStrip } from './components/RandomPhotoStrip';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { RingBinderTop } from './components/RingBinderTop';
import { StoryDetailModal } from './components/StoryDetailModal';
import { StoryEditorModal } from './components/StoryEditorModal';
import { YearPastelCircles } from './components/YearPastelCircles';
import { SAMPLE_STORIES } from './data/sampleStories';
import { auth, googleProvider } from './firebase';
import { RandomPhotoTile, StoryItem } from './types/story';
import {
  createCloudStory,
  deleteCloudStory,
  subscribeUserStories,
  syncStoriesBatchToCloud,
  updateCloudStory,
} from './utils/cloudStories';
import {
  extractYearsWithStories,
  getFirstMonthWithStory,
  getFirstStoryDateInMonth,
} from './utils/dateHelpers';
import {
  downloadStoriesAsJson,
  loadStoriesFromStorage,
  resetToSampleStories,
  saveStoriesToStorage,
} from './utils/storage';

function pickRandomPhotoTiles(stories: StoryItem[], count = 5): RandomPhotoTile[] {
  const pool: RandomPhotoTile[] = [];
  for (const story of stories) {
    story.photos.forEach((photoUrl, photoIndex) => {
      if (photoUrl) {
        pool.push({
          id: `${story.id}-${photoIndex}`,
          photoUrl,
          story,
          photoIndex,
        });
      }
    });
  }

  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

export default function App() {
  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Stories state (switches seamlessly between localStorage preview and Firestore live sync)
  const [stories, setStories] = useState<StoryItem[]>(() => loadStoriesFromStorage());

  // Subscribe to Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setAuthError(null);
      if (!nextUser) {
        setStories(loadStoriesFromStorage());
        setCloudLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  // Subscribe to Firestore stories when signed in
  useEffect(() => {
    if (!authReady || !user) return;
    setCloudLoading(true);
    const unsubscribe = subscribeUserStories(
      user.uid,
      (cloudItems) => {
        setStories(cloudItems);
        setCloudLoading(false);
      },
      (err) => {
        setCloudLoading(false);
        setAuthError(
          err.message.includes('permission') || err.message.includes('Missing')
            ? '클라우드 접근 권한을 확인하는 중 문제가 발생했어요. 다시 로그인해 주세요.'
            : '클라우드 데이터를 불러오지 못했어요.'
        );
      }
    );
    return unsubscribe;
  }, [authReady, user]);

  const yearsWithStories = useMemo(() => extractYearsWithStories(stories), [stories]);

  const storyCountByYear = useMemo(() => {
    const map: Record<number, number> = {};
    for (const s of stories) {
      const y = Number(s.date.slice(0, 4));
      if (!Number.isNaN(y)) {
        map[y] = (map[y] ?? 0) + 1;
      }
    }
    return map;
  }, [stories]);

  const initialYear = yearsWithStories[0] ?? new Date().getFullYear();
  const initialMonth = getFirstMonthWithStory(stories, initialYear);
  const initialDate = getFirstStoryDateInMonth(stories, initialYear, initialMonth);

  const [calendarYear, setCalendarYear] = useState<number>(initialYear);
  const [calendarMonth, setCalendarMonth] = useState<number>(initialMonth);
  const [selectedDate, setSelectedDate] = useState<string | null>(initialDate);

  // Top strip random photos
  const [randomTiles, setRandomTiles] = useState<RandomPhotoTile[]>(() =>
    pickRandomPhotoTiles(stories, 5)
  );

  // Refresh random tiles when story collection changes (e.g. cloud sync completes or edits occur)
  const storiesFingerprint = useMemo(
    () => stories.map((s) => `${s.id}:${s.photos.length}:${s.date}`).join('|'),
    [stories]
  );

  useEffect(() => {
    setRandomTiles(pickRandomPhotoTiles(stories, 5));
  }, [storiesFingerprint]);

  // Keep calendar pointing to a valid year with stories when cloud stories arrive
  useEffect(() => {
    if (yearsWithStories.length > 0 && !yearsWithStories.includes(calendarYear)) {
      const firstYear = yearsWithStories[0];
      const firstMonth = getFirstMonthWithStory(stories, firstYear);
      setCalendarYear(firstYear);
      setCalendarMonth(firstMonth);
      setSelectedDate(getFirstStoryDateInMonth(stories, firstYear, firstMonth));
    }
  }, [yearsWithStories]);

  // Modals
  const [activeStoryModal, setActiveStoryModal] = useState<{
    story: StoryItem;
    photoIndex: number;
  } | null>(null);
  const [editorState, setEditorState] = useState<{
    isOpen: boolean;
    editingStory: StoryItem | null;
    defaultDate: string;
  }>({
    isOpen: false,
    editingStory: null,
    defaultDate: new Date().toISOString().slice(0, 10),
  });
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const totalPhotoCount = useMemo(
    () => stories.reduce((sum, s) => sum + s.photos.length, 0),
    [stories]
  );

  const handleShufflePhotos = () => {
    setRandomTiles(pickRandomPhotoTiles(stories, 5));
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Google 계정으로 로그인되었어요. 모든 기기와 동기화됩니다.');
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'auth/unauthorized-domain') {
        const host = window.location.hostname;
        setAuthError(
          `현재 주소(${host})가 Firebase 승인 도메인에 아직 등록되지 않았어요. Firebase Console → Authentication → Settings → 승인된 도메인(Authorized domains)에 "${host}"를 추가해 주세요.`
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthError('브라우저에서 로그인 팝업이 차단되었어요. 팝업 허용 후 다시 눌러 주세요.');
      } else if (code !== 'auth/popup-closed-by-user') {
        setAuthError('Google 로그인 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('로그아웃했어요.');
  };

  const persistLocalStories = (nextStories: StoryItem[]) => {
    const sorted = [...nextStories].sort((a, b) => a.date.localeCompare(b.date));
    const saveRes = saveStoriesToStorage(sorted);
    if (!saveRes.ok) {
      showToast(saveRes.error ?? '저장 중 오류가 발생했어요.');
      return false;
    }
    setStories(sorted);
    return true;
  };

  const handleSelectYear = (year: number) => {
    const firstMonth = getFirstMonthWithStory(stories, year);
    const firstDate = getFirstStoryDateInMonth(stories, year, firstMonth);
    setCalendarYear(year);
    setCalendarMonth(firstMonth);
    setSelectedDate(firstDate);
  };

  const handlePrevMonth = () => {
    let nextYear = calendarYear;
    let nextMonth = calendarMonth - 1;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear = calendarYear - 1;
    }
    setCalendarYear(nextYear);
    setCalendarMonth(nextMonth);
    setSelectedDate(getFirstStoryDateInMonth(stories, nextYear, nextMonth));
  };

  const handleNextMonth = () => {
    let nextYear = calendarYear;
    let nextMonth = calendarMonth + 1;
    if (nextMonth > 12) {
      nextMonth = 1;
      nextYear = calendarYear + 1;
    }
    setCalendarYear(nextYear);
    setCalendarMonth(nextMonth);
    setSelectedDate(getFirstStoryDateInMonth(stories, nextYear, nextMonth));
  };

  const handleJumpToMonth = (year: number, month: number) => {
    setCalendarYear(year);
    setCalendarMonth(month);
    setSelectedDate(getFirstStoryDateInMonth(stories, year, month));
  };

  const handleJumpToDateInCalendar = (dateStr: string) => {
    const y = Number(dateStr.slice(0, 4));
    const m = Number(dateStr.slice(5, 7));
    if (!Number.isNaN(y) && !Number.isNaN(m)) {
      setCalendarYear(y);
      setCalendarMonth(m);
      setSelectedDate(dateStr);
    }
  };

  const handleSaveStory = async (saved: StoryItem) => {
    const exists = stories.some((s) => s.id === saved.id);

    if (user) {
      if (exists) {
        await updateCloudStory(user.uid, saved);
      } else {
        await createCloudStory(user.uid, saved);
      }
      setEditorState((prev) => ({ ...prev, isOpen: false, editingStory: null }));
      handleJumpToDateInCalendar(saved.date);
      showToast(
        exists
          ? '수정한 이야기가 모든 기기에 동기화되었어요.'
          : '새 이야기가 클라우드에 안전하게 저장되었어요.'
      );
      return;
    }

    // Local fallback when not signed in
    const nextStories = exists
      ? stories.map((s) => (s.id === saved.id ? saved : s))
      : [...stories, saved];
    if (persistLocalStories(nextStories)) {
      setEditorState((prev) => ({ ...prev, isOpen: false, editingStory: null }));
      handleJumpToDateInCalendar(saved.date);
      showToast('이 기기에 저장되었어요. 다른 기기와 동기화하려면 로그인해 주세요.');
    }
  };

  const handleDeleteStory = async (storyId: string) => {
    if (user) {
      await deleteCloudStory(user.uid, storyId);
      showToast('이야기가 모든 기기에서 삭제되었어요.');
      return;
    }

    const nextStories = stories.filter((s) => s.id !== storyId);
    if (persistLocalStories(nextStories)) {
      const remainingYears = extractYearsWithStories(nextStories);
      if (remainingYears.length > 0 && !remainingYears.includes(calendarYear)) {
        const fallbackYear = remainingYears[0];
        const fallbackMonth = getFirstMonthWithStory(nextStories, fallbackYear);
        setCalendarYear(fallbackYear);
        setCalendarMonth(fallbackMonth);
        setSelectedDate(getFirstStoryDateInMonth(nextStories, fallbackYear, fallbackMonth));
      }
      showToast('이야기가 삭제되었어요.');
    }
  };

  const handleImportJson = async (imported: StoryItem[], mode: 'merge' | 'replace') => {
    if (user) {
      await syncStoriesBatchToCloud(user.uid, imported, mode);
      const targetYear = extractYearsWithStories(imported)[0];
      if (targetYear) {
        handleJumpToMonth(targetYear, getFirstMonthWithStory(imported, targetYear));
      }
      showToast(`${imported.length}개의 이야기를 클라우드 앨범에 저장했어요.`);
      return;
    }

    const nextStories =
      mode === 'replace'
        ? imported
        : [
            ...stories,
            ...imported.filter((item) => !stories.some((existing) => existing.id === item.id)),
          ];

    if (persistLocalStories(nextStories)) {
      const nextYears = extractYearsWithStories(nextStories);
      if (nextYears.length > 0) {
        const targetYear = nextYears[nextYears.length - 1];
        const targetMonth = getFirstMonthWithStory(nextStories, targetYear);
        setCalendarYear(targetYear);
        setCalendarMonth(targetMonth);
        setSelectedDate(getFirstStoryDateInMonth(nextStories, targetYear, targetMonth));
      }
      showToast(`${imported.length}개의 이야기를 불러왔어요.`);
    }
  };

  const handleExportJson = () => {
    downloadStoriesAsJson(stories);
    showToast('앨범 백업(JSON) 파일을 저장했어요.');
  };

  const handleResetSamples = async () => {
    if (user) {
      await syncStoriesBatchToCloud(user.uid, SAMPLE_STORIES, 'replace');
      const firstYear = extractYearsWithStories(SAMPLE_STORIES)[0] ?? new Date().getFullYear();
      const firstMonth = getFirstMonthWithStory(SAMPLE_STORIES, firstYear);
      setCalendarYear(firstYear);
      setCalendarMonth(firstMonth);
      setSelectedDate(getFirstStoryDateInMonth(SAMPLE_STORIES, firstYear, firstMonth));
      showToast('클라우드 앨범을 기본 샘플로 초기화했어요.');
      return;
    }

    const restored = resetToSampleStories();
    setStories(restored);
    const firstYear = extractYearsWithStories(restored)[0] ?? new Date().getFullYear();
    const firstMonth = getFirstMonthWithStory(restored, firstYear);
    setCalendarYear(firstYear);
    setCalendarMonth(firstMonth);
    setSelectedDate(getFirstStoryDateInMonth(restored, firstYear, firstMonth));
    showToast('기본 샘플 데이터로 초기화했어요.');
  };

  const handleUploadLocalToCloud = async () => {
    if (!user) return;
    const localItems = loadStoriesFromStorage();
    await syncStoriesBatchToCloud(user.uid, localItems, 'merge');
    showToast(`이 기기의 이야기 ${localItems.length}편을 클라우드로 옮겼어요.`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="w-full border-b border-[#E5DAC5] bg-[#FAF4E8]/90 backdrop-blur-sm">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-serif-diary text-lg sm:text-xl font-bold text-[#3A2F26] tracking-tight whitespace-nowrap shrink-0"
          >
            나의 카카오스토리 앨범
          </a>

          {/* Zone 2: Clean single-line utility text links */}
          <nav
            aria-label="앨범 관리 메뉴"
            className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#6B5B4D]"
          >
            <button
              type="button"
              onClick={() =>
                setEditorState({
                  isOpen: true,
                  editingStory: null,
                  defaultDate: selectedDate ?? new Date().toISOString().slice(0, 10),
                })
              }
              className="hover:text-[#3A2F26] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              글/사진 추가하기
            </button>
            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              className="hover:text-[#3A2F26] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              JSON 파일 불러오기
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="hover:text-[#3A2F26] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              내보내기(백업)
            </button>
            <button
              type="button"
              onClick={() => setIsResetOpen(true)}
              className="hover:text-[#A3483F] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              샘플 데이터 초기화
            </button>
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                setEditorState({
                  isOpen: true,
                  editingStory: null,
                  defaultDate: selectedDate ?? new Date().toISOString().slice(0, 10),
                })
              }
              className="px-4 py-2 rounded-xl text-[13px] font-semibold text-white bg-[#B56547] hover:bg-[#9E5438] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B56547]"
            >
              새 이야기 쓰기
            </button>
          </div>
        </div>

        {/* Mobile Secondary Toolbar */}
        <div className="md:hidden border-t border-[#EAE0CE] px-4 py-2 flex items-center justify-between gap-3 overflow-x-auto text-xs font-medium text-[#6B5B4D]">
          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            className="hover:text-[#3A2F26] whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            JSON 불러오기
          </button>
          <span aria-hidden="true" className="text-[#D4C6B0]">·</span>
          <button
            type="button"
            onClick={handleExportJson}
            className="hover:text-[#3A2F26] whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            내보내기(백업)
          </button>
          <span aria-hidden="true" className="text-[#D4C6B0]">·</span>
          <button
            type="button"
            onClick={() => setIsResetOpen(true)}
            className="hover:text-[#A3483F] whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            샘플 초기화
          </button>
        </div>
      </header>

      {/* Main Ring-Binder Calendar Album Sheet */}
      <main id="top" className="flex-1 w-full max-w-[1160px] mx-auto px-3.5 sm:px-6 pt-10 pb-14">
        <div className="relative rounded-[28px] paper-sheet-texture border border-[#E5DAC5] shadow-[0_16px_44px_rgba(88,70,50,0.09)]">
          {/* Top Ring Binder Decoration */}
          <RingBinderTop />

          {/* Cross-device Cloud Sync Bar */}
          <div className="mx-5 sm:mx-9 mt-2 mb-3 px-4 py-2.5 rounded-xl bg-[#F5EDE0] border border-[#E6D9C3] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-[13px]">
            {!authReady ? (
              <span className="text-[#756556]">계정 연결 상태를 확인하고 있어요...</span>
            ) : user ? (
              <>
                <div className="flex items-center gap-2 text-[#3A2F26] min-w-0">
                  <Cloud className="w-4 h-4 text-[#4B7A5B] shrink-0" />
                  <span className="truncate">
                    <strong>{user.displayName || user.email}</strong>
                    <span className="text-[#756556]">
                      {' '}
                      · {cloudLoading ? '불러오는 중...' : '모든 기기 실시간 동기화 중'}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#5A4636] hover:bg-[#EAE0CE] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>로그아웃</span>
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-[#5A4636] min-w-0">
                  <CloudOff className="w-4 h-4 text-[#9E7356] shrink-0" />
                  <span>
                    지금은 이 기기에만 저장돼요. 휴대폰·다른 PC에서도 함께 보려면 로그인해 주세요.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#4A3B30] hover:bg-[#3A2F26] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Google 로그인으로 동기화</span>
                </button>
              </>
            )}
          </div>

          {authError && (
            <div className="mx-5 sm:mx-9 mb-4 px-4 py-3 rounded-xl bg-[#FBEEEC] border border-[#E8C5C0] text-xs sm:text-[13px] text-[#8E352D] leading-relaxed">
              {authError}
            </div>
          )}

          {/* First-time empty cloud album prompt */}
          {user && !cloudLoading && stories.length === 0 && (
            <div className="mx-5 sm:mx-9 mb-4 p-5 rounded-2xl bg-[#FAF4E8] border border-[#E2D4BC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-serif-diary text-base font-bold text-[#3A2F26]">
                  클라우드 앨범이 아직 비어 있어요
                </p>
                <p className="text-xs sm:text-[13px] text-[#756556] mt-1">
                  샘플 이야기나 이 기기에 임시 저장해 둔 기록을 클라우드로 바로 옮길 수 있어요.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleUploadLocalToCloud}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#4A3B30] bg-[#EFE5D2] hover:bg-[#E5D7BF] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>이 기기 기록 / 샘플 채우기</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditorState({
                      isOpen: true,
                      editingStory: null,
                      defaultDate: new Date().toISOString().slice(0, 10),
                    })
                  }
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#B56547] hover:bg-[#9E5438] transition-colors cursor-pointer whitespace-nowrap"
                >
                  첫 이야기 직접 쓰기
                </button>
              </div>
            </div>
          )}

          {/* Top Section: Random Photo Strip */}
          <RandomPhotoStrip
            tiles={randomTiles}
            totalPhotoCount={totalPhotoCount}
            onShuffle={handleShufflePhotos}
            onSelectStory={(story, photoIndex = 0) =>
              setActiveStoryModal({ story, photoIndex })
            }
          />

          {/* Bottom 2-Column Section: Left (Pastel Year Circles) & Right (Calendar) */}
          <section
            aria-label="연도별 달력 앨범"
            className="px-5 sm:px-9 py-7 grid grid-cols-1 lg:grid-cols-[205px_1fr] gap-8 lg:gap-10 items-start"
          >
            <YearPastelCircles
              years={yearsWithStories}
              activeYear={calendarYear}
              storyCountByYear={storyCountByYear}
              onSelectYear={handleSelectYear}
            />

            <CalendarBoard
              year={calendarYear}
              month={calendarMonth}
              selectedDate={selectedDate}
              stories={stories}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onSelectDate={(dateStr) => setSelectedDate(dateStr)}
              onOpenStoryModal={(story, photoIndex = 0) =>
                setActiveStoryModal({ story, photoIndex })
              }
              onAddStoryOnDate={(dateStr) =>
                setEditorState({
                  isOpen: true,
                  editingStory: null,
                  defaultDate: dateStr,
                })
              }
              onJumpToMonth={handleJumpToMonth}
            />
          </section>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="w-full max-w-[1160px] mx-auto px-6 pb-8 text-center text-xs text-[#8C7B6B]">
        <p>
          {user
            ? 'Google 계정 클라우드에 안전하게 동기화됩니다'
            : '로그인하면 어떤 기기에서도 내 앨범을 이어 볼 수 있어요'}{' '}
          · 총 <span className="tabular-nums font-medium text-[#5A4636]">{stories.length}편</span>의 추억
        </p>
      </footer>

      {/* Modals */}
      <StoryDetailModal
        story={activeStoryModal?.story ?? null}
        initialPhotoIndex={activeStoryModal?.photoIndex ?? 0}
        onClose={() => setActiveStoryModal(null)}
        onEdit={(story) => {
          setActiveStoryModal(null);
          setEditorState({
            isOpen: true,
            editingStory: story,
            defaultDate: story.date,
          });
        }}
        onDelete={handleDeleteStory}
        onJumpToDateInCalendar={handleJumpToDateInCalendar}
      />

      <StoryEditorModal
        isOpen={editorState.isOpen}
        editingStory={editorState.editingStory}
        defaultDate={editorState.defaultDate}
        onClose={() =>
          setEditorState((prev) => ({ ...prev, isOpen: false, editingStory: null }))
        }
        onSave={handleSaveStory}
      />

      <JsonImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImportJson}
      />

      <ResetConfirmModal
        isOpen={isResetOpen}
        onClose={() => setIsResetOpen(false)}
        onConfirm={handleResetSamples}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#3A2F26] text-[#FCF8EF] text-xs sm:text-sm font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
