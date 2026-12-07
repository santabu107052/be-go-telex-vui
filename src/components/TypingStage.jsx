import React from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import Mascot from './Mascot';
import { TELEX_RULES_MAP } from '../engine/TelexEngine';

export default function TypingStage({
  level,
  item,
  itemIndex,
  totalItems,
  steps,
  currentStepIndex,
  typedPreview,
  ruleIds,
  mascotMood,
  mascotMessage,
  shakeKey,
  isWrongFlash,
  showKeyGuide = true,
}) {
  const activeStep = steps[currentStepIndex] || null;

  // Lấy quy tắc nổi bật liên quan bước hiện tại hoặc từ hiện tại
  const activeRule = activeStep?.ruleId
    ? TELEX_RULES_MAP[activeStep.ruleId]
    : ruleIds?.length
      ? TELEX_RULES_MAP[ruleIds[0]]
      : null;

  const isSingleCharLevel = level.id === 1 || level.id === 2;

  return (
    <motion.section
      animate={{ x: isWrongFlash ? [0, -6, 6, -4, 4, 0] : 0 }}
      transition={{ duration: 0.42, ease: 'easeInOut' }}
      className={`w-full max-w-4xl rounded-3xl border-2 px-4 py-4 shadow-soft transition-colors duration-200 sm:px-7 sm:py-5 ${
        isWrongFlash ? 'border-[#F59E0B] bg-[#FEF3C7]' : 'border-[#EFE3D0] bg-white'
      }`}
    >
      <div className="flex flex-col items-center gap-4 md:flex-row md:items-center md:gap-6">
        {/* Cột trái: Mascot Gấu Mật */}
        <div className="flex shrink-0 flex-col items-center justify-center md:w-32">
          <Mascot mood={mascotMood} size="md" message={mascotMessage} />
          <span className="mt-1 rounded-full bg-[#FFF9F0] px-2.5 py-0.5 font-body text-xs font-bold text-[#5C5470] border border-[#EFE3D0]">
            Gấu Mật
          </span>
        </div>

        {/* Cột phải: Nội dung bài gõ */}
        <div className="flex flex-1 flex-col items-center text-center">
          {/* Badge công thức Telex (chỉ hiện ở cấp thấp có chỉ dẫn) */}
          <div className="mb-1 flex min-h-[30px] flex-wrap items-center justify-center gap-2">
            {showKeyGuide && item.formula ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#FEF3C7] px-3.5 py-1 font-display text-sm font-extrabold text-[#92400E]">
                <Sparkles className="h-4 w-4 text-[#F59E0B]" strokeWidth={2.5} />
                Phép thuật: {item.formula}
              </span>
            ) : showKeyGuide && activeRule ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0B7A69]/25 bg-[#ECFDF5] px-3.5 py-1 font-display text-sm font-extrabold text-[#0B7A69]">
                <Sparkles className="h-4 w-4" strokeWidth={2.5} />
                Mẹo Telex: {activeRule.formula}
              </span>
            ) : (
              <span className="rounded-full bg-[#FFF9F0] px-3 py-0.5 font-body text-xs font-bold text-[#5C5470]">
                {showKeyGuide ? level.title : `${level.title} • Tự nhớ nhé!`}
              </span>
            )}
          </div>

          {/* Hình minh họa + Từ mục tiêu cỡ lớn */}
          <div className="flex items-center justify-center gap-4 sm:gap-5">
            <motion.div
              key={`${level.id}-${itemIndex}`}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="flex flex-col items-center"
            >
              <span
                className="text-5xl leading-none sm:text-6xl"
                role="img"
                aria-label={item.label}
              >
                {item.emoji}
              </span>
              <span className="mt-1 font-body text-xs font-bold text-[#5C5470]">
                {item.label}
              </span>
            </motion.div>

            <motion.div
              key={`word-${level.id}-${itemIndex}`}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={`font-display font-black tracking-wide text-[#2D2640] leading-[1.1] ${
                isSingleCharLevel ? 'text-6xl sm:text-7xl' : 'text-5xl sm:text-7xl'
              }`}
            >
              {item.word}
            </motion.div>
          </div>

          {/* Ô hiển thị kết quả bé đang gõ trực tiếp */}
          <div className="mt-2.5 flex min-h-[48px] min-w-[160px] items-center justify-center rounded-2xl border-2 border-[#EFE3D0] bg-[#FFF9F0] px-5 py-1.5">
            <span className="font-display text-2xl font-black tracking-wider text-[#0B7A69] sm:text-3xl">
              {typedPreview || (
                <span className="text-[#5C5470]/40 font-bold text-xl">
                  {showKeyGuide ? 'Gõ phím sáng nhé...' : 'Tự gõ từ trên nhé...'}
                </span>
              )}
            </span>
            {currentStepIndex < steps.length && (
              <span className="ml-1 inline-block h-7 w-1 animate-pulse rounded-full bg-[#C43E1E]" />
            )}
          </div>

          {/* Thanh từng bước bấm phím (chỉ hiện ở cấp độ thấp để bé học) */}
          {showKeyGuide && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {steps.map((step, idx) => {
                const isDone = idx < currentStepIndex;
                const isCurrent = idx === currentStepIndex;

                return (
                  <React.Fragment key={`${step.code}-${idx}`}>
                    {idx > 0 && (
                      <span className="font-display text-base font-extrabold text-[#5C5470]/50">
                        ➔
                      </span>
                    )}
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex items-center gap-1 rounded-xl px-3 py-1.5 font-display text-base font-extrabold transition-all duration-150 sm:text-lg ${
                          isDone
                            ? 'border-2 border-[#16A34A] bg-[#86EFAC] text-[#2D2640]'
                            : isCurrent
                              ? 'scale-110 border-2 border-[#CA8A04] bg-[#FDE047] text-[#2D2640] shadow-md'
                              : 'border-2 border-[#EFE3D0] bg-white text-[#5C5470]'
                        }`}
                      >
                        <span>{step.keyLabel}</span>
                        {isDone && <Check className="h-4 w-4 text-[#0B7A69]" strokeWidth={3} />}
                      </div>
                      {step.hint && (
                        <span
                          className={`mt-1 whitespace-nowrap rounded-md px-1.5 py-0.5 font-body text-[11px] font-bold leading-none ${
                            isCurrent
                              ? 'bg-[#FEF3C7] text-[#92400E]'
                              : 'text-[#5C5470]'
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

      {/* Thanh tiến độ bài học */}
      <div className="mt-3.5 flex items-center justify-center gap-2 border-t border-[#EFE3D0]/70 pt-2.5">
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalItems }).map((_, idx) => {
            const done = idx < itemIndex;
            const current = idx === itemIndex;
            return (
              <span
                key={idx}
                className={`h-3 rounded-full transition-all duration-300 ${
                  done
                    ? 'w-3 bg-[#0B7A69]'
                    : current
                      ? 'w-7 bg-[#C43E1E]'
                      : 'w-3 bg-[#EFE3D0]'
                }`}
              />
            );
          })}
        </div>
        <span className="ml-2 font-display text-sm font-extrabold text-[#5C5470]">
          {itemIndex + 1} / {totalItems}
        </span>
      </div>
    </motion.section>
  );
}
