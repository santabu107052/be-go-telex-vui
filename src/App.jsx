import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, VolumeX, Music, BookOpen, Star, Home, Keyboard } from 'lucide-react';
import {
  CURRICULUM_LEVELS,
  pickSessionItems,
  loadProgress,
  saveLevelStars,
  calculateStars,
  getTotalStars,
} from './data/curriculum';
import { decomposeVietnameseWord, evaluateKeypress } from './engine/TelexEngine';
import soundManager from './audio/SoundManager';
import LevelMenu from './components/LevelMenu';
import TypingStage from './components/TypingStage';
import RocketMiniGame from './components/RocketMiniGame';
import MarioTypingGame from './components/MarioTypingGame';
import VirtualKeyboard from './components/VirtualKeyboard';
import TelexGuideModal from './components/TelexGuideModal';
import VictoryModal from './components/VictoryModal';

const PRAISE_PHRASES = ['Giỏi quá!', 'Tuyệt vời!', 'Đúng rồi!', 'Xuất sắc!'];

export default function App() {
  const [progress, setProgress] = useState(() => loadProgress());
  const [activeLevelId, setActiveLevelId] = useState(null); // null = màn hình Menu
  const [sessionItems, setSessionItems] = useState([]);
  const [itemIndex, setItemIndex] = useState(0);
  const [activeSteps, setActiveSteps] = useState([]);
  const [activeRuleIds, setActiveRuleIds] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [typedPreview, setTypedPreview] = useState('');
  const [combo, setCombo] = useState(0);
  const [correctKeyCount, setCorrectKeyCount] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);

  // Phản hồi thị giác
  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotMessage, setMascotMessage] = useState(null);
  const [activePressedCode, setActivePressedCode] = useState(null);
  const [justCorrectCode, setJustCorrectCode] = useState(null);
  const [isErrorHint, setIsErrorHint] = useState(false);
  const [isWrongFlash, setIsWrongFlash] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [justLaunched, setJustLaunched] = useState(false);

  // Tiện ích Top Bar & Modal
  const [isMuted, setIsMuted] = useState(() => soundManager.isMuted());
  const [isMusicOn, setIsMusicOn] = useState(() => soundManager.isMusicEnabled());
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [imeDetected, setImeDetected] = useState(false);
  const [victoryInfo, setVictoryInfo] = useState(null);
  const [isMarioPaused, setIsMarioPaused] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);

  const lastWordsByLevelRef = useRef({});
  const wordTransitioningRef = useRef(false);
  const moodTimeoutRef = useRef(null);
  const correctFlashTimeoutRef = useRef(null);
  const wrongFlashTimeoutRef = useRef(null);
  const pressedTimeoutRef = useRef(null);
  const launchTimeoutRef = useRef(null);
  const wordTransitionTimeoutRef = useRef(null);

  // Ref đồng bộ trạng thái gõ tức thì (chống stale closure khi bé gõ 2 phím liên tiếp nhanh)
  const gameRef = useRef({
    activeLevel: null,
    sessionItems: [],
    itemIndex: 0,
    steps: [],
    currentStepIndex: 0,
    combo: 0,
    correctKeyCount: 0,
    mistakeCount: 0,
    isGuideOpen: false,
    victoryInfo: null,
    isPaused: false,
  });

  const activeLevel = useMemo(
    () => CURRICULUM_LEVELS.find((lvl) => lvl.id === activeLevelId) || null,
    [activeLevelId]
  );

  const currentItem = activeLevel ? sessionItems[itemIndex] || null : null;
  const showKeyGuide = Boolean(activeLevel?.showKeyGuide);
  const targetCode = showKeyGuide ? activeSteps[currentStepIndex]?.code || null : null;
  const totalStars = useMemo(() => getTotalStars(progress), [progress]);

  useEffect(() => {
    gameRef.current.isGuideOpen = isGuideOpen;
  }, [isGuideOpen]);

  useEffect(() => {
    gameRef.current.victoryInfo = victoryInfo;
  }, [victoryInfo]);

  useEffect(() => {
    gameRef.current.isPaused = isMarioPaused;
  }, [isMarioPaused]);

  const clearTimers = useCallback(() => {
    if (moodTimeoutRef.current) clearTimeout(moodTimeoutRef.current);
    if (correctFlashTimeoutRef.current) clearTimeout(correctFlashTimeoutRef.current);
    if (wrongFlashTimeoutRef.current) clearTimeout(wrongFlashTimeoutRef.current);
    if (pressedTimeoutRef.current) clearTimeout(pressedTimeoutRef.current);
    if (launchTimeoutRef.current) clearTimeout(launchTimeoutRef.current);
    if (wordTransitionTimeoutRef.current) clearTimeout(wordTransitionTimeoutRef.current);
    moodTimeoutRef.current = null;
    correctFlashTimeoutRef.current = null;
    wrongFlashTimeoutRef.current = null;
    pressedTimeoutRef.current = null;
    launchTimeoutRef.current = null;
    wordTransitionTimeoutRef.current = null;
  }, []);

  const goToMenu = useCallback(() => {
    clearTimers();
    wordTransitioningRef.current = false;
    gameRef.current = {
      ...gameRef.current,
      activeLevel: null,
      sessionItems: [],
      itemIndex: 0,
      steps: [],
      currentStepIndex: 0,
      combo: 0,
      correctKeyCount: 0,
      mistakeCount: 0,
      victoryInfo: null,
      isPaused: false,
    };
    setActivePressedCode(null);
    setJustCorrectCode(null);
    setJustLaunched(false);
    setIsWrongFlash(false);
    setIsMarioPaused(false);
    setActiveLevelId(null);
    setSessionItems([]);
    setActiveSteps([]);
    setActiveRuleIds([]);
    setVictoryInfo(null);
  }, [clearTimers]);

  const startLevel = useCallback(
    (levelId) => {
      const level = CURRICULUM_LEVELS.find((lvl) => lvl.id === levelId) || null;
      if (!level) return;

      clearTimers();
      wordTransitioningRef.current = false;

      const prevWords = lastWordsByLevelRef.current[levelId] || [];
      const nextItems = pickSessionItems(level, prevWords);
      const maxHistory = Math.max(0, level.items.length - nextItems.length);
      lastWordsByLevelRef.current[levelId] = [
        ...prevWords,
        ...nextItems.map((it) => it.word),
      ].slice(-maxHistory);

      const firstDecomposed = nextItems[0]
        ? decomposeVietnameseWord(nextItems[0].word)
        : { steps: [], ruleIds: [] };

      gameRef.current = {
        ...gameRef.current,
        activeLevel: level,
        sessionItems: nextItems,
        itemIndex: 0,
        steps: firstDecomposed.steps,
        currentStepIndex: 0,
        combo: 0,
        correctKeyCount: 0,
        mistakeCount: 0,
        victoryInfo: null,
        isPaused: level.gameType === 'mario',
      };

      setActiveLevelId(levelId);
      setSessionKey((prev) => prev + 1);
      setIsMarioPaused(level.gameType === 'mario');
      setSessionItems(nextItems);
      setItemIndex(0);
      setActiveSteps(firstDecomposed.steps);
      setActiveRuleIds(firstDecomposed.ruleIds);
      setCurrentStepIndex(0);
      setTypedPreview('');
      setCombo(0);
      setCorrectKeyCount(0);
      setMistakeCount(0);
      setMascotMood('idle');
      setMascotMessage(null);
      setIsErrorHint(false);
      setIsWrongFlash(false);
      setJustCorrectCode(null);
      setVictoryInfo(null);
    },
    [clearTimers]
  );

  const resetCurrentWordProgress = useCallback(() => {
    const g = gameRef.current;
    const item = g.sessionItems[g.itemIndex];
    if (!item) return;
    const fresh = decomposeVietnameseWord(item.word);
    g.steps = fresh.steps;
    g.currentStepIndex = 0;
    g.combo = 0;
    setActiveSteps(fresh.steps);
    setActiveRuleIds(fresh.ruleIds);
    setCurrentStepIndex(0);
    setTypedPreview('');
    setCombo(0);
    setMascotMood('encourage');
    setMascotMessage('Hết giờ rồi, thử lại nhé!');
  }, []);
  const handleToggleMute = () => {
    const nextMuted = soundManager.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) {
      soundManager.playKeypress();
    }
  };

  const handleToggleMusic = () => {
    const nextMusic = soundManager.toggleMusic();
    setIsMusicOn(nextMusic);
  };

  const processInputEvent = useCallback((eventLike) => {
    const g = gameRef.current;
    const level = g.activeLevel;
    const item = g.sessionItems[g.itemIndex];
    if (!level || !item || g.isGuideOpen || g.victoryInfo || g.isPaused || wordTransitioningRef.current) {
      return;
    }

    const result = evaluateKeypress(eventLike, g.steps, g.currentStepIndex);
    if (result.imeDetected) {
      setImeDetected(true);
    }
    if (result.ignored) return;

    // Hiệu ứng phím lún xuống
    setActivePressedCode(result.physicalCode);
    if (pressedTimeoutRef.current) clearTimeout(pressedTimeoutRef.current);
    pressedTimeoutRef.current = setTimeout(() => {
      setActivePressedCode((prev) => (prev === result.physicalCode ? null : prev));
    }, 130);

    if (result.isCorrect) {
      const nextCombo = g.combo + 1;
      const nextCorrectCount = g.correctKeyCount + 1;
      const nextSteps = result.updatedSteps || g.steps;
      const stepsChanged = nextSteps !== g.steps;

      // Cập nhật đồng bộ vào ref ngay lập tức trước khi React re-render
      g.combo = nextCombo;
      g.correctKeyCount = nextCorrectCount;
      g.steps = nextSteps;
      g.currentStepIndex = result.nextStepIndex;

      setCombo(nextCombo);
      setCorrectKeyCount(nextCorrectCount);
      if (stepsChanged) {
        setActiveSteps(nextSteps);
      }
      setTypedPreview(result.preview);
      setCurrentStepIndex(result.nextStepIndex);
      setIsErrorHint(false);
      setIsWrongFlash(false);

      setJustCorrectCode(result.physicalCode);
      if (correctFlashTimeoutRef.current) clearTimeout(correctFlashTimeoutRef.current);
      correctFlashTimeoutRef.current = setTimeout(() => setJustCorrectCode(null), 260);

      soundManager.playKeypress();

      if (result.isWordComplete) {
        wordTransitioningRef.current = true;
        soundManager.playCorrect(Math.min(nextCombo, 8));
        const completedIdx = g.itemIndex;
        const praise = PRAISE_PHRASES[completedIdx % PRAISE_PHRASES.length];
        setMascotMood('happy');
        setMascotMessage(praise);

        if (level.isMiniGame) {
          setJustLaunched(true);
          if (launchTimeoutRef.current) clearTimeout(launchTimeoutRef.current);
          launchTimeoutRef.current = setTimeout(() => setJustLaunched(false), 550);
        }

        const isLastWord = completedIdx + 1 >= g.sessionItems.length;
        if (!isLastWord) {
          try {
            confetti({
              particleCount: 20,
              spread: 55,
              origin: { y: 0.65 },
              colors: ['#F59E0B', '#0B7A69', '#C43E1E', '#FDE047', '#E0F2FE'],
            });
          } catch {
            // Bỏ qua nếu môi trường không hỗ trợ canvas
          }
        }

        const transitionDelay = isLastWord && level.gameType === 'mario' ? 1600 : 420;
        if (wordTransitionTimeoutRef.current) clearTimeout(wordTransitionTimeoutRef.current);
        wordTransitionTimeoutRef.current = setTimeout(() => {
          if (isLastWord) {
            const stars = calculateStars(g.correctKeyCount, g.mistakeCount);
            const updatedProgress = saveLevelStars(level.id, stars);
            setProgress(updatedProgress);
            setMascotMood('celebrate');
            setMascotMessage(null);
            soundManager.playVictory();
            const vInfo = { level, stars };
            g.victoryInfo = vInfo;
            setVictoryInfo(vInfo);
            wordTransitioningRef.current = false;
          } else {
            const nextIdx = completedIdx + 1;
            const nextItem = g.sessionItems[nextIdx];
            const nextDecomposed = nextItem
              ? decomposeVietnameseWord(nextItem.word)
              : { steps: [], ruleIds: [] };

            g.itemIndex = nextIdx;
            g.steps = nextDecomposed.steps;
            g.currentStepIndex = 0;

            setItemIndex(nextIdx);
            setActiveSteps(nextDecomposed.steps);
            setActiveRuleIds(nextDecomposed.ruleIds);
            setCurrentStepIndex(0);
            setTypedPreview('');
            setJustLaunched(false);
            setMascotMood('idle');
            setMascotMessage(null);
            wordTransitioningRef.current = false;
          }
        }, transitionDelay);
      } else {
        // Chưa hết từ nhưng đúng bước hiện tại
        soundManager.playCorrect(Math.min(nextCombo, 6));
        setMascotMood('happy');
        setMascotMessage(null);
        if (moodTimeoutRef.current) clearTimeout(moodTimeoutRef.current);
        moodTimeoutRef.current = setTimeout(() => setMascotMood('idle'), 500);
      }
    } else {
      // Bé bấm nhầm phím -> khích lệ êm ái, KHÔNG trừ điểm nặng
      g.combo = 0;
      g.mistakeCount += 1;

      setCombo(0);
      setMistakeCount(g.mistakeCount);
      setIsErrorHint(true);
      setIsWrongFlash(true);
      setShakeKey((prev) => prev + 1);
      setMascotMood('encourage');
      setMascotMessage('Thử lại nhé!');
      soundManager.playWrong();

      if (wrongFlashTimeoutRef.current) clearTimeout(wrongFlashTimeoutRef.current);
      wrongFlashTimeoutRef.current = setTimeout(() => setIsWrongFlash(false), 450);

      if (moodTimeoutRef.current) clearTimeout(moodTimeoutRef.current);
      moodTimeoutRef.current = setTimeout(() => {
        setMascotMood('idle');
        setMascotMessage(null);
      }, 1200);
    }
  }, []);

  const processInputRef = useRef(processInputEvent);
  processInputRef.current = processInputEvent;

  // Lắng nghe bàn phím vật lý toàn trang (gắn 1 lần duy nhất, đọc state qua ref để không bao giờ rớt phím khi gõ nhanh)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.repeat) return;
      const g = gameRef.current;
      if (e.code === 'Space' && g.activeLevel && !g.isGuideOpen && !g.victoryInfo) {
        e.preventDefault();
      }
      processInputRef.current(e);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleVirtualKeyPress = useCallback(
    (code) => {
      processInputEvent({ code, key: '', isComposing: false });
    },
    [processInputEvent]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9F0] text-[#2D2640]">
      {/* TOP BAR (h-16, gọn gàng, 1 màn hình không cuộn) */}
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b-2 border-[#EFE3D0] bg-white/95 px-3 backdrop-blur-sm sm:px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToMenu}
            className="flex items-center gap-2 rounded-2xl px-2 py-1.5 transition hover:bg-[#FFF9F0]"
            aria-label="Về màn hình chính"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEF3C7] text-xl">
              🐻
            </span>
            <span className="hidden font-display text-lg font-black text-[#2D2640] sm:inline">
              Bé Gõ Telex Vui
            </span>
          </button>

          {activeLevel && (
            <button
              type="button"
              onClick={goToMenu}
              aria-label="Chọn cấp độ"
              className="inline-flex items-center gap-1 rounded-xl border border-[#EFE3D0] bg-[#FFF9F0] px-2.5 py-1.5 font-display text-xs font-extrabold text-[#5C5470] hover:bg-[#FEF3C7]"
            >
              <Home className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span className="hidden md:inline">Menu</span>
            </button>
          )}
        </div>

        {/* 4 nút chuyển cấp độ nhanh */}
        <nav aria-label="Chọn cấp độ nhanh" className="hidden items-center gap-1.5 lg:flex">
          {CURRICULUM_LEVELS.map((lvl) => {
            const isActive = activeLevelId === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => startLevel(lvl.id)}
                className={`rounded-2xl px-3.5 py-1.5 font-display text-sm font-extrabold transition ${
                  isActive
                    ? 'bg-[#C43E1E] text-white shadow-sm'
                    : 'border border-[#EFE3D0] bg-[#FFF9F0] text-[#5C5470] hover:border-[#F59E0B] hover:text-[#2D2640]'
                }`}
              >
                {lvl.shortTitle}
              </button>
            );
          })}
        </nav>

        {/* Sao + Phép thuật Telex + Loa */}
        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center gap-1.5 rounded-2xl border border-[#F59E0B]/40 bg-[#FEF3C7] px-3 py-1.5 font-display text-sm font-extrabold text-[#92400E]"
            title="Tổng số sao bé đạt được"
          >
            <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
            <span>{totalStars}</span>
          </div>

          <button
            type="button"
            onClick={() => setIsGuideOpen(true)}
            title="Bấm để xem cách gõ chữ có mũ, râu và 5 dấu thanh"
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#0B7A69]/40 bg-[#ECFDF5] px-3.5 py-1.5 font-display text-sm font-extrabold text-[#0B7A69] shadow-sm transition hover:bg-[#D1FAE5]"
          >
            <BookOpen className="h-4 w-4 text-[#0B7A69]" strokeWidth={2.5} />
            <span>Telex</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMusic}
            aria-label={isMusicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            title={isMusicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            className={`flex h-10 w-10 items-center justify-center rounded-2xl border-2 transition ${
              isMusicOn && !isMuted
                ? 'border-[#F59E0B]/50 bg-[#FEF3C7] text-[#92400E] hover:brightness-95'
                : 'border-[#EFE3D0] bg-white text-[#5C5470] hover:bg-[#FEF3C7]'
            }`}
          >
            <Music className="h-5 w-5" strokeWidth={2.5} />
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#EFE3D0] bg-white text-[#2D2640] transition hover:bg-[#FEF3C7]"
          >
            {isMuted ? (
              <VolumeX className="h-5 w-5 text-[#5C5470]" strokeWidth={2.5} />
            ) : (
              <Volume2 className="h-5 w-5 text-[#0B7A69]" strokeWidth={2.5} />
            )}
          </button>
        </div>
      </header>

      {/* Thông báo nhẹ nhàng khi phát hiện Unikey/EVKey/IME đang bật (KHÔNG chặn bé gõ) */}
      {imeDetected && activeLevel && (
        <div className="mx-auto mt-2 flex max-w-4xl items-center justify-between gap-3 rounded-2xl border border-[#F59E0B]/50 bg-[#FEF3C7] px-4 py-1.5 text-xs font-bold text-[#92400E] sm:text-sm">
          <span className="inline-flex items-center gap-2">
            <Keyboard className="h-4 w-4 shrink-0 text-[#D97706]" strokeWidth={2.5} />
            <span>
              🇻🇳 Bộ gõ tiếng Việt đang bật — Bé vẫn gõ bình thường nhé! (Bố mẹ có thể chuyển sang{' '}
              <strong>EN</strong> cho mượt hơn)
            </span>
          </span>
          <button
            type="button"
            onClick={() => setImeDetected(false)}
            className="shrink-0 rounded-lg bg-white/70 px-2 py-0.5 font-display text-xs font-extrabold text-[#92400E] hover:bg-white"
          >
            Ẩn
          </button>
        </div>
      )}

      {/* NỘI DUNG CHÍNH */}
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-3 py-3 sm:gap-4 sm:px-6">
        {!activeLevel ? (
          <LevelMenu
            levels={CURRICULUM_LEVELS}
            progress={progress}
            onSelectLevel={startLevel}
            onOpenGuide={() => setIsGuideOpen(true)}
          />
        ) : (
          <>
            {activeLevel.gameType === 'mario' ? (
              <MarioTypingGame
                key={sessionKey}
                item={currentItem}
                itemIndex={itemIndex}
                totalItems={sessionItems.length}
                stepsCount={activeSteps.length}
                typedPreview={typedPreview}
                mascotMood={mascotMood}
                isWrongFlash={isWrongFlash}
                justLaunched={justLaunched}
                onStartPlaying={() => setIsMarioPaused(false)}
                onPauseInput={() => setIsMarioPaused(true)}
                onTimeoutResetWord={resetCurrentWordProgress}
                onRestartLevel={() => startLevel(activeLevel.id)}
              />
            ) : activeLevel.isMiniGame ? (
              <RocketMiniGame
                item={currentItem}
                itemIndex={itemIndex}
                totalItems={sessionItems.length}
                steps={activeSteps}
                currentStepIndex={currentStepIndex}
                typedPreview={typedPreview}
                ruleIds={activeRuleIds}
                mascotMood={mascotMood}
                shakeKey={shakeKey}
                isWrongFlash={isWrongFlash}
                justLaunched={justLaunched}
                showKeyGuide={showKeyGuide}
              />
            ) : (
              <TypingStage
                level={activeLevel}
                item={currentItem}
                itemIndex={itemIndex}
                totalItems={sessionItems.length}
                steps={activeSteps}
                currentStepIndex={currentStepIndex}
                typedPreview={typedPreview}
                ruleIds={activeRuleIds}
                mascotMood={mascotMood}
                mascotMessage={mascotMessage}
                shakeKey={shakeKey}
                isWrongFlash={isWrongFlash}
                showKeyGuide={showKeyGuide}
              />
            )}

            <VirtualKeyboard
              targetCode={targetCode}
              activePressedCode={activePressedCode}
              justCorrectCode={justCorrectCode}
              isErrorHint={showKeyGuide ? isErrorHint : false}
              onVirtualKeyPress={handleVirtualKeyPress}
            />
          </>
        )}
      </main>

      {/* Modal Phép Thuật Telex */}
      <TelexGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />

      {/* Modal Chúc Mừng Qua Màn */}
      <VictoryModal
        isOpen={Boolean(victoryInfo)}
        level={victoryInfo?.level}
        earnedStars={victoryInfo?.stars || 3}
        hasNextLevel={Boolean(
          victoryInfo?.level && victoryInfo.level.id < CURRICULUM_LEVELS.length
        )}
        onReplay={() => startLevel(victoryInfo.level.id)}
        onNextLevel={() => startLevel(victoryInfo.level.id + 1)}
        onBackMenu={goToMenu}
      />
    </div>
  );
}
