import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const KEYBOARD_ROWS = [
  [
    { code: 'KeyQ', label: 'Q', hand: 'left' },
    { code: 'KeyW', label: 'W', hand: 'left' },
    { code: 'KeyE', label: 'E', hand: 'left' },
    { code: 'KeyR', label: 'R', hand: 'left' },
    { code: 'KeyT', label: 'T', hand: 'left' },
    { code: 'KeyY', label: 'Y', hand: 'right' },
    { code: 'KeyU', label: 'U', hand: 'right' },
    { code: 'KeyI', label: 'I', hand: 'right' },
    { code: 'KeyO', label: 'O', hand: 'right' },
    { code: 'KeyP', label: 'P', hand: 'right' },
  ],
  [
    { code: 'KeyA', label: 'A', hand: 'left' },
    { code: 'KeyS', label: 'S', hand: 'left' },
    { code: 'KeyD', label: 'D', hand: 'left' },
    { code: 'KeyF', label: 'F', hand: 'left', homeKey: true },
    { code: 'KeyG', label: 'G', hand: 'left' },
    { code: 'KeyH', label: 'H', hand: 'right' },
    { code: 'KeyJ', label: 'J', hand: 'right', homeKey: true },
    { code: 'KeyK', label: 'K', hand: 'right' },
    { code: 'KeyL', label: 'L', hand: 'right' },
  ],
  [
    { code: 'KeyZ', label: 'Z', hand: 'left' },
    { code: 'KeyX', label: 'X', hand: 'left' },
    { code: 'KeyC', label: 'C', hand: 'left' },
    { code: 'KeyV', label: 'V', hand: 'left' },
    { code: 'KeyB', label: 'B', hand: 'left' },
    { code: 'KeyN', label: 'N', hand: 'right' },
    { code: 'KeyM', label: 'M', hand: 'right' },
  ],
];

const POP_PARTICLES = [
  { id: 1, x: -18, y: -28, char: '★', color: '#F59E0B' },
  { id: 2, x: 0, y: -36, char: '✦', color: '#0B7A69' },
  { id: 3, x: 18, y: -26, char: '★', color: '#C43E1E' },
];

