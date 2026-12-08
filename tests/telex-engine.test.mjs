import assert from 'node:assert/strict';
import {
  decomposeVietnameseWord,
  normalizePhysicalKey,
  detectImeInterference,
  evaluateKeypress,
} from '../src/engine/TelexEngine.js';
import { CURRICULUM_LEVELS, pickSessionItems, calculateStars } from '../src/data/curriculum.js';

let passed = 0;

function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log('🧪 Chạy bộ kiểm thử đơn vị TelexEngine & Curriculum...\n');

// 1. Kiểm tra toàn bộ 3 cấp độ trong curriculum
test('Kiểm tra cấu trúc 3 cấp độ và toàn bộ từ mục tiêu', () => {
  assert.equal(CURRICULUM_LEVELS.length, 3, 'Phải có đúng 3 cấp độ');

  let totalWords = 0;
  for (const level of CURRICULUM_LEVELS) {
    assert.ok(level.items.length > 0, `Cấp ${level.id} không được rỗng`);
    for (const item of level.items) {
      totalWords += 1;
      const res = decomposeVietnameseWord(item.word);
      assert.ok(res.steps.length > 0, `Từ "${item.word}" phải có ít nhất 1 bước`);

      // Mô phỏng gõ từng phím e.code từ đầu đến cuối
      let stepIdx = 0;
      let lastPreview = '';
      for (const step of res.steps) {
        assert.match(step.code, /^(Key[A-Z]|Space)$/, `Mã phím không hợp lệ: ${step.code}`);
        const evalRes = evaluateKeypress({ code: step.code, key: '' }, res.steps, stepIdx);
        assert.equal(evalRes.ignored, false);
        assert.equal(evalRes.isCorrect, true, `Bước ${stepIdx} của "${item.word}" phải đúng`);
        lastPreview = evalRes.preview;
        stepIdx = evalRes.nextStepIndex;
      }

      assert.equal(stepIdx, res.steps.length, `Phải đi hết mọi bước của "${item.word}"`);
      assert.equal(
        lastPreview,
        item.word.normalize('NFC'),
        `Preview cuối "${lastPreview}" phải khớp từ "${item.word}"`
      );
    }
  }
  console.log(`    → Đã xác minh thành công ${totalWords} từ trên cả 3 cấp độ.`);
});

// 2. Kiểm tra chính xác chuỗi bước cho 7 chữ có mũ & râu (Cấp 2)
test('Kiểm tra chuỗi e.code & preview cho 7 chữ đặc biệt (â, ă, đ, ê, ô, ơ, ư)', () => {
  const expectedSpecials = [
    { word: 'â', codes: ['KeyA', 'KeyA'], previews: ['a', 'â'], ruleId: 'mod_aa' },
    { word: 'ă', codes: ['KeyA', 'KeyW'], previews: ['a', 'ă'], ruleId: 'mod_aw' },
    { word: 'đ', codes: ['KeyD', 'KeyD'], previews: ['d', 'đ'], ruleId: 'mod_dd' },
    { word: 'ê', codes: ['KeyE', 'KeyE'], previews: ['e', 'ê'], ruleId: 'mod_ee' },
    { word: 'ô', codes: ['KeyO', 'KeyO'], previews: ['o', 'ô'], ruleId: 'mod_oo' },
    { word: 'ơ', codes: ['KeyO', 'KeyW'], previews: ['o', 'ơ'], ruleId: 'mod_ow' },
    { word: 'ư', codes: ['KeyU', 'KeyW'], previews: ['u', 'ư'], ruleId: 'mod_uw' },
  ];

  for (const spec of expectedSpecials) {
    const res = decomposeVietnameseWord(spec.word);
    assert.deepEqual(
      res.steps.map((s) => s.code),
      spec.codes
    );
    assert.deepEqual(
      res.steps.map((s) => s.preview),
      spec.previews
    );
    assert.equal(res.steps[1].ruleId, spec.ruleId);
  }
});

