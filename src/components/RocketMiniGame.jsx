import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import { TELEX_RULES_MAP } from '../engine/TelexEngine';

const STARS_BG = [
  { top: '12%', left: '14%', size: 6, delay: 0 },
  { top: '24%', left: '28%', size: 4, delay: 0.7 },
  { top: '16%', left: '72%', size: 7, delay: 0.3 },
  { top: '34%', left: '84%', size: 5, delay: 1.1 },
  { top: '62%', left: '18%', size: 5, delay: 0.4 },
  { top: '74%', left: '78%', size: 6, delay: 0.9 },
  { top: '48%', left: '90%', size: 4, delay: 1.5 },
  { top: '82%', left: '34%', size: 5, delay: 0.2 },
];

export default function RocketMiniGame({
  item,
  itemIndex,
  totalItems,
  steps,
  currentStepIndex,
  typedPreview,
  ruleIds,
  mascotMood,
  shakeKey,
  isWrongFlash,
  justLaunched,
  showKeyGuide = false,
}) {
  const activeStep = steps[currentStepIndex] || null;
  const activeRule = activeStep?.ruleId
    ? TELEX_RULES_MAP[activeStep.ruleId]
    : ruleIds?.length
      ? TELEX_RULES_MAP[ruleIds[0]]
      : null;

  // Tỷ lệ chiều cao tên lửa (0% -> 100%)
  const progressRatio = Math.min(1, itemIndex / Math.max(1, totalItems));
  const bottomPercent = 8 + progressRatio * 62;

  return (
    <motion.section
      animate={{ x: isWrongFlash ? [0, -6, 6, -4, 4, 0] : 0 }}
      transition={{ duration: 0.42, ease: 'easeInOut' }}
      className={`relative w-full max-w-4xl overflow-hidden rounded-3xl border-2 bg-gradient-to-b from-[#1E1B4B] to-[#312E81] px-4 py-4 text-white shadow-soft sm:px-7 sm:py-5 ${
        isWrongFlash ? 'border-[#F59E0B]' : 'border-[#4338CA]'
      }`}
    >
      {/* Ngôi sao nền lấp lánh nhẹ */}
      {STARS_BG.map((s, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          style={{
            top: s.top,
            left: s.left,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: `${s.delay}s`,
          }}
          className="pointer-events-none absolute animate-twinkle rounded-full bg-[#FEF08A]"
        />
      ))}

      <div className="relative z-10 flex flex-col items-center gap-4 md:flex-row md:items-stretch md:gap-6">
        {/* Cột trái: Thước độ cao 8 nấc + Mặt Trăng + Tên lửa Gấu Mật */}
        <div className="relative flex h-[215px] w-full shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-4 py-2 md:w-44">
          {/* Mặt Trăng vàng tròn trên đỉnh */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <div className="relative h-10 w-10 rounded-full bg-[#FDE047] shadow-[0_0_20px_rgba(253,224,71,0.75)]">
              <span className="absolute left-2 top-2.5 h-2 w-2 rounded-full bg-[#F59E0B]/40" />
              <span className="absolute right-2 bottom-2.5 h-2.5 w-2.5 rounded-full bg-[#F59E0B]/35" />
            </div>
          </div>

          {/* Nấc độ cao bên trái */}
          <div className="absolute left-3 top-12 bottom-3 flex flex-col justify-between">
            {Array.from({ length: totalItems }).map((_, idx) => {
              const stepFromBottom = totalItems - 1 - idx;
              const reached = stepFromBottom < itemIndex;
              return (
                <div key={idx} className="flex items-center gap-1.5">
                  <span
                    className={`${totalItems > 8 ? 'h-2 w-2' : 'h-2.5 w-2.5'} rounded-full transition-colors ${
                      reached ? 'bg-[#FDE047] shadow-[0_0_8px_#FDE047]' : 'bg-white/25'
                    }`}
                  />
                  <span className="font-display text-[10px] font-extrabold leading-none text-white/75">
                    {stepFromBottom + 1}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Tên lửa SVG có Gấu Mật trong khoang kính */}
          <div className="relative ml-4 h-full w-24">
            <motion.div
              initial={false}
              animate={{
                bottom: `${bottomPercent}%`,
                scale: justLaunched ? [1, 1.12, 1] : 1,
              }}
              transition={{ type: 'spring', stiffness: 170, damping: 16 }}
              className="absolute inset-x-0 flex justify-center"
            >
              <svg
                viewBox="0 0 80 110"
                className="h-20 w-16 drop-shadow-md"
                role="img"
                aria-label="Tên lửa Gấu Mật bay lên Mặt Trăng"
              >
                {/* Cánh tên lửa */}
                <path d="M22 62 L8 82 L24 78 Z" fill="#C43E1E" />
                <path d="M58 62 L72 82 L56 78 Z" fill="#C43E1E" />
                {/* Thân tên lửa */}
                <path
                  d="M40 6 C56 20 60 44 58 76 L22 76 C20 44 24 20 40 6 Z"
                  fill="#FFF9F0"
                  stroke="#EFE3D0"
                  strokeWidth="2"
                />
                {/* Chóp đỏ san hô */}
                <path d="M40 6 C49 14 54 24 56 32 L24 32 C26 24 31 14 40 6 Z" fill="#C43E1E" />
                {/* Khoang kính có Gấu Mật */}
                <circle cx="40" cy="50" r="13" fill="#E0F2FE" stroke="#0B7A69" strokeWidth="3" />
                <circle cx="33" cy="45" r="3.2" fill="#D98A4E" />
                <circle cx="47" cy="45" r="3.2" fill="#D98A4E" />
                <circle cx="40" cy="52" r="8" fill="#D98A4E" />
                <ellipse cx="40" cy="55" rx="4" ry="2.8" fill="#FFF3DC" />
                <circle cx="37.2" cy="50.5" r="1.2" fill="#2D2640" />
                <circle cx="42.8" cy="50.5" r="1.2" fill="#2D2640" />
                <circle cx="40" cy="53.5" r="1.3" fill="#2D2640" />
                {/* Ống xả & Lửa phụt */}
                <rect x="30" y="76" width="20" height="6" rx="2" fill="#5C5470" />
                <motion.path
                  d="M32 82 Q40 108 48 82 Z"
                  fill="#F59E0B"
                  animate={{
                    scaleY: justLaunched ? [1, 1.55, 1.1] : [0.9, 1.18, 0.9],
                  }}
                  transition={{ duration: 0.35, repeat: Infinity }}
                  style={{ transformOrigin: '40px 82px' }}
                />
                <path d="M36 82 Q40 96 44 82 Z" fill="#FEF08A" />
              </svg>
            </motion.div>
          </div>
        </div>

        {/* Cột phải: Bong bóng chữ mục tiêu + Thanh bước bấm */}
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="mb-1.5 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 font-display text-xs font-extrabold text-[#FEF08A] sm:text-sm">
              🚀 Tên Lửa Lên Trăng — Nấc {itemIndex + 1}/{totalItems}
            </span>
            {showKeyGuide && activeRule && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-3 py-1 font-display text-xs font-extrabold text-[#92400E]">
                <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                {activeRule.formula}
              </span>
            )}
          </div>

          {/* Bong bóng chữ mục tiêu trôi bồng bềnh */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`bubble-${itemIndex}-${item.word}`}
              initial={{ scale: 0.75, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.25, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="animate-float-slow my-1 flex items-center gap-4 rounded-full border-2 border-[#FEF08A]/60 bg-white/15 px-7 py-2.5 backdrop-blur-sm"
            >
              <span className="text-4xl sm:text-5xl" role="img" aria-label={item.label}>
                {item.emoji}
              </span>
              <span className="font-display text-5xl font-black tracking-wide text-white sm:text-6xl">
                {item.word}
              </span>
            </motion.div>
          </AnimatePresence>

          {/* Tiến độ gõ hiện tại */}
          <div className="mt-2 flex min-h-[42px] min-w-[150px] items-center justify-center rounded-2xl border border-white/25 bg-[#1E1B4B]/70 px-5 py-1">
            <span className="font-display text-2xl font-black text-[#86EFAC]">
              {typedPreview || (
                <span className="text-base font-bold text-white/60">
                  {mascotMood === 'encourage'
                    ? showKeyGuide
                      ? 'Thử lại phím vàng nhé!'
                      : 'Thử lại nhé!'
                    : 'Gõ để tên lửa bay cao!'}
                </span>
              )}
            </span>
          </div>

          {/* Thanh từng bước bấm phím (ẩn ở cấp cao để bé tự nhớ) */}
          {showKeyGuide && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {steps.map((step, idx) => {
                const isDone = idx < currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                return (
                  <React.Fragment key={`${step.code}-${idx}`}>
                    {idx > 0 && (
                      <span className="font-display text-sm font-extrabold text-white/50">➔</span>
                    )}
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex items-center gap-1 rounded-xl px-3 py-1 font-display text-base font-extrabold transition-all sm:text-lg ${
                          isDone
                            ? 'border-2 border-[#16A34A] bg-[#86EFAC] text-[#2D2640]'
                            : isCurrent
                              ? 'scale-110 border-2 border-[#CA8A04] bg-[#FDE047] text-[#2D2640] shadow-md'
                              : 'border-2 border-white/25 bg-white/10 text-white'
                        }`}
                      >
                        <span>{step.keyLabel}</span>
                        {isDone && <Check className="h-4 w-4 text-[#0B7A69]" strokeWidth={3} />}
                      </div>
                      {step.hint && (
                        <span
                          className={`mt-1 whitespace-nowrap rounded-md px-1.5 py-0.5 font-body text-[11px] font-bold leading-none ${
                            isCurrent ? 'bg-[#FEF3C7] text-[#92400E]' : 'text-white/80'
                          }`}
                        >
                          {step.hint}
                        </span>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
