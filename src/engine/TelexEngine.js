/**
 * TelexEngine — Bộ máy phân tách từ tiếng Việt sang từng bước bấm phím vật lý (e.code)
 * Thiết kế riêng cho trẻ 6 tuổi: tường minh từng bước, chống kẹt bộ gõ Unikey/EVKey.
 */

export const TELEX_MODIFIER_RULES = [
  { id: 'mod_aa', keys: ['a', 'a'], result: 'â', formula: 'a + a = â', label: 'Chữ â có mũ', example: 'gấu' },
  { id: 'mod_aw', keys: ['a', 'w'], result: 'ă', formula: 'a + w = ă', label: 'Chữ ă mặt trăng', example: 'trăng' },
  { id: 'mod_dd', keys: ['d', 'd'], result: 'đ', formula: 'd + d = đ', label: 'Chữ đ có gạch', example: 'đèn' },
  { id: 'mod_ee', keys: ['e', 'e'], result: 'ê', formula: 'e + e = ê', label: 'Chữ ê có mũ', example: 'dê' },
  { id: 'mod_oo', keys: ['o', 'o'], result: 'ô', formula: 'o + o = ô', label: 'Chữ ô có mũ', example: 'bố' },
  { id: 'mod_ow', keys: ['o', 'w'], result: 'ơ', formula: 'o + w = ơ', label: 'Chữ ơ có râu', example: 'nơ' },
  { id: 'mod_uw', keys: ['u', 'w'], result: 'ư', formula: 'u + w = ư', label: 'Chữ ư có râu', example: 'sữa' },
];

export const TELEX_TONE_RULES = [
  { id: 'tone_s', key: 's', name: 'Sắc', symbol: '´', hint: 'dấu sắc /', formula: 's = dấu sắc /', example: 'cá' },
  { id: 'tone_f', key: 'f', name: 'Huyền', symbol: '`', hint: 'dấu huyền \\', formula: 'f = dấu huyền \\', example: 'bà' },
  { id: 'tone_r', key: 'r', name: 'Hỏi', symbol: '̉', hint: 'dấu hỏi ?', formula: 'r = dấu hỏi ?', example: 'thỏ' },
  { id: 'tone_x', key: 'x', name: 'Ngã', symbol: '~', hint: 'dấu ngã ~', formula: 'x = dấu ngã ~', example: 'ngã' },
  { id: 'tone_j', key: 'j', name: 'Nặng', symbol: '.', hint: 'dấu nặng .', formula: 'j = dấu nặng .', example: 'mẹ' },
];

export const TELEX_RULES_MAP = Object.fromEntries(
  [...TELEX_MODIFIER_RULES, ...TELEX_TONE_RULES].map((rule) => [rule.id, rule])
);

const TONE_HINT_BY_KEY = Object.fromEntries(
  TELEX_TONE_RULES.map((r) => [r.key, { hint: r.hint, ruleId: r.id, name: r.name, symbol: r.symbol }])
);

/**
 * Bảng ánh xạ đầy đủ ký tự tiếng Việt (chữ thường, NFC) -> thông tin phím Telex.
 */