// 3. Kiểm tra chính xác từ ghép 5 dấu thanh & tổ hợp phức tạp (bà, bố, mẹ, thỏ, mèo, ngã, sữa)
test('Kiểm tra chuỗi bước & preview trung gian cho các từ có dấu thanh', () => {
  const cases = [
    {
      word: 'bà',
      codes: ['KeyB', 'KeyA', 'KeyF'],
      previews: ['b', 'ba', 'bà'],
    },
    {
      word: 'bố',
      codes: ['KeyB', 'KeyO', 'KeyO', 'KeyS'],
      previews: ['b', 'bo', 'bô', 'bố'],
    },
    {
      word: 'mẹ',
      codes: ['KeyM', 'KeyE', 'KeyJ'],
      previews: ['m', 'me', 'mẹ'],
    },
    {
      word: 'thỏ',
      codes: ['KeyT', 'KeyH', 'KeyO', 'KeyR'],
      previews: ['t', 'th', 'tho', 'thỏ'],
    },
    {
      word: 'sữa',
      codes: ['KeyS', 'KeyU', 'KeyW', 'KeyA', 'KeyX'],
      previews: ['s', 'su', 'sư', 'sưa', 'sữa'],
    },
    {
      word: 'em bé',
      codes: ['KeyE', 'KeyM', 'Space', 'KeyB', 'KeyE', 'KeyS'],
      previews: ['e', 'em', 'em ', 'em b', 'em be', 'em bé'],
    },
  ];

  for (const c of cases) {
    const res = decomposeVietnameseWord(c.word);
    assert.deepEqual(
      res.steps.map((s) => s.code),
      c.codes,
      `Sai chuỗi code của "${c.word}"`
    );
    assert.deepEqual(
      res.steps.map((s) => s.preview),
      c.previews,
      `Sai chuỗi preview của "${c.word}"`
    );
  }
});

// 4. Kiểm tra phát hiện IME nhưng KHÔNG chặn bé gõ bằng e.code
test('Phát hiện can thiệp IME (Unikey/EVKey) nhưng vẫn nhận đúng phím vật lý e.code', () => {
  const { steps } = decomposeVietnameseWord('bà'); // KeyB -> KeyA -> KeyF

  // Giả lập bộ gõ tiếng Việt đang bật khi bé bấm phím F (trả về key='Process', isComposing=true)
  const imeEvent1 = { code: 'KeyF', key: 'Process', isComposing: true, keyCode: 229 };
  assert.equal(detectImeInterference(imeEvent1), true);
  assert.equal(normalizePhysicalKey(imeEvent1), 'KeyF');

  const evalRes1 = evaluateKeypress(imeEvent1, steps, 2);
  assert.equal(evalRes1.imeDetected, true);
  assert.equal(evalRes1.isCorrect, true);
  assert.equal(evalRes1.isWordComplete, true);
  assert.equal(evalRes1.preview, 'bà');

  // Giả lập bộ gõ đổi KeyA thành 'â'
  const imeEvent2 = { code: 'KeyA', key: 'â', isComposing: false, keyCode: 65 };
  assert.equal(detectImeInterference(imeEvent2), true);
  const evalRes2 = evaluateKeypress(imeEvent2, steps, 1);
  assert.equal(evalRes2.isCorrect, true);
  assert.equal(evalRes2.preview, 'ba');

  // Phím Latin bình thường không báo IME
  const cleanEvent = { code: 'KeyB', key: 'b', isComposing: false, keyCode: 66 };
  assert.equal(detectImeInterference(cleanEvent), false);
});

// 5. Kiểm tra Zero-Stress: luôn đạt 1–3 sao, không bao giờ 0 sao
test('Tính sao thưởng luôn từ 1 đến 3 sao (Zero-Stress)', () => {
  assert.equal(calculateStars(20, 0), 3);
  assert.equal(calculateStars(20, 2), 3);
  assert.equal(calculateStars(10, 5), 2);
  assert.equal(calculateStars(5, 50), 1);
});

