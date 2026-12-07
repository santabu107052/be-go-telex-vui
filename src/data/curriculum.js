/**
 * Curriculum — Giáo trình 3 cấp độ học gõ Telex cho bé 6 tuổi (Lớp 1)
 * Lưu trữ tiến độ & sao (1–3 sao) an toàn qua localStorage, KHÔNG có thua cuộc.
 */

export const CURRICULUM_LEVELS = [
  {
    id: 1,
    shortTitle: 'Cấp 1',
    title: 'Ghép 5 dấu thanh',
    subtitle: 'Tự nhớ cách gõ sắc, huyền, hỏi, ngã, nặng',
    emoji: '✨',
    badgeColor: 'bg-[#FCE7F3] text-[#701A75]',
    isMiniGame: false,
    showKeyGuide: false,
    balanceBy: 'tone',
    wordsPerSession: 10,
    items: [
      // Sắc (6 từ)
      { word: 'cá', emoji: '🐠', label: 'Cá vàng', tone: 's', modifiers: [] },
      { word: 'bố', emoji: '👨', label: 'Bố cười', tone: 's', modifiers: ['ô'] },
      { word: 'gấu', emoji: '🐻', label: 'Chú gấu', tone: 's', modifiers: ['â'] },
      { word: 'nắng', emoji: '☀️', label: 'Nắng ấm', tone: 's', modifiers: ['ă'] },
      { word: 'ghế', emoji: '🪑', label: 'Cái ghế', tone: 's', modifiers: ['ê'] },
      { word: 'đá', emoji: '🪨', label: 'Viên đá', tone: 's', modifiers: ['đ'] },
      // Huyền (6 từ)
      { word: 'bà', emoji: '👵', label: 'Bà yêu', tone: 'f', modifiers: [] },
      { word: 'mèo', emoji: '🐱', label: 'Mèo mun', tone: 'f', modifiers: [] },
      { word: 'nhà', emoji: '🏠', label: 'Ngôi nhà', tone: 'f', modifiers: [] },
      { word: 'đèn', emoji: '🏮', label: 'Đèn lồng', tone: 'f', modifiers: ['đ'] },
      { word: 'cờ', emoji: '🚩', label: 'Lá cờ', tone: 'f', modifiers: ['ơ'] },
      { word: 'rùa', emoji: '🐢', label: 'Chú rùa', tone: 'f', modifiers: [] },
      // Hỏi (6 từ)
      { word: 'thỏ', emoji: '🐰', label: 'Thỏ trắng', tone: 'r', modifiers: [] },
      { word: 'khỉ', emoji: '🐵', label: 'Chú khỉ', tone: 'r', modifiers: [] },
      { word: 'vở', emoji: '📓', label: 'Quyển vở', tone: 'r', modifiers: ['ơ'] },
      { word: 'đỏ', emoji: '🔴', label: 'Màu đỏ', tone: 'r', modifiers: ['đ'] },
      { word: 'tổ', emoji: '🪺', label: 'Tổ chim', tone: 'r', modifiers: ['ô'] },
      { word: 'cửa', emoji: '🚪', label: 'Cánh cửa', tone: 'r', modifiers: ['ư'] },
      // Ngã (6 từ)
      { word: 'ngã', emoji: '🤸', label: 'Cẩn thận ngã', tone: 'x', modifiers: [] },
      { word: 'sữa', emoji: '🥛', label: 'Ly sữa', tone: 'x', modifiers: ['ư'] },
      { word: 'gỗ', emoji: '🪵', label: 'Khúc gỗ', tone: 'x', modifiers: ['ô'] },
      { word: 'mũ', emoji: '🧢', label: 'Cái mũ', tone: 'x', modifiers: [] },
      { word: 'đũa', emoji: '🥢', label: 'Đôi đũa', tone: 'x', modifiers: ['đ'] },
      { word: 'vẽ', emoji: '🎨', label: 'Bé tập vẽ', tone: 'x', modifiers: [] },
      // Nặng (6 từ)
      { word: 'mẹ', emoji: '👩', label: 'Mẹ hiền', tone: 'j', modifiers: [] },
      { word: 'vịt', emoji: '🦆', label: 'Chú vịt', tone: 'j', modifiers: [] },
      { word: 'lợn', emoji: '🐷', label: 'Chú lợn', tone: 'j', modifiers: ['ơ'] },
      { word: 'ngựa', emoji: '🐴', label: 'Chú ngựa', tone: 'j', modifiers: ['ư'] },
      { word: 'cặp', emoji: '🎒', label: 'Cặp sách', tone: 'j', modifiers: ['ă'] },
      { word: 'đậu', emoji: '🫘', label: 'Hạt đậu', tone: 'j', modifiers: ['đ', 'â'] },
    ],
  },
  {
    id: 2,
    shortTitle: 'Cấp 2 🚀',
    title: 'Tên Lửa Lên Trăng',
    subtitle: 'Tự nhớ gõ 10 từ đưa Gấu Mật tới Mặt Trăng',
    emoji: '🚀',
    badgeColor: 'bg-[#EDE9FE] text-[#4C1D95]',
    isMiniGame: true,
    showKeyGuide: false,
    balanceBy: 'tone',
    wordsPerSession: 10,
    items: [
      // Sắc (7 từ)
      { word: 'cá', emoji: '🐠', label: 'Cá vàng', tone: 's', modifiers: [] },
      { word: 'táo', emoji: '🍎', label: 'Quả táo', tone: 's', modifiers: [] },
      { word: 'chuối', emoji: '🍌', label: 'Quả chuối', tone: 's', modifiers: ['ô'] },
      { word: 'gấu', emoji: '🐻', label: 'Chú gấu', tone: 's', modifiers: ['â'] },
      { word: 'bướm', emoji: '🦋', label: 'Con bướm', tone: 's', modifiers: ['ư', 'ơ'] },
      { word: 'bánh', emoji: '🍰', label: 'Bánh ngọt', tone: 's', modifiers: [] },
      { word: 'đếm', emoji: '🔢', label: 'Bé tập đếm', tone: 's', modifiers: ['đ', 'ê'] },
      // Huyền (7 từ)
      { word: 'gà', emoji: '🐥', label: 'Gà con', tone: 'f', modifiers: [] },
      { word: 'bà', emoji: '👵', label: 'Bà yêu', tone: 'f', modifiers: [] },
      { word: 'mèo', emoji: '🐱', label: 'Mèo con', tone: 'f', modifiers: [] },
      { word: 'bò', emoji: '🐮', label: 'Chú bò', tone: 'f', modifiers: [] },
      { word: 'đàn', emoji: '🎸', label: 'Cây đàn', tone: 'f', modifiers: ['đ'] },
      { word: 'tầng', emoji: '🏢', label: 'Nhà cao tầng', tone: 'f', modifiers: ['â'] },
      { word: 'bờ', emoji: '🏖️', label: 'Bờ biển', tone: 'f', modifiers: ['ơ'] },
      // Hỏi (7 từ)
      { word: 'thỏ', emoji: '🐰', label: 'Thỏ trắng', tone: 'r', modifiers: [] },
      { word: 'quả', emoji: '🍓', label: 'Quả dâu', tone: 'r', modifiers: [] },
      { word: 'biển', emoji: '🌊', label: 'Biển xanh', tone: 'r', modifiers: ['ê'] },
      { word: 'cỏ', emoji: '🌿', label: 'Cỏ xanh', tone: 'r', modifiers: [] },
      { word: 'đảo', emoji: '🏝️', label: 'Hòn đảo', tone: 'r', modifiers: ['đ'] },
      { word: 'tủ', emoji: '🗄️', label: 'Cái tủ', tone: 'r', modifiers: [] },
      { word: 'bưởi', emoji: '🍈', label: 'Quả bưởi', tone: 'r', modifiers: ['ư', 'ơ'] },
      // Ngã (7 từ)
      { word: 'sữa', emoji: '🥛', label: 'Ly sữa', tone: 'x', modifiers: ['ư'] },
      { word: 'gỗ', emoji: '🪵', label: 'Khúc gỗ', tone: 'x', modifiers: ['ô'] },
      { word: 'mũ', emoji: '🧢', label: 'Cái mũ', tone: 'x', modifiers: [] },
      { word: 'ngã', emoji: '🤸', label: 'Cẩn thận ngã', tone: 'x', modifiers: [] },
      { word: 'đĩa', emoji: '🍽️', label: 'Cái đĩa', tone: 'x', modifiers: ['đ'] },
      { word: 'rễ', emoji: '🌱', label: 'Rễ cây', tone: 'x', modifiers: ['ê'] },
      { word: 'chữ', emoji: '🔤', label: 'Chữ cái', tone: 'x', modifiers: ['ư'] },
      // Nặng (7 từ)
      { word: 'mẹ', emoji: '👩', label: 'Mẹ hiền', tone: 'j', modifiers: [] },
      { word: 'vịt', emoji: '🦆', label: 'Chú vịt', tone: 'j', modifiers: [] },
      { word: 'kẹo', emoji: '🍬', label: 'Viên kẹo', tone: 'j', modifiers: [] },
      { word: 'lợn', emoji: '🐷', label: 'Chú lợn', tone: 'j', modifiers: ['ơ'] },
      { word: 'ngựa', emoji: '🐴', label: 'Chú ngựa', tone: 'j', modifiers: ['ư'] },
      { word: 'cặp', emoji: '🎒', label: 'Cặp sách', tone: 'j', modifiers: ['ă'] },
      { word: 'điện', emoji: '⚡', label: 'Đèn điện', tone: 'j', modifiers: ['đ', 'ê'] },
    ],
  },
  {
    id: 3,
    shortTitle: 'Cấp 3 🍄',
    title: 'Đập Gạch Phiêu Lưu',
    subtitle: 'Gõ chữ để nhảy đập gạch ? & vượt rùa tới Lâu Đài',
    emoji: '🍄',
    badgeColor: 'bg-[#DCFCE7] text-[#166534]',
    isMiniGame: true,
    gameType: 'mario',
    showKeyGuide: false,
    balanceBy: 'tone',
    wordsPerSession: 10,
    items: [
      // Sắc (6 từ)
      { word: 'nấm', emoji: '🍄', label: 'Cây nấm', tone: 's', modifiers: ['â'] },
      { word: 'bánh', emoji: '🍰', label: 'Bánh ngọt', tone: 's', modifiers: [] },
      { word: 'đá', emoji: '🪨', label: 'Viên đá', tone: 's', modifiers: ['đ'] },
      { word: 'ghế', emoji: '🪑', label: 'Cái ghế', tone: 's', modifiers: ['ê'] },
      { word: 'nắng', emoji: '☀️', label: 'Nắng ấm', tone: 's', modifiers: ['ă'] },
      { word: 'bướm', emoji: '🦋', label: 'Con bướm', tone: 's', modifiers: ['ư', 'ơ'] },
      // Huyền (6 từ)
      { word: 'rùa', emoji: '🐢', label: 'Chú rùa', tone: 'f', modifiers: [] },
      { word: 'đèn', emoji: '🏮', label: 'Đèn lồng', tone: 'f', modifiers: ['đ'] },
      { word: 'cờ', emoji: '🚩', label: 'Lá cờ', tone: 'f', modifiers: ['ơ'] },
      { word: 'bờ', emoji: '🏖️', label: 'Bờ biển', tone: 'f', modifiers: ['ơ'] },
      { word: 'tầng', emoji: '🏢', label: 'Nhà cao tầng', tone: 'f', modifiers: ['â'] },
      { word: 'mèo', emoji: '🐱', label: 'Mèo mun', tone: 'f', modifiers: [] },
      // Hỏi (6 từ)
      { word: 'thỏ', emoji: '🐰', label: 'Thỏ trắng', tone: 'r', modifiers: [] },
      { word: 'đảo', emoji: '🏝️', label: 'Hòn đảo', tone: 'r', modifiers: ['đ'] },
      { word: 'cửa', emoji: '🚪', label: 'Cánh cửa', tone: 'r', modifiers: ['ư'] },
      { word: 'tổ', emoji: '🪺', label: 'Tổ chim', tone: 'r', modifiers: ['ô'] },
      { word: 'biển', emoji: '🌊', label: 'Biển xanh', tone: 'r', modifiers: ['ê'] },
      { word: 'bưởi', emoji: '🍈', label: 'Quả bưởi', tone: 'r', modifiers: ['ư', 'ơ'] },
      // Ngã (6 từ)
      { word: 'sữa', emoji: '🥛', label: 'Ly sữa', tone: 'x', modifiers: ['ư'] },
      { word: 'gỗ', emoji: '🪵', label: 'Khúc gỗ', tone: 'x', modifiers: ['ô'] },
      { word: 'đũa', emoji: '🥢', label: 'Đôi đũa', tone: 'x', modifiers: ['đ'] },
      { word: 'rễ', emoji: '🌱', label: 'Rễ cây', tone: 'x', modifiers: ['ê'] },
      { word: 'mũ', emoji: '🧢', label: 'Cái mũ', tone: 'x', modifiers: [] },
      { word: 'chữ', emoji: '🔤', label: 'Chữ cái', tone: 'x', modifiers: ['ư'] },
      // Nặng (6 từ)
      { word: 'mẹ', emoji: '👩', label: 'Mẹ hiền', tone: 'j', modifiers: [] },
      { word: 'đậu', emoji: '🫘', label: 'Hạt đậu', tone: 'j', modifiers: ['đ', 'â'] },
      { word: 'ngựa', emoji: '🐴', label: 'Chú ngựa', tone: 'j', modifiers: ['ư'] },
      { word: 'cặp', emoji: '🎒', label: 'Cặp sách', tone: 'j', modifiers: ['ă'] },
      { word: 'điện', emoji: '⚡', label: 'Đèn điện', tone: 'j', modifiers: ['đ', 'ê'] },
      { word: 'lợn', emoji: '🐷', label: 'Chú lợn', tone: 'j', modifiers: ['ơ'] },
    ],
  },
];

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const TONE_BUCKETS = ['s', 'f', 'r', 'x', 'j'];

