/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"MiSans"', '"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
        display: ['"MiSans Demibold"', '"MiSans"', '"Noto Sans SC"', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#EEF4FF',
          100: '#DCE8FF',
          200: '#BED4FF',
          300: '#93B7FF',
          400: '#5E90F2',
          500: '#3F73E0',
          600: '#315FD6',
          700: '#294DB5',
          800: '#253F91',
          900: '#23356F',
        },
        secondary: {
          50: '#ECF8F5',
          100: '#D3F0E9',
          200: '#A7E0D2',
          300: '#74CDB6',
          400: '#42B69A',
          500: '#1F9C82',
          600: '#17806B',
          700: '#126757',
          800: '#104F45',
          900: '#103E37',
        },
        accent: {
          50: '#FFF7E8',
          100: '#FEEBC2',
          200: '#FCD98A',
          300: '#F7C553',
          400: '#E9A92A',
          500: '#D88D14',
          600: '#B6720F',
        },
        surface: {
          0: '#FFFFFF',
          50: '#F7F8FC',
          100: '#EEF1F6',
          200: '#DDE3EC',
          300: '#C5CED9',
          400: '#93A0B2',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1F2A37',
          900: '#0F172A',
        },
        warm: {
          50: '#FEFDFB',
          100: '#FBF8F4',
          200: '#F5F0E8',
          300: '#EDE5D8',
        },
      },
      boxShadow: {
        soft: '0 2px 8px rgba(15, 23, 42, 0.04), 0 12px 28px rgba(15, 23, 42, 0.06)',
        lift: '0 4px 12px rgba(35, 53, 111, 0.06), 0 20px 44px rgba(35, 53, 111, 0.10)',
        inner: 'inset 0 2px 4px rgba(15, 23, 42, 0.04)',
        glow: '0 0 0 1px rgba(49, 95, 214, 0.08), 0 8px 24px rgba(49, 95, 214, 0.10)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.5s ease forwards',
        'slide-in': 'slideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'scale-in': 'scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