// 6. Kiểm tra thứ tự bấm Telex linh hoạt trong cùng âm tiết
test('Hỗ trợ thứ tự bấm Telex linh hoạt (dấu/mũ trước hoặc sau phụ âm cuối)', () => {
  const flexCases = [
    {
      word: 'cún',
      codes: ['KeyC', 'KeyU', 'KeyS', 'KeyN'],
      previews: ['c', 'cu', 'cú', 'cún'],
    },
    {
      word: 'cún',
      codes: ['KeyC', 'KeyU', 'KeyN', 'KeyS'],
      previews: ['c', 'cu', 'cun', 'cún'],
    },
    {
      word: 'bố',
      codes: ['KeyB', 'KeyO', 'KeyS', 'KeyO'],
      previews: ['b', 'bo', 'bó', 'bố'],
    },
    {
      word: 'mèo',
      codes: ['KeyM', 'KeyE', 'KeyF', 'KeyO'],
      previews: ['m', 'me', 'mè', 'mèo'],
    },
    {
      word: 'sữa',
      codes: ['KeyS', 'KeyU', 'KeyW', 'KeyX', 'KeyA'],
      previews: ['s', 'su', 'sư', 'sữ', 'sữa'],
    },
    {
      word: 'sữa',
      codes: ['KeyS', 'KeyU', 'KeyA', 'KeyW', 'KeyX'],
      previews: ['s', 'su', 'sua', 'sưa', 'sữa'],
    },
    {
      word: 'ngựa',
      codes: ['KeyN', 'KeyG', 'KeyU', 'KeyW', 'KeyJ', 'KeyA'],
      previews: ['n', 'ng', 'ngu', 'ngư', 'ngự', 'ngựa'],
    },
    {
      word: 'ngựa',
      codes: ['KeyN', 'KeyG', 'KeyU', 'KeyA', 'KeyW', 'KeyJ'],
      previews: ['n', 'ng', 'ngu', 'ngua', 'ngưa', 'ngựa'],
    },
  ];

  for (const fc of flexCases) {
    let { steps } = decomposeVietnameseWord(fc.word);
    let stepIdx = 0;
    const actualPreviews = [];
    for (let i = 0; i < fc.codes.length; i += 1) {
      const evalRes = evaluateKeypress({ code: fc.codes[i], key: '' }, steps, stepIdx);
      assert.equal(evalRes.isCorrect, true, `Từ "${fc.word}" gõ ${fc.codes.join('-')} bị báo sai ở bước ${i}`);
      steps = evalRes.updatedSteps;
      stepIdx = evalRes.nextStepIndex;
      actualPreviews.push(evalRes.preview);
      if (i === fc.codes.length - 1) {
        assert.equal(evalRes.isWordComplete, true);
      }
    }
    assert.deepEqual(actualPreviews, fc.previews, `Sai preview cho "${fc.word}" (${fc.codes.join('-')})`);
  }
});

// 7. Kiểm tra cấu hình ẩn chỉ dẫn & xáo trộn không lặp bộ cũ
test('Ẩn chỉ dẫn ở cả 3 cấp và pickSessionItems đổi bộ chữ mỗi lượt chơi', () => {
  assert.equal(CURRICULUM_LEVELS[0].showKeyGuide, false);
  assert.equal(CURRICULUM_LEVELS[1].showKeyGuide, false);
  assert.equal(CURRICULUM_LEVELS[2].showKeyGuide, false);

  for (const level of CURRICULUM_LEVELS) {
    const first = pickSessionItems(level, []);
    assert.equal(first.length, level.wordsPerSession);
    const firstWords = first.map((it) => it.word);

    const second = pickSessionItems(level, firstWords);
    assert.equal(second.length, level.wordsPerSession);
    const secondWords = second.map((it) => it.word);

    assert.notDeepEqual(secondWords, firstWords, `Cấp ${level.id} bị lặp nguyên bộ chữ cũ`);
  }
});