const VIETNAMESE_CHAR_MAP = {
  // a
  a: { base: 'a', modifierKey: null, unToned: 'a', toneKey: null, modifierRuleId: null },
  á: { base: 'a', modifierKey: null, unToned: 'a', toneKey: 's', modifierRuleId: null },
  à: { base: 'a', modifierKey: null, unToned: 'a', toneKey: 'f', modifierRuleId: null },
  ả: { base: 'a', modifierKey: null, unToned: 'a', toneKey: 'r', modifierRuleId: null },
  ã: { base: 'a', modifierKey: null, unToned: 'a', toneKey: 'x', modifierRuleId: null },
  ạ: { base: 'a', modifierKey: null, unToned: 'a', toneKey: 'j', modifierRuleId: null },
  // ă
  ă: { base: 'a', modifierKey: 'w', unToned: 'ă', toneKey: null, modifierRuleId: 'mod_aw' },
  ắ: { base: 'a', modifierKey: 'w', unToned: 'ă', toneKey: 's', modifierRuleId: 'mod_aw' },
  ằ: { base: 'a', modifierKey: 'w', unToned: 'ă', toneKey: 'f', modifierRuleId: 'mod_aw' },
  ẳ: { base: 'a', modifierKey: 'w', unToned: 'ă', toneKey: 'r', modifierRuleId: 'mod_aw' },
  ẵ: { base: 'a', modifierKey: 'w', unToned: 'ă', toneKey: 'x', modifierRuleId: 'mod_aw' },
  ặ: { base: 'a', modifierKey: 'w', unToned: 'ă', toneKey: 'j', modifierRuleId: 'mod_aw' },
  // â
  â: { base: 'a', modifierKey: 'a', unToned: 'â', toneKey: null, modifierRuleId: 'mod_aa' },
  ấ: { base: 'a', modifierKey: 'a', unToned: 'â', toneKey: 's', modifierRuleId: 'mod_aa' },
  ầ: { base: 'a', modifierKey: 'a', unToned: 'â', toneKey: 'f', modifierRuleId: 'mod_aa' },
  ẩ: { base: 'a', modifierKey: 'a', unToned: 'â', toneKey: 'r', modifierRuleId: 'mod_aa' },
  ẫ: { base: 'a', modifierKey: 'a', unToned: 'â', toneKey: 'x', modifierRuleId: 'mod_aa' },
  ậ: { base: 'a', modifierKey: 'a', unToned: 'â', toneKey: 'j', modifierRuleId: 'mod_aa' },
  // đ
  đ: { base: 'd', modifierKey: 'd', unToned: 'đ', toneKey: null, modifierRuleId: 'mod_dd' },
  // e
  e: { base: 'e', modifierKey: null, unToned: 'e', toneKey: null, modifierRuleId: null },
  é: { base: 'e', modifierKey: null, unToned: 'e', toneKey: 's', modifierRuleId: null },
  è: { base: 'e', modifierKey: null, unToned: 'e', toneKey: 'f', modifierRuleId: null },
  ẻ: { base: 'e', modifierKey: null, unToned: 'e', toneKey: 'r', modifierRuleId: null },
  ẽ: { base: 'e', modifierKey: null, unToned: 'e', toneKey: 'x', modifierRuleId: null },
  ẹ: { base: 'e', modifierKey: null, unToned: 'e', toneKey: 'j', modifierRuleId: null },
  // ê
  ê: { base: 'e', modifierKey: 'e', unToned: 'ê', toneKey: null, modifierRuleId: 'mod_ee' },
  ế: { base: 'e', modifierKey: 'e', unToned: 'ê', toneKey: 's', modifierRuleId: 'mod_ee' },
  ề: { base: 'e', modifierKey: 'e', unToned: 'ê', toneKey: 'f', modifierRuleId: 'mod_ee' },
  ể: { base: 'e', modifierKey: 'e', unToned: 'ê', toneKey: 'r', modifierRuleId: 'mod_ee' },
  ễ: { base: 'e', modifierKey: 'e', unToned: 'ê', toneKey: 'x', modifierRuleId: 'mod_ee' },
  ệ: { base: 'e', modifierKey: 'e', unToned: 'ê', toneKey: 'j', modifierRuleId: 'mod_ee' },
  // i
  i: { base: 'i', modifierKey: null, unToned: 'i', toneKey: null, modifierRuleId: null },
  í: { base: 'i', modifierKey: null, unToned: 'i', toneKey: 's', modifierRuleId: null },
  ì: { base: 'i', modifierKey: null, unToned: 'i', toneKey: 'f', modifierRuleId: null },
  ỉ: { base: 'i', modifierKey: null, unToned: 'i', toneKey: 'r', modifierRuleId: null },
  ĩ: { base: 'i', modifierKey: null, unToned: 'i', toneKey: 'x', modifierRuleId: null },
  ị: { base: 'i', modifierKey: null, unToned: 'i', toneKey: 'j', modifierRuleId: null },
  // o
  o: { base: 'o', modifierKey: null, unToned: 'o', toneKey: null, modifierRuleId: null },
  ó: { base: 'o', modifierKey: null, unToned: 'o', toneKey: 's', modifierRuleId: null },
  ò: { base: 'o', modifierKey: null, unToned: 'o', toneKey: 'f', modifierRuleId: null },
  ỏ: { base: 'o', modifierKey: null, unToned: 'o', toneKey: 'r', modifierRuleId: null },
  õ: { base: 'o', modifierKey: null, unToned: 'o', toneKey: 'x', modifierRuleId: null },
  ọ: { base: 'o', modifierKey: null, unToned: 'o', toneKey: 'j', modifierRuleId: null },
  // ô
  ô: { base: 'o', modifierKey: 'o', unToned: 'ô', toneKey: null, modifierRuleId: 'mod_oo' },
  ố: { base: 'o', modifierKey: 'o', unToned: 'ô', toneKey: 's', modifierRuleId: 'mod_oo' },
  ồ: { base: 'o', modifierKey: 'o', unToned: 'ô', toneKey: 'f', modifierRuleId: 'mod_oo' },
  ổ: { base: 'o', modifierKey: 'o', unToned: 'ô', toneKey: 'r', modifierRuleId: 'mod_oo' },
  ỗ: { base: 'o', modifierKey: 'o', unToned: 'ô', toneKey: 'x', modifierRuleId: 'mod_oo' },
  ộ: { base: 'o', modifierKey: 'o', unToned: 'ô', toneKey: 'j', modifierRuleId: 'mod_oo' },
  // ơ
  ơ: { base: 'o', modifierKey: 'w', unToned: 'ơ', toneKey: null, modifierRuleId: 'mod_ow' },
  ớ: { base: 'o', modifierKey: 'w', unToned: 'ơ', toneKey: 's', modifierRuleId: 'mod_ow' },
  ờ: { base: 'o', modifierKey: 'w', unToned: 'ơ', toneKey: 'f', modifierRuleId: 'mod_ow' },
  ở: { base: 'o', modifierKey: 'w', unToned: 'ơ', toneKey: 'r', modifierRuleId: 'mod_ow' },
  ỡ: { base: 'o', modifierKey: 'w', unToned: 'ơ', toneKey: 'x', modifierRuleId: 'mod_ow' },
  ợ: { base: 'o', modifierKey: 'w', unToned: 'ơ', toneKey: 'j', modifierRuleId: 'mod_ow' },
  // u
  u: { base: 'u', modifierKey: null, unToned: 'u', toneKey: null, modifierRuleId: null },
  ú: { base: 'u', modifierKey: null, unToned: 'u', toneKey: 's', modifierRuleId: null },
  ù: { base: 'u', modifierKey: null, unToned: 'u', toneKey: 'f', modifierRuleId: null },
  ủ: { base: 'u', modifierKey: null, unToned: 'u', toneKey: 'r', modifierRuleId: null },
  ũ: { base: 'u', modifierKey: null, unToned: 'u', toneKey: 'x', modifierRuleId: null },
  ụ: { base: 'u', modifierKey: null, unToned: 'u', toneKey: 'j', modifierRuleId: null },
  // ư
  ư: { base: 'u', modifierKey: 'w', unToned: 'ư', toneKey: null, modifierRuleId: 'mod_uw' },
  ứ: { base: 'u', modifierKey: 'w', unToned: 'ư', toneKey: 's', modifierRuleId: 'mod_uw' },
  ừ: { base: 'u', modifierKey: 'w', unToned: 'ư', toneKey: 'f', modifierRuleId: 'mod_uw' },
  ử: { base: 'u', modifierKey: 'w', unToned: 'ư', toneKey: 'r', modifierRuleId: 'mod_uw' },
  ữ: { base: 'u', modifierKey: 'w', unToned: 'ư', toneKey: 'x', modifierRuleId: 'mod_uw' },
  ự: { base: 'u', modifierKey: 'w', unToned: 'ư', toneKey: 'j', modifierRuleId: 'mod_uw' },
  // y
  y: { base: 'y', modifierKey: null, unToned: 'y', toneKey: null, modifierRuleId: null },
  ý: { base: 'y', modifierKey: null, unToned: 'y', toneKey: 's', modifierRuleId: null },
  ỳ: { base: 'y', modifierKey: null, unToned: 'y', toneKey: 'f', modifierRuleId: null },
  ỷ: { base: 'y', modifierKey: null, unToned: 'y', toneKey: 'r', modifierRuleId: null },
  ỹ: { base: 'y', modifierKey: null, unToned: 'y', toneKey: 'x', modifierRuleId: null },
  ỵ: { base: 'y', modifierKey: null, unToned: 'y', toneKey: 'j', modifierRuleId: null },
};

