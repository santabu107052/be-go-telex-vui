import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Mascot "Gấu Mật" SVG 4 trạng thái cảm xúc:
 * - idle: Thở nhún nhẹ, cười hiền
 * - happy: Mắt híp ^ ^, tay giơ V, tim bay lên
 * - encourage: Nghiêng đầu -8deg, vẫy tay, bong bóng "Thử lại nhé!"
 * - celebrate: Đội vương miện vàng đính 3 hạt san hô, 3 sao xoay quanh
 */
export default function Mascot({ mood = 'idle', size = 'md', message = null }) {
  const dimensionClass = size === 'sm' ? 'w-[84px] h-[84px]' : 'w-[112px] h-[112px]';

  const containerAnimation = {
    idle: {
      y: [0, -4, 0],
      rotate: 0,
      scale: 1,
      transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
    },
    happy: {
      y: [0, -12, 0],
      scale: [1, 1.07, 1],
      rotate: [0, -3, 3, 0],
      transition: { duration: 0.48, ease: 'easeOut' },
    },
    encourage: {
      rotate: [0, -8, -5, -8, 0],
      y: 0,
      scale: 1,
      transition: { duration: 0.65, ease: 'easeInOut' },
    },
    celebrate: {
      y: [0, -10, 0],
      scale: [1, 1.06, 1],
      transition: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' },
    },
  };

  return (
    <div className="relative flex flex-col items-center justify-center no-select">
      {/* Bong bóng khích lệ khi gõ nhầm hoặc lời khen ngắn */}
      <AnimatePresence>
        {(mood === 'encourage' || message) && (
          <motion.div
            key={message || mood}
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="absolute -top-8 z-20 whitespace-nowrap rounded-2xl border-2 border-[#F59E0B] bg-[#FEF3C7] px-3 py-1 font-display text-xs font-extrabold text-[#92400E] shadow-sm"
          >
            {message || 'Thử lại nhé!'}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trái tim bay lên khi happy */}
      <AnimatePresence>
        {mood === 'happy' && (
          <>
            <motion.span
              initial={{ opacity: 0, y: 8, x: -16, scale: 0.6 }}
              animate={{ opacity: [0, 1, 0], y: -26, x: -24, scale: 1.15 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65 }}
              className="pointer-events-none absolute top-0 left-3 z-20 text-lg text-[#F43F5E]"
              aria-hidden="true"
            >
              ♥
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 8, x: 16, scale: 0.6 }}
              animate={{ opacity: [0, 1, 0], y: -30, x: 24, scale: 1.05 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, delay: 0.08 }}
              className="pointer-events-none absolute top-1 right-3 z-20 text-base text-[#F43F5E]"
              aria-hidden="true"
            >
              ♥
            </motion.span>
          </>
        )}
      </AnimatePresence>

      {/* SVG Chú Gấu Mật */}
      <motion.div
        animate={containerAnimation[mood] || containerAnimation.idle}
        className={`relative ${dimensionClass}`}
      >
        <svg
          viewBox="0 0 160 160"
          className="h-full w-full drop-shadow-sm"
          role="img"
          aria-label="Chú Gấu Mật đồng hành"
        >
          {/* 3 ngôi sao vàng khi celebrate */}
          {mood === 'celebrate' && (
            <motion.g
              animate={{ rotate: 360 }}
              transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '80px 76px' }}
            >
              <path
                d="M24 38 L27 45 L34 46 L29 51 L30 58 L24 54 L18 58 L19 51 L14 46 L21 45 Z"
                fill="#F59E0B"
              />
              <path
                d="M136 36 L139 43 L146 44 L141 49 L142 56 L136 52 L130 56 L131 49 L126 44 L133 43 Z"
                fill="#FDE047"
              />
              <path
                d="M80 6 L82 12 L88 13 L83.5 17 L85 23 L80 19.5 L75 23 L76.5 17 L72 13 L78 12 Z"
                fill="#F59E0B"
              />
            </motion.g>
          )}

          {/* Tai gấu */}
          <circle cx="44" cy="46" r="18" fill="#D98A4E" />
          <circle cx="44" cy="46" r="10" fill="#FFF3DC" />
          <circle cx="116" cy="46" r="18" fill="#D98A4E" />
          <circle cx="116" cy="46" r="10" fill="#FFF3DC" />

          {/* Vương miện vàng khi celebrate */}
          {mood === 'celebrate' && (
            <g transform="translate(52, 16)">
              <path
                d="M6 28 L2 8 L18 18 L28 4 L38 18 L54 8 L50 28 Z"
                fill="#F59E0B"
                stroke="#92400E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="14" cy="21" r="3.2" fill="#C43E1E" />
              <circle cx="28" cy="18" r="3.6" fill="#C43E1E" />
              <circle cx="42" cy="21" r="3.2" fill="#C43E1E" />
            </g>
          )}

          {/* Thân & Yếm */}
          <ellipse cx="80" cy="126" rx="34" ry="26" fill="#D98A4E" />
          <ellipse cx="80" cy="129" rx="22" ry="17" fill="#FFF3DC" />

          {/* Khăn cổ xanh ngọc */}
          <path
            d="M52 108 Q80 122 108 108 L104 120 Q80 130 56 120 Z"
            fill="#0B7A69"
          />
          <path d="M90 116 L101 132 L87 130 Z" fill="#0B7A69" />

          {/* Đầu gấu */}
          <circle cx="80" cy="78" r="42" fill="#D98A4E" />

          {/* Mõm kem */}
          <ellipse cx="80" cy="91" rx="19" ry="14" fill="#FFF3DC" />

          {/* Má hồng */}
          <ellipse
            cx="52"
            cy="88"
            rx="8.5"
            ry="5.5"
            fill={mood === 'happy' || mood === 'celebrate' ? '#FB7185' : '#FDA4AF'}
            opacity="0.85"
          />
          <ellipse
            cx="108"
            cy="88"
            rx="8.5"
            ry="5.5"
            fill={mood === 'happy' || mood === 'celebrate' ? '#FB7185' : '#FDA4AF'}
            opacity="0.85"
          />

          {/* Mắt theo cảm xúc */}
          {mood === 'happy' || mood === 'celebrate' ? (
            <>
              <path
                d="M56 75 Q63 66 70 75"
                fill="none"
                stroke="#2D2640"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M90 75 Q97 66 104 75"
                fill="none"
                stroke="#2D2640"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <circle cx="63" cy="73" r="6" fill="#2D2640" />
              <circle cx="65" cy="70.8" r="2.3" fill="#FFFFFF" />
              <circle cx="97" cy="73" r="6" fill="#2D2640" />
              <circle cx="99" cy="70.8" r="2.3" fill="#FFFFFF" />
            </>
          )}

          {/* Mũi */}
          <ellipse cx="80" cy="84" rx="6.5" ry="4.8" fill="#2D2640" />
          <ellipse cx="78.5" cy="82.8" rx="2" ry="1.2" fill="#FFFFFF" opacity="0.55" />

          {/* Miệng */}
          {mood === 'celebrate' ? (
            <path
              d="M71 92 Q80 105 89 92 Z"
              fill="#C43E1E"
              stroke="#2D2640"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M71 93 Q75.5 99 80 93 Q84.5 99 89 93"
              fill="none"
              stroke="#2D2640"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Hai tay theo trạng thái */}
          {mood === 'happy' || mood === 'celebrate' ? (
            <>
              <ellipse
                cx="39"
                cy="104"
                rx="10"
                ry="16"
                transform="rotate(-38 39 104)"
                fill="#D98A4E"
              />
              <ellipse
                cx="121"
                cy="104"
                rx="10"
                ry="16"
                transform="rotate(38 121 104)"
                fill="#D98A4E"
              />
            </>
          ) : mood === 'encourage' ? (
            <>
              <ellipse
                cx="48"
                cy="126"
                rx="10"
                ry="13"
                transform="rotate(15 48 126)"
                fill="#D98A4E"
              />
              <motion.ellipse
                cx="120"
                cy="106"
                rx="10"
                ry="16"
                fill="#D98A4E"
                animate={{ rotate: [25, 48, 22, 42, 25] }}
                transition={{ duration: 0.65, ease: 'easeInOut' }}
                style={{ transformOrigin: '112px 118px' }}
              />
            </>
          ) : (
            <>
              <ellipse
                cx="50"
                cy="126"
                rx="10"
                ry="13"
                transform="rotate(18 50 126)"
                fill="#D98A4E"
              />
              <ellipse
                cx="110"
                cy="126"
                rx="10"
                ry="13"
                transform="rotate(-18 110 126)"
                fill="#D98A4E"
              />
            </>
          )}
        </svg>
      </motion.div>
    </div>
  );
}