// 8. Kiểm tra quy tắc ươ với 1 phím w (b u o w m s) lẫn 2 phím w (b u w o w m s)
test('Hỗ trợ nguyên âm đôi ươ với 1 phím w (uo+w=ươ) và 2 phím w', () => {
  const oneW = [
    { word: 'bướm', codes: ['KeyB', 'KeyU', 'KeyO', 'KeyW', 'KeyM', 'KeyS'], previews: ['b', 'bu', 'buo', 'bươ', 'bươm', 'bướm'] },
    { word: 'bưởi', codes: ['KeyB', 'KeyU', 'KeyO', 'KeyW', 'KeyI', 'KeyR'], previews: ['b', 'bu', 'buo', 'bươ', 'bươi', 'bưởi'] },
    { word: 'bướm', codes: ['KeyB', 'KeyU', 'KeyW', 'KeyO', 'KeyW', 'KeyM', 'KeyS'], previews: ['b', 'bu', 'bư', 'bưo', 'bươ', 'bươm', 'bướm'] },
  ];

  for (const tc of oneW) {
    let { steps } = decomposeVietnameseWord(tc.word);
    let stepIdx = 0;
    const previews = [];
    for (let i = 0; i < tc.codes.length; i += 1) {
      const evalRes = evaluateKeypress({ code: tc.codes[i], key: '' }, steps, stepIdx);
      assert.equal(evalRes.isCorrect, true, `Từ "${tc.word}" bị báo sai ở bước ${i} (${tc.codes[i]})`);
      steps = evalRes.updatedSteps;
      stepIdx = evalRes.nextStepIndex;
      previews.push(evalRes.preview);
      if (i === tc.codes.length - 1) {
        assert.equal(evalRes.isWordComplete, true);
      }
    }
    assert.deepEqual(previews, tc.previews);
  }
});

// 9. Kiểm tra IME nuốt phím vật lý và bơm ký tự tiếng Việt đã ghép (e.g. 'á', 'đ', 'ố')
test('Nhận đúng khi IME bơm ký tự tiếng Việt đã ghép thay vì e.code', () => {
  // 'cá' -> bước 2 cần KeyS trên 'a'; IME bơm { code: '', key: 'á' } hoặc { code: 'KeyA', key: 'á' }
  const ca = decomposeVietnameseWord('cá').steps;
  const res1 = evaluateKeypress({ code: '', key: 'á', isComposing: false }, ca, 2);
  assert.equal(res1.isCorrect, true);
  assert.equal(res1.isWordComplete, true);
  assert.equal(res1.preview, 'cá');

  const res2 = evaluateKeypress({ code: 'KeyA', key: 'á', isComposing: false }, ca, 2);
  assert.equal(res2.isCorrect, true);
  assert.equal(res2.preview, 'cá');

  // 'đá' -> bước 1 cần KeyD trên 'd'; IME bơm { code: '', key: 'đ' }
  const da = decomposeVietnameseWord('đá').steps;
  const res3 = evaluateKeypress({ code: '', key: 'đ', isComposing: false }, da, 1);
  assert.equal(res3.isCorrect, true);
  assert.equal(res3.preview, 'đ');

  // 'bố' -> bước 3 cần KeyS trên 'o'; IME bơm { code: '', key: 'ố' }
  const bo = decomposeVietnameseWord('bố').steps;
  const res4 = evaluateKeypress({ code: '', key: 'ố', isComposing: false }, bo, 3);
  assert.equal(res4.isCorrect, true);
  assert.equal(res4.isWordComplete, true);
  assert.equal(res4.preview, 'bố');

  // Gõ nhầm dấu 'f' khi đang cần 's' -> IME bơm { code: '', key: 'à' } -> phải báo sai
  const wrongRes = evaluateKeypress({ code: '', key: 'à', isComposing: false }, ca, 2);
  assert.equal(wrongRes.ignored, false);
  assert.equal(wrongRes.isCorrect, false);
});