const CHAR_BY_COMPONENTS = Object.fromEntries(
  Object.entries(VIETNAMESE_CHAR_MAP).map(([ch, info]) => [
    `${info.base}|${info.modifierKey || ''}|${info.toneKey || ''}`,
    ch,
  ])
);

function composeChar(baseChar, modifierKey, toneKey, isUpper) {
  const key = `${baseChar}|${modifierKey || ''}|${toneKey || ''}`;
  const lower = CHAR_BY_COMPONENTS[key] || baseChar;
  return isUpper ? lower.toUpperCase() : lower;
}

/**
 * Chuyển chữ cái Latin ('a'..'z') hoặc khoảng trắng (' ') sang mã phím vật lý e.code.
 */
export function charToKeyCode(ch) {
  if (ch === ' ') return 'Space';
  const upper = String(ch || '').toUpperCase();
  if (/^[A-Z]$/.test(upper)) {
    return `Key${upper}`;
  }
  return null;
}

/**
 * Phân tách một từ / cụm từ tiếng Việt thành chuỗi các bước bấm phím Telex tường minh.
 *
 * @param {string} rawWord - Từ tiếng Việt mục tiêu (VD: "bà", "sữa", "đ", "em bé")
 * @returns {{ word: string, steps: Array<Object>, ruleIds: string[] }}
 */