/**
 * Chọn bộ từ mới cho mỗi lượt chơi, đảm bảo cân bằng 5 dấu thanh + phủ đều chữ ghép
 * và ưu tiên các từ chưa xuất hiện ở các lượt ngay trước.
 */
export function pickSessionItems(level, previousWords = []) {
  if (!level || !Array.isArray(level.items) || level.items.length === 0) {
    return [];
  }

  const prevSet = new Set(previousWords);
  const count = Math.min(level.wordsPerSession || level.items.length, level.items.length);

  // Cấp 2: đảm bảo đủ cả 7 nhóm mũ & râu, mỗi nhóm ưu tiên chọn biến thể chưa chơi
  if (level.items.some((item) => item.group)) {
    const byGroup = new Map();
    for (const item of level.items) {
      const key = item.group || item.word;
      if (!byGroup.has(key)) byGroup.set(key, []);
      byGroup.get(key).push(item);
    }

    const picked = [];
    for (const groupItems of byGroup.values()) {
      const fresh = groupItems.filter((it) => !prevSet.has(it.word));
      const candidates = fresh.length > 0 ? fresh : groupItems;
      picked.push(candidates[Math.floor(Math.random() * candidates.length)]);
    }

    let shuffled = shuffleArray(picked).slice(0, count);
    if (
      previousWords.length === shuffled.length &&
      shuffled.every((it, idx) => it.word === previousWords[idx]) &&
      shuffled.length > 1
    ) {
      shuffled = [...shuffled.slice(1), shuffled[0]];
    }
    return shuffled;
  }

  // Cấp 3 & Cấp 4: chọn phân tầng đều 100% cho 5 dấu thanh (s, f, r, x, j) và phủ đều chữ ghép
  if (level.balanceBy === 'tone') {
    const perTone = Math.max(1, Math.floor(count / TONE_BUCKETS.length));
    const modifierCounts = new Map();
    const picked = [];

    for (const tone of shuffleArray(TONE_BUCKETS)) {
      const bucket = level.items.filter((it) => it.tone === tone);
      const fresh = shuffleArray(bucket.filter((it) => !prevSet.has(it.word)));
      const old = shuffleArray(bucket.filter((it) => prevSet.has(it.word)));
      const orderedPool = [...fresh, ...old];

      for (let k = 0; k < perTone && orderedPool.length > 0; k += 1) {
        // Ưu tiên từ chưa dùng gần đây và có chữ ghép ít xuất hiện nhất trong lượt hiện tại
        let bestIdx = 0;
        let bestScore = Infinity;
        const searchLimit = Math.min(orderedPool.length, fresh.length > k ? fresh.length - k : orderedPool.length);

        for (let idx = 0; idx < searchLimit; idx += 1) {
          const cand = orderedPool[idx];
          const mods = cand.modifiers || [];
          const modPenalty = mods.reduce((sum, m) => sum + (modifierCounts.get(m) || 0) * 10, 0);
          const hasModBonus = mods.length > 0 ? -1 : 0;
          const score = modPenalty + hasModBonus;
          if (score < bestScore) {
            bestScore = score;
            bestIdx = idx;
          }
        }

        const [chosen] = orderedPool.splice(bestIdx, 1);
        picked.push(chosen);
        for (const m of chosen.modifiers || []) {
          modifierCounts.set(m, (modifierCounts.get(m) || 0) + 1);
        }
      }
    }

    let shuffled = shuffleArray(picked).slice(0, count);
    if (
      previousWords.length === shuffled.length &&
      shuffled.every((it, idx) => it.word === previousWords[idx]) &&
      shuffled.length > 1
    ) {
      shuffled = [...shuffled.slice(1), shuffled[0]];
    }
    return shuffled;
  }

  const freshItems = shuffleArray(level.items.filter((it) => !prevSet.has(it.word)));
  const oldItems = shuffleArray(level.items.filter((it) => prevSet.has(it.word)));
  let selected = [...freshItems, ...oldItems].slice(0, count);
  selected = shuffleArray(selected);

  if (
    previousWords.length === selected.length &&
    selected.every((it, idx) => it.word === previousWords[idx]) &&
    selected.length > 1
  ) {
    selected = [...selected.slice(1), selected[0]];
  }

  return selected;
}

