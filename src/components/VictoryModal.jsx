import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Star, RotateCcw, ArrowRight, Home } from 'lucide-react';
import Mascot from './Mascot';

export default function VictoryModal({
  isOpen,
  level,
  earnedStars = 3,
  hasNextLevel = false,
  onReplay,
  onNextLevel,
  onBackMenu,
}) {
  useEffect(() => {
    if (!isOpen) return;
    try {
      const colors = ['#F59E0B', '#0B7A69', '#C43E1E', '#FDE047', '#E0F2FE'];
      confetti({
        particleCount: 75,
        spread: 75,
        origin: { y: 0.62 },
        colors,
      });
      const timer = setTimeout(() => {
        confetti({
          particleCount: 55,
          spread: 95,
          origin: { y: 0.55 },
          colors,
        });
      }, 320);
      return () => clearTimeout(timer);
    } catch {
      return undefined;
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D2640]/50 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.84, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="flex w-full max-w-md flex-col items-center rounded-3xl border-2 border-[#EFE3D0] bg-[#FFF9F0] p-6 text-center shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Chúc mừng bé hoàn thành bài học"
          >
            <Mascot mood="celebrate" size="md" />

            <h2 className="mt-2 font-display text-3xl font-black text-[#2D2640]">
              Bé giỏi quá đi! 🎉
            </h2>
            <p className="mt-1 font-body text-base font-bold text-[#5C5470]">
              {level?.isMiniGame
                ? 'Tên lửa Gấu Mật đã đáp lên Mặt Trăng rồi!'
                : `Con đã hoàn thành ${level?.title || 'bài học'}!`}
            </p>

            {/* Hiển thị 1–3 sao vàng thưởng */}
            <div className="my-4 flex items-center justify-center gap-3">
              {[1, 2, 3].map((s) => {
                const active = s <= earnedStars;
                return (
                  <motion.div
                    key={s}
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.12 * s, type: 'spring', stiffness: 340, damping: 16 }}
                  >
                    <Star
                      className={`h-12 w-12 ${
                        active
                          ? 'fill-[#F59E0B] text-[#D97706] drop-shadow-sm'
                          : 'fill-[#EFE3D0]/60 text-[#EFE3D0]'
                      }`}
                      strokeWidth={2}
                    />
                  </motion.div>
                );
              })}
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#EFE3D0] bg-white px-4 py-2.5 font-display text-sm font-extrabold text-[#2D2640] transition hover:bg-[#FEF3C7]"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={2.5} />
                Chơi lại
              </button>

              {hasNextLevel ? (
                <button
                  type="button"
                  onClick={onNextLevel}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#C43E1E] px-5 py-2.5 font-display text-sm font-extrabold text-white shadow-sm transition hover:brightness-110"
                >
                  Cấp tiếp theo
                  <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onBackMenu}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#0B7A69] px-5 py-2.5 font-display text-sm font-extrabold text-white shadow-sm transition hover:brightness-110"
                >
                  <Home className="h-4 w-4" strokeWidth={2.5} />
                  Về chọn bài
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