export function decomposeVietnameseWord(rawWord) {
  const word = String(rawWord || '').normalize('NFC').trim();
  if (!word) {
    return { word: '', steps: [], ruleIds: [] };
  }

  const steps = [];
  const ruleIdSet = new Set();
  const syllables = word.split(' ');
  let committedPrefix = '';

  syllables.forEach((syllable, sIdx) => {
    if (sIdx > 0) {
      committedPrefix += ' ';
      steps.push({
        code: 'Space',
        keyLabel: 'SPACE',
        hint: 'dấu cách',
        preview: committedPrefix,
        ruleId: null,
        isTone: false,
        isModifier: false,
        syllableIndex: sIdx,
        charIndex: -1,
      });
    }

    const chars = Array.from(syllable);
    let currentSyllableChars = [];
    let pendingTone = null;

    chars.forEach((originalChar) => {
      const lowerChar = originalChar.toLowerCase();
      const isUpper = originalChar !== lowerChar;
      const entry = VIETNAMESE_CHAR_MAP[lowerChar];

      if (entry) {
        const displayBase = isUpper ? entry.base.toUpperCase() : entry.base;
        const displayUnToned = isUpper ? entry.unToned.toUpperCase() : entry.unToned;
        const baseIdx = currentSyllableChars.length;

        // Bước 1: bấm phím chữ cái gốc
        currentSyllableChars.push(displayBase);
        steps.push({
          code: charToKeyCode(entry.base),
          keyLabel: entry.base.toUpperCase(),
          hint: null,
          preview: committedPrefix + currentSyllableChars.join(''),
          ruleId: null,
          isTone: false,
          isModifier: false,
          syllableIndex: sIdx,
          charIndex: baseIdx,
          baseChar: entry.base,
          modifierKey: null,
          toneKey: null,
          isUpper,
        });

        // Bước 2 (nếu có): bấm phím tạo mũ/râu/gạch (a, e, o, d, w)
        if (entry.modifierKey) {
          currentSyllableChars[baseIdx] = displayUnToned;
          if (entry.modifierRuleId) {
            ruleIdSet.add(entry.modifierRuleId);
          }
          steps.push({
            code: charToKeyCode(entry.modifierKey),
            keyLabel: entry.modifierKey.toUpperCase(),
            hint: `thành ${displayUnToned}`,
            preview: committedPrefix + currentSyllableChars.join(''),
            ruleId: entry.modifierRuleId,
            isTone: false,
            isModifier: true,
            syllableIndex: sIdx,
            charIndex: baseIdx,
            baseChar: entry.base,
            modifierKey: entry.modifierKey,
            toneKey: null,
            isUpper,
          });
        }

        // Ghi nhận dấu thanh (bấm ở cuối âm tiết cho bé dễ nhớ)
        if (entry.toneKey) {
          pendingTone = {
            toneKey: entry.toneKey,
            charIdx: baseIdx,
            finalChar: originalChar,
            baseChar: entry.base,
            modifierKey: entry.modifierKey,
            isUpper,
          };
        }
      } else if (/^[a-z]$/i.test(lowerChar)) {
        // Phụ âm Latin bình thường
        const baseIdx = currentSyllableChars.length;
        currentSyllableChars.push(originalChar);
        steps.push({
          code: charToKeyCode(lowerChar),
          keyLabel: lowerChar.toUpperCase(),
          hint: null,
          preview: committedPrefix + currentSyllableChars.join(''),
          ruleId: null,
          isTone: false,
          isModifier: false,
          syllableIndex: sIdx,
          charIndex: baseIdx,
          baseChar: lowerChar,
          modifierKey: null,
          toneKey: null,
          isUpper,
        });
      }
    });

    // Bước 3 (nếu có): bấm phím dấu thanh ở cuối âm tiết
    if (pendingTone) {
      const toneMeta = TONE_HINT_BY_KEY[pendingTone.toneKey];
      currentSyllableChars[pendingTone.charIdx] = pendingTone.finalChar;
      if (toneMeta?.ruleId) {
        ruleIdSet.add(toneMeta.ruleId);
      }
      steps.push({
        code: charToKeyCode(pendingTone.toneKey),
        keyLabel: pendingTone.toneKey.toUpperCase(),
        hint: toneMeta ? toneMeta.hint : null,
        preview: committedPrefix + currentSyllableChars.join(''),
        ruleId: toneMeta ? toneMeta.ruleId : null,
        isTone: true,
        isModifier: false,
        syllableIndex: sIdx,
        charIndex: pendingTone.charIdx,
        baseChar: pendingTone.baseChar,
        modifierKey: pendingTone.modifierKey,
        toneKey: pendingTone.toneKey,
        isUpper: pendingTone.isUpper,
      });
    }

    committedPrefix += currentSyllableChars.join('');
  });

  return {
    word,
    steps,
    ruleIds: Array.from(ruleIdSet),
  };
}

