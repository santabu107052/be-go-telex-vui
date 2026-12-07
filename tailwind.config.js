/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Nunito', 'ui-rounded', 'system-ui', 'sans-serif'],
        body: ['Quicksand', 'ui-rounded', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: '#FFF9F0',
        biscuit: '#EFE3D0',
        plum: '#2D2640',
        'plum-muted': '#5C5470',
        coral: '#C43E1E',
        emerald: '#0B7A69',
        honey: '#F59E0B',
        'honey-dark': '#92400E',
        'honey-soft': '#FEF3C7',
      },
      boxShadow: {
        soft: '0 10px 28px -8px rgba(45, 38, 64, 0.08), 0 4px 10px -4px rgba(45, 38, 64, 0.04)',
        key: '0 4px 0 0 rgba(45, 38, 64, 0.12)',
      },
      keyframes: {
        gentleShake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.35', transform: 'scale(0.85)' },
          '50%': { opacity: '1', transform: 'scale(1.15)' },
        },
      },
      animation: {
        'gentle-shake': 'gentleShake 0.42s ease-in-out',
        'float-slow': 'floatSlow 2.8s ease-in-out infinite',
        twinkle: 'twinkle 2.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
