import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { TELEX_MODIFIER_RULES, TELEX_TONE_RULES } from '../engine/TelexEngine';

export default function TelexGuideModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D2640]/45 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border-2 border-[#EFE3D0] bg-[#FFF9F0] p-5 shadow-2xl sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Bảng Phép Thuật Telex"
          >
            {/* Header */}
            <div className="mb-4 flex items-center justify-between border-b-2 border-[#EFE3D0] pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#92400E]">
                  <Sparkles className="h-5 w-5 text-[#F59E0B]" strokeWidth={2.5} />
                </span>
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#2D2640] sm:text-2xl">
                    Phép Thuật Telex
                  </h2>
                  <p className="font-body text-sm font-bold text-[#5C5470]">
                    Nhìn nhanh 7 chữ đặc biệt & 5 dấu thanh
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng bảng Telex"
                className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#EFE3D0] bg-white text-[#2D2640] transition hover:bg-[#FEF3C7]"
              >
                <X className="h-5 w-5" strokeWidth={2.5} />
              </button>
            </div>

            {/* 7 chữ có mũ & râu */}
            <div className="mb-5">
              <h3 className="mb-2.5 font-display text-base font-extrabold text-[#2D2640]">
                🎩 7 Chữ có mũ, móc & gạch
              </h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {TELEX_MODIFIER_RULES.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex flex-col items-center justify-center rounded-2xl border-2 border-[#EFE3D0] bg-white px-3 py-2.5 shadow-sm"
                  >
                    <div className="flex items-center gap-1.5 font-display text-base font-extrabold">
                      <span className="rounded-lg border border-[#EFE3D0] bg-[#FFF9F0] px-2 py-0.5 text-[#2D2640]">
                        {rule.keys[0]}
                      </span>
                      <span className="text-[#5C5470]">+</span>
                      <span className="rounded-lg border border-[#EFE3D0] bg-[#FFF9F0] px-2 py-0.5 text-[#2D2640]">
                        {rule.keys[1]}
                      </span>
                      <span className="text-[#5C5470]">=</span>
                      <span className="text-[22px] font-black text-[#0B7A69]">{rule.result}</span>
                    </div>
                    <span className="mt-1 font-body text-xs font-bold text-[#5C5470]">
                      VD: {rule.example}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 5 dấu thanh */}
            <div>
              <h3 className="mb-2.5 font-display text-base font-extrabold text-[#2D2640]">
                ✨ 5 Dấu thanh kỳ diệu (gõ ở cuối chữ)
              </h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {TELEX_TONE_RULES.map((tone) => (
                  <div
                    key={tone.id}
                    className="flex flex-col items-center rounded-2xl border-2 border-[#EFE3D0] bg-white px-3 py-3 text-center shadow-sm"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#CA8A04] bg-[#FDE047] font-display text-xl font-black text-[#2D2640]">
                      {tone.key.toUpperCase()}
                    </span>
                    <span className="mt-1.5 font-display text-base font-extrabold text-[#2D2640]">
                      {tone.name}{' '}
                      <span className="text-lg text-[#C43E1E]">({tone.symbol})</span>
                    </span>
                    <span className="mt-0.5 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 font-display text-sm font-extrabold text-[#0B7A69]">
                      {tone.example}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl bg-[#C43E1E] px-7 py-2.5 font-display text-base font-extrabold text-white shadow-sm transition hover:brightness-110"
              >
                Con nhớ rồi! Chơi tiếp nào
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