export default function VirtualKeyboard({
  targetCode = null,
  activePressedCode = null,
  justCorrectCode = null,
  isErrorHint = false,
  onVirtualKeyPress,
}) {
  const getKeyClasses = (key) => {
    const isTarget = targetCode === key.code;
    const isPressed = activePressedCode === key.code;
    const isJustCorrect = justCorrectCode === key.code;

    const base =
      'relative flex flex-col items-center justify-center rounded-2xl font-display text-xl font-extrabold transition-all duration-100 select-none cursor-pointer focus:outline-none';

    let colorStyle = '';
    if (isJustCorrect) {
      colorStyle = 'bg-[#86EFAC] text-[#2D2640] border-2 border-[#16A34A] border-b-2 translate-y-0.5';
    } else if (isTarget) {
      colorStyle = isErrorHint
        ? 'bg-[#FDE047] text-[#2D2640] border-[3px] border-[#C43E1E] border-b-4 ring-4 ring-[#F59E0B]/70 scale-110 z-10'
        : 'bg-[#FDE047] text-[#2D2640] border-2 border-[#CA8A04] border-b-4 ring-4 ring-[#FDE047]/50 animate-pulse z-10';
    } else if (key.hand === 'left') {
      colorStyle = key.homeKey
        ? 'bg-[#E0F2FE] text-[#0C4A6E] border-[2.5px] border-[#D97706] border-b-4'
        : 'bg-[#E0F2FE] text-[#0C4A6E] border-2 border-[#BAE6FD] border-b-4 hover:brightness-95';
    } else {
      colorStyle = key.homeKey
        ? 'bg-[#FCE7F3] text-[#701A75] border-[2.5px] border-[#D97706] border-b-4'
        : 'bg-[#FCE7F3] text-[#701A75] border-2 border-[#FBCFE8] border-b-4 hover:brightness-95';
    }

    const pressStyle = isPressed && !isJustCorrect ? 'translate-y-0.5 border-b-2 brightness-95' : '';
    return `${base} ${colorStyle} ${pressStyle}`;
  };

  const isSpaceTarget = targetCode === 'Space';
  const isSpaceCorrect = justCorrectCode === 'Space';
  const isSpacePressed = activePressedCode === 'Space';

  return (
    <section
      aria-label="Bàn phím ảo hỗ trợ gõ Telex"
      className="w-full max-w-4xl rounded-3xl border-2 border-[#EFE3D0] bg-[#FFFDF9] px-3 py-3 shadow-soft sm:px-5 sm:py-4 no-select"
    >
      <div className="flex flex-col items-center gap-2">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className="flex w-full justify-center gap-1.5 sm:gap-2"
            style={{
              paddingLeft: rowIndex === 1 ? '1.25rem' : rowIndex === 2 ? '2.5rem' : '0',
              paddingRight: rowIndex === 1 ? '0.5rem' : rowIndex === 2 ? '1.5rem' : '0',
            }}
          >
            {row.map((key) => {
              const isJustCorrect = justCorrectCode === key.code;
              return (
                <button
                  key={key.code}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onVirtualKeyPress?.(key.code);
                  }}
                  aria-label={`Phím ${key.label}`}
                  className={`${getKeyClasses(key)} h-12 w-11 sm:h-[54px] sm:w-[62px]`}
                >
                  <span className="leading-none">{key.label}</span>

                  {/* Gờ nổi định vị cho phím F và J */}
                  {key.homeKey && (
                    <span
                      aria-hidden="true"
                      className="mt-1 h-[3px] w-4 rounded-full bg-[#D97706]"
                    />
                  )}

                  {/* Hiệu ứng Key Ripple & Pop khi bấm đúng */}
                  <AnimatePresence>
                    {isJustCorrect && (
                      <div className="pointer-events-none absolute inset-0 overflow-visible">
                        <motion.span
                          initial={{ scale: 0.7, opacity: 0.8 }}
                          animate={{ scale: 1.5, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.35 }}
                          className="absolute inset-0 rounded-2xl border-2 border-[#16A34A]"
                        />
                        {POP_PARTICLES.map((p) => (
                          <motion.span
                            key={p.id}
                            initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
                            animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                            style={{ color: p.color }}
                            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-sm font-bold"
                          >
                            {p.char}
                          </motion.span>
                        ))}
                      </div>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>
        ))}

        {/* Hàng phím Space (Ngón cái) */}
        <div className="mt-0.5 flex w-full justify-center">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onVirtualKeyPress?.('Space');
            }}
            aria-label="Phím cách Space"
            className={`relative flex h-11 w-64 items-center justify-center gap-2 rounded-2xl font-display text-sm font-extrabold transition-all duration-100 sm:w-80 ${
              isSpaceCorrect
                ? 'translate-y-0.5 border-2 border-[#16A34A] bg-[#86EFAC] text-[#2D2640]'
                : isSpaceTarget
                  ? 'animate-pulse border-2 border-b-4 border-[#CA8A04] bg-[#FDE047] text-[#2D2640] ring-4 ring-[#FDE047]/50'
                  : 'border-2 border-b-4 border-[#FCD34D] bg-[#FEF3C7] text-[#2D2640] hover:brightness-95'
            } ${isSpacePressed && !isSpaceCorrect ? 'translate-y-0.5 border-b-2' : ''}`}
          >
            <span className="h-1.5 w-10 rounded-full bg-[#2D2640]/30" aria-hidden="true" />
            <span>DẤU CÁCH</span>
            <span className="h-1.5 w-10 rounded-full bg-[#2D2640]/30" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Chú thích chân phím */}
      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-body text-xs font-bold text-[#5C5470] sm:text-sm">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-md border border-[#BAE6FD] bg-[#E0F2FE]" />
          Tay trái
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-md border-2 border-[#D97706] bg-[#FEF3C7]" />
          F / J đặt ngón trỏ
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-md border border-[#FBCFE8] bg-[#FCE7F3]" />
          Tay phải
        </span>
      </div>
    </section>
  );
}
