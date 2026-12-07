import React from 'react';
import { motion } from 'framer-motion';
import { Star, Play, BookOpen } from 'lucide-react';
import Mascot from './Mascot';

export default function LevelMenu({ levels, progress, onSelectLevel, onOpenGuide }) {
  const starsByLevel = progress?.starsByLevel || {};

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-4">
      {/* Banner chào mừng cùng Gấu Mật */}
      <div className="mb-5 flex w-full flex-col items-center justify-between gap-4 rounded-3xl border-2 border-[#EFE3D0] bg-white px-6 py-4 shadow-soft sm:flex-row">
        <div className="flex items-center gap-4">
          <Mascot mood="idle" size="sm" />
          <div>
            <h1 className="font-display text-2xl font-black text-[#2D2640] sm:text-3xl">
              Bé Gõ Telex Vui
            </h1>
            <p className="font-body text-sm font-bold text-[#5C5470] sm:text-base">
              Chọn 1 bài học hoặc bấm <strong>Telex</strong> nếu quên cách gõ nhé!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenGuide}
          className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#EFE3D0] bg-[#FEF3C7] px-4 py-2.5 font-display text-sm font-extrabold text-[#92400E] transition hover:brightness-95"
        >
          <BookOpen className="h-4 w-4" strokeWidth={2.5} />
          Bảng Phép Thuật Telex
        </button>
      </div>

      {/* Lưới cấp độ lớn, dễ bấm */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {levels.map((level, idx) => {
          const earnedStars = Number(starsByLevel[level.id] || 0);
          return (
            <motion.button
              key={level.id}
              type="button"
              whileHover={{ y: -3, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectLevel(level.id)}
              className={`group flex flex-col justify-between rounded-3xl border-2 p-5 text-left shadow-soft transition ${
                level.gameType === 'mario'
                  ? 'border-[#38BDF8] bg-gradient-to-br from-[#0284C7] to-[#2563EB] text-white'
                  : level.isMiniGame
                    ? 'border-[#4338CA] bg-gradient-to-br from-[#1E1B4B] to-[#312E81] text-white'
                    : 'border-[#EFE3D0] bg-white text-[#2D2640] hover:border-[#F59E0B]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${
                      level.isMiniGame ? 'bg-white/15' : 'bg-[#FFF9F0] border border-[#EFE3D0]'
                    }`}
                    role="img"
                    aria-label={level.title}
                  >
                    {level.emoji}
                  </span>
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-display text-xs font-extrabold ${
                        level.isMiniGame ? 'bg-[#FDE047] text-[#2D2640]' : level.badgeColor
                      }`}
                    >
                      Cấp {idx + 1} • {level.wordsPerSession || level.items.length} từ
                    </span>
                    <h2
                      className={`mt-1 font-display text-xl font-black ${
                        level.isMiniGame ? 'text-white' : 'text-[#2D2640]'
                      }`}
                    >
                      {level.title}
                    </h2>
                  </div>
                </div>

                {/* Số sao 1-3 đã đạt */}
                <div className="flex items-center gap-0.5" aria-label={`Đạt ${earnedStars} trên 3 sao`}>
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`h-5 w-5 ${
                        s <= earnedStars
                          ? 'fill-[#F59E0B] text-[#F59E0B]'
                          : level.isMiniGame
                            ? 'text-white/25'
                            : 'text-[#EFE3D0]'
                      }`}
                      strokeWidth={2.2}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <p
                  className={`font-body text-sm font-bold ${
                    level.isMiniGame ? 'text-white/85' : 'text-[#5C5470]'
                  }`}
                >
                  {level.subtitle}
                </p>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-[#C43E1E] px-4 py-2 font-display text-sm font-extrabold text-white shadow-sm transition group-hover:brightness-110">
                  <Play className="h-4 w-4 fill-white" />
                  Chơi ngay
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