const PROGRESS_STORAGE_KEY = 'telex_kids_progress_v2';
const LEGACY_PROGRESS_STORAGE_KEY = 'telex_kids_progress_v1';

export function loadProgress() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { starsByLevel: {} };
    }
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        starsByLevel: parsed?.starsByLevel && typeof parsed.starsByLevel === 'object' ? parsed.starsByLevel : {},
      };
    }

    // Chuyển dữ liệu từ v1 (cấp 3 -> 1, cấp 4 -> 2) nếu có
    const legacyRaw = window.localStorage.getItem(LEGACY_PROGRESS_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      const legacyStars = legacy?.starsByLevel || {};
      const migrated = {};
      if (legacyStars[3]) migrated[1] = Number(legacyStars[3]);
      if (legacyStars[4]) migrated[2] = Number(legacyStars[4]);
      const nextProgress = { starsByLevel: migrated };
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(nextProgress));
      return nextProgress;
    }

    return { starsByLevel: {} };
  } catch {
    return { starsByLevel: {} };
  }
}

export function saveLevelStars(levelId, stars) {
  const safeStars = Math.max(1, Math.min(3, Number(stars) || 1));
  const current = loadProgress();
  const prevStars = Number(current.starsByLevel[levelId] || 0);
  const nextProgress = {
    starsByLevel: {
      ...current.starsByLevel,
      [levelId]: Math.max(prevStars, safeStars),
    },
  };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(nextProgress));
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
  return nextProgress;
}

/**
 * Tính số sao thưởng (luôn từ 1 đến 3 sao, KHÔNG bao giờ 0 sao hay thua cuộc).
 */
export function calculateStars(totalCorrectKeys, totalMistakes) {
  if (totalMistakes <= 2) return 3;
  const accuracy = totalCorrectKeys / Math.max(1, totalCorrectKeys + totalMistakes);
  if (accuracy >= 0.8) return 3;
  if (accuracy >= 0.55) return 2;
  return 1;
}

export function getTotalStars(progress) {
  const map = progress?.starsByLevel || {};
  return Object.values(map).reduce((sum, val) => sum + (Number(val) || 0), 0);
}