/**
 * Chuẩn hóa phím vật lý từ KeyboardEvent dựa trên `e.code`
 * để bé không bao giờ bị kẹt dù đang bật Unikey / EVKey / bộ gõ tiếng Việt.
 *
 * @param {KeyboardEvent | { code?: string, key?: string }} event
 * @returns {string | null} Mã phím vật lý hợp lệ ('KeyA'..'KeyZ', 'Space') hoặc null
 */
export function normalizePhysicalKey(event) {
  if (!event) return null;
  const { code, key } = event;

  if (typeof code === 'string') {
    if (/^Key[A-Z]$/.test(code) || code === 'Space') {
      return code;
    }
  }

  // Fallback chỉ khi môi trường không có e.code (ví dụ bàn phím ảo trên một số thiết bị di động)
  if (typeof key === 'string') {
    if (key === ' ') return 'Space';
    if (/^[a-zA-Z]$/.test(key)) {
      return `Key${key.toUpperCase()}`;
    }
  }

  return null;
}

/**
 * Phát hiện xem hệ điều hành / Unikey / EVKey / IME có đang can thiệp vào phím gõ không.
 * Lưu ý: chỉ dùng để hiện nhắc nhở thân thiện, KHÔNG chặn bé gõ.
 *
 * @param {KeyboardEvent | { code?: string, key?: string, isComposing?: boolean, keyCode?: number }} event
 * @returns {boolean}
 */