// 10. Kiểm tra cân bằng tuyệt đối 5 dấu thanh ở cả 3 cấp độ qua 20 lượt chơi
test('Cấp 1, 2 & 3 luôn cân bằng đúng 2 từ mỗi dấu thanh (s, f, r, x, j) trong mỗi lượt', () => {
  for (const levelId of [1, 2, 3]) {
    const level = CURRICULUM_LEVELS.find((l) => l.id === levelId);
    let prev = [];
    for (let round = 0; round < 20; round += 1) {
      const picked = pickSessionItems(level, prev);
      assert.equal(picked.length, 10, `Cấp ${levelId} phải có đúng 10 từ/lượt`);
      const counts = { s: 0, f: 0, r: 0, x: 0, j: 0 };
      for (const item of picked) {
        counts[item.tone] = (counts[item.tone] || 0) + 1;
      }
      assert.deepEqual(counts, { s: 2, f: 2, r: 2, x: 2, j: 2 }, `Mất cân bằng dấu ở Cấp ${levelId} lượt ${round}`);
      prev = picked.map((it) => it.word);
    }
  }
});

// 11. Kiểm tra uu, w và uw đều ra chữ ư
test('Hỗ trợ cả 3 cách gõ uu, w và uw đều ra chữ ư', () => {
  const cases = [
    { word: 'chữ', codes: ['KeyC', 'KeyH', 'KeyU', 'KeyW', 'KeyX'], previews: ['c', 'ch', 'chu', 'chư', 'chữ'] },
    { word: 'chữ', codes: ['KeyC', 'KeyH', 'KeyU', 'KeyU', 'KeyX'], previews: ['c', 'ch', 'chu', 'chư', 'chữ'] },
    { word: 'chữ', codes: ['KeyC', 'KeyH', 'KeyW', 'KeyX'], previews: ['c', 'ch', 'chư', 'chữ'] },
    { word: 'sữa', codes: ['KeyS', 'KeyW', 'KeyA', 'KeyX'], previews: ['s', 'sư', 'sưa', 'sữa'] },
    { word: 'sữa', codes: ['KeyS', 'KeyU', 'KeyU', 'KeyA', 'KeyX'], previews: ['s', 'su', 'sư', 'sưa', 'sữa'] },
    { word: 'bướm', codes: ['KeyB', 'KeyW', 'KeyO', 'KeyW', 'KeyM', 'KeyS'], previews: ['b', 'bư', 'bưo', 'bươ', 'bươm', 'bướm'] },
    { word: 'cửa', codes: ['KeyC', 'KeyW', 'KeyA', 'KeyR'], previews: ['c', 'cư', 'cưa', 'cửa'] },
  ];

  for (const tc of cases) {
    let { steps } = decomposeVietnameseWord(tc.word);
    let stepIdx = 0;
    const previews = [];
    for (let i = 0; i < tc.codes.length; i += 1) {
      const evalRes = evaluateKeypress({ code: tc.codes[i], key: '' }, steps, stepIdx);
      assert.equal(evalRes.isCorrect, true, `Từ "${tc.word}" gõ ${tc.codes.join('-')} bị sai ở bước ${i}`);
      steps = evalRes.updatedSteps;
      stepIdx = evalRes.nextStepIndex;
      previews.push(evalRes.preview);
      if (i === tc.codes.length - 1) {
        assert.equal(evalRes.isWordComplete, true);
      }
    }
    assert.deepEqual(previews, tc.previews);
  }

  // Đảm bảo từ có chữ u thường (không có móc ư, như 'cún') KHÔNG nhận 'w' thành 'ư'
  const cunSteps = decomposeVietnameseWord('cún').steps;
  const wrongW = evaluateKeypress({ code: 'KeyW', key: 'w' }, cunSteps, 1);
  assert.equal(wrongW.isCorrect, false);
});

console.log(`\n✅ TẤT CẢ ${passed}/${passed} TEST SUITE ĐỀU PASS 100%!`);