export function detectImeInterference(event) {
  if (!event) return false;

  if (event.isComposing === true) return true;
  if (event.key === 'Process' || event.key === 'Dead') return true;
  if (event.keyCode === 229) return true;

  // Nếu phím vật lý là KeyA..KeyZ nhưng e.key trả ra ký tự có dấu tiếng Việt hoặc khác ký tự Latin gốc
  if (typeof event.code === 'string' && /^Key[A-Z]$/.test(event.code)) {
    const expectedLetter = event.code.slice(3).toLowerCase();
    if (
      typeof event.key === 'string' &&
      event.key.length === 1 &&
      event.key.toLowerCase() !== expectedLetter
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Tính lại chuỗi preview cho toàn bộ mảng steps sau khi sắp xếp lại thứ tự gõ Telex linh hoạt.
 */
export function rebuildPreviews(steps) {
  let committedPrefix = '';
  let activeSyllable = 0;
  let charStates = [];

  return steps.map((step) => {
    if (step.code === 'Space') {
      committedPrefix += charStates.map((c) => composeChar(c.baseChar, c.modifierKey, c.toneKey, c.isUpper)).join('') + ' ';
      charStates = [];
      activeSyllable = step.syllableIndex;
      return { ...step, preview: committedPrefix };
    }

    if (step.syllableIndex !== activeSyllable) {
      committedPrefix += charStates.map((c) => composeChar(c.baseChar, c.modifierKey, c.toneKey, c.isUpper)).join('');
      charStates = [];
      activeSyllable = step.syllableIndex;
    }

    if (step.isModifier) {
      const target = charStates[step.charIndex];
      if (target) {
        target.modifierKey = step.modifierKey;
      }
      if (Array.isArray(step.extraCharIndices)) {
        for (const extraIdx of step.extraCharIndices) {
          if (charStates[extraIdx]) {
            charStates[extraIdx].modifierKey = step.modifierKey;
          }
        }
      }
    } else if (step.isTone) {
      const target = charStates[step.charIndex];
      if (target) {
        target.toneKey = step.toneKey;
      }
    } else {
      charStates[step.charIndex] = {
        baseChar: step.baseChar,
        modifierKey: step.autoModifierKey || null,
        toneKey: null,
        isUpper: Boolean(step.isUpper),
      };
    }

    const currentSyllableText = charStates
      .filter(Boolean)
      .map((c) => composeChar(c.baseChar, c.modifierKey, c.toneKey, c.isUpper))
      .join('');

    return {
      ...step,
      preview: committedPrefix + currentSyllableText,
    };
  });
}

/**
 * Suy luận mã phím Telex từ e.key khi IME (EVKey/OpenKey/Unikey/macOS Telex)
 * nuốt phím vật lý và bơm ký tự tiếng Việt đã ghép (ví dụ 'á', 'đ', 'ố').
 */
function inferKeyCodesFromVietnameseKey(event) {
  if (!event || typeof event.key !== 'string') return [];
  const normalized = event.key.normalize('NFC').toLowerCase();
  const entry = VIETNAMESE_CHAR_MAP[normalized];
  if (!entry || (!entry.toneKey && !entry.modifierKey)) return [];

  const candidates = [];
  if (entry.toneKey) {
    candidates.push({
      code: charToKeyCode(entry.toneKey),
      baseChar: entry.base,
      kind: 'tone',
    });
  }
  if (entry.modifierKey) {
    candidates.push({
      code: charToKeyCode(entry.modifierKey),
      baseChar: entry.base,
      kind: 'modifier',
    });
  }
  return candidates;
}

/**
 * Khi người dùng gõ 'uo' rồi bấm 1 phím 'w' (quy tắc Telex chuẩn: uo + w = ươ),
 * gộp bước 'w' thứ 2 cùng âm tiết vào bước 'w' hiện tại nếu cả 2 chữ 'u' và 'o' đã được gõ.
 */
function mergeUoWSteps(steps, completedStepIndex) {
  const step = steps[completedStepIndex];
  if (!step || !step.isModifier || step.modifierKey !== 'w') return steps;

  const sameSyllable = step.syllableIndex;
  const typedChars = new Map();
  for (let i = 0; i <= completedStepIndex; i += 1) {
    const s = steps[i];
    if (!s.isModifier && !s.isTone && s.code !== 'Space' && s.syllableIndex === sameSyllable) {
      typedChars.set(s.charIndex, s.baseChar);
    }
  }

  for (let j = completedStepIndex + 1; j < steps.length; j += 1) {
    const other = steps[j];
    if (other.code === 'Space' || other.syllableIndex !== sameSyllable) break;
    if (
      other.isModifier &&
      other.modifierKey === 'w' &&
      Math.abs(other.charIndex - step.charIndex) === 1 &&
      typedChars.has(step.charIndex) &&
      typedChars.has(other.charIndex)
    ) {
      const pair = [typedChars.get(step.charIndex), typedChars.get(other.charIndex)].sort().join('');
      if (pair === 'ou') {
        const merged = steps.map((s, idx) =>
          idx === completedStepIndex
            ? { ...s, extraCharIndices: [...(s.extraCharIndices || []), other.charIndex] }
            : s
        );
        merged.splice(j, 1);
        return rebuildPreviews(merged);
      }
    }
  }

  return steps;
}

function matchesStepCode(step, candidateCode) {
  if (!step || !candidateCode) return false;
  if (step.code === candidateCode) return true;
  // Cho phép 'uu' -> 'ư' (phím U thứ 2 đóng vai trò phím W cho chữ u)
  if (candidateCode === 'KeyU' && step.isModifier && step.modifierKey === 'w' && step.baseChar === 'u') {
    return true;
  }
  return false;
}

function findFlexibleMatchIndex(steps, currentStepIndex, physicalCode) {
  const currentStep = steps[currentStepIndex];
  if (!currentStep || currentStep.code === 'Space') return -1;

  const currentSyllable = currentStep.syllableIndex;

  for (let j = currentStepIndex + 1; j < steps.length; j += 1) {
    const candidate = steps[j];
    if (candidate.code === 'Space' || candidate.syllableIndex !== currentSyllable) {
      break;
    }
    if (!matchesStepCode(candidate, physicalCode)) continue;

    if (candidate.isTone || candidate.isModifier) {
      const baseTyped = steps
        .slice(0, currentStepIndex)
        .some(
          (s) =>
            !s.isTone &&
            !s.isModifier &&
            s.syllableIndex === currentSyllable &&
            s.charIndex === candidate.charIndex
        );
      if (baseTyped) return j;
    } else {
      const skippedAllDecorators = steps
        .slice(currentStepIndex, j)
        .every((s) => s.isModifier || s.isTone);
      if (skippedAllDecorators) return j;
    }
  }

  return -1;
}

function tryMatchCode(steps, currentStepIndex, candidateCode) {
  const currentStep = steps[currentStepIndex];
  if (!currentStep || !candidateCode) return null;

  if (matchesStepCode(currentStep, candidateCode)) {
    const updatedSteps = mergeUoWSteps(steps, currentStepIndex);
    const nextStepIndex = currentStepIndex + 1;
    return {
      nextStepIndex,
      isWordComplete: nextStepIndex >= updatedSteps.length,
      preview: updatedSteps[currentStepIndex].preview,
      completedStep: updatedSteps[currentStepIndex],
      updatedSteps,
    };
  }

  // Cho phép bấm thẳng 1 phím 'w' -> 'ư' khi bước hiện tại là chữ 'u' có dấu móc 'w'
  if (
    candidateCode === 'KeyW' &&
    !currentStep.isModifier &&
    !currentStep.isTone &&
    currentStep.baseChar === 'u'
  ) {
    const modIdx = steps.findIndex(
      (s, idx) =>
        idx > currentStepIndex &&
        s.syllableIndex === currentStep.syllableIndex &&
        s.isModifier &&
        s.modifierKey === 'w' &&
        s.charIndex === currentStep.charIndex
    );
    if (modIdx !== -1) {
      const merged = steps.map((s, idx) =>
        idx === currentStepIndex ? { ...s, code: 'KeyW', keyLabel: 'W', autoModifierKey: 'w' } : s
      );
      merged.splice(modIdx, 1);
      const updatedSteps = rebuildPreviews(merged);
      const nextStepIndex = currentStepIndex + 1;
      return {
        nextStepIndex,
        isWordComplete: nextStepIndex >= updatedSteps.length,
        preview: updatedSteps[currentStepIndex].preview,
        completedStep: updatedSteps[currentStepIndex],
        updatedSteps,
      };
    }
  }

  const flexIndex = findFlexibleMatchIndex(steps, currentStepIndex, candidateCode);
  if (flexIndex !== -1) {
    const reordered = [...steps];
    const [picked] = reordered.splice(flexIndex, 1);
    reordered.splice(currentStepIndex, 0, picked);
    const rebuilt = rebuildPreviews(reordered);
    const updatedSteps = mergeUoWSteps(rebuilt, currentStepIndex);
    const nextStepIndex = currentStepIndex + 1;
    return {
      nextStepIndex,
      isWordComplete: nextStepIndex >= updatedSteps.length,
      preview: updatedSteps[currentStepIndex].preview,
      completedStep: updatedSteps[currentStepIndex],
      updatedSteps,
    };
  }

  return null;
}

/**
 * Xử lý một lượt bấm phím so với từ và bước hiện tại.
 * Hỗ trợ thứ tự bấm Telex linh hoạt trong cùng một âm tiết (ví dụ cún: c-u-s-n hoặc c-u-n-s),
 * quy tắc uo + w = ươ, và suy luận phím khi IME bơm ký tự tiếng Việt đã ghép.
 */
export function evaluateKeypress(event, steps, currentStepIndex) {
  const physicalCode = normalizePhysicalKey(event);
  const imeCandidates = inferKeyCodesFromVietnameseKey(event);
  const imeDetected = detectImeInterference(event) || imeCandidates.length > 0;

  if (!physicalCode && imeCandidates.length === 0) {
    return {
      ignored: true,
      isCorrect: false,
      physicalCode: null,
      imeDetected,
      expectedCode: steps[currentStepIndex]?.code || null,
      updatedSteps: steps,
    };
  }

  const currentStep = steps[currentStepIndex];
  if (!currentStep) {
    return {
      ignored: true,
      isCorrect: false,
      physicalCode: physicalCode || imeCandidates[0]?.code || null,
      imeDetected,
      expectedCode: null,
      updatedSteps: steps,
    };
  }

  // Ưu tiên 1: khớp theo phím vật lý e.code
  if (physicalCode) {
    const directMatch = tryMatchCode(steps, currentStepIndex, physicalCode);
    if (directMatch) {
      return {
        ignored: false,
        isCorrect: true,
        physicalCode,
        imeDetected,
        expectedCode: currentStep.code,
        ...directMatch,
      };
    }
  }

  // Ưu tiên 2: khi IME nuốt phím vật lý và bơm ký tự tiếng Việt đã ghép (e.g. 'á', 'đ', 'ố')
  for (const cand of imeCandidates) {
    const imeMatch = tryMatchCode(steps, currentStepIndex, cand.code);
    if (imeMatch && imeMatch.completedStep?.baseChar === cand.baseChar) {
      return {
        ignored: false,
        isCorrect: true,
        physicalCode: cand.code,
        imeDetected: true,
        expectedCode: currentStep.code,
        ...imeMatch,
      };
    }
  }

  return {
    ignored: false,
    isCorrect: false,
    physicalCode: physicalCode || imeCandidates[0]?.code || null,
    imeDetected,
    expectedCode: currentStep.code,
    nextStepIndex: currentStepIndex,
    isWordComplete: false,
    preview: steps[currentStepIndex - 1]?.preview || '',
    completedStep: null,
    updatedSteps: steps,
  };
}
