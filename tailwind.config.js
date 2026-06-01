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
      },
      boxShadow: {
        soft: '0 14px 30px rgba(15, 23, 42, 0.08)',
        lift: '0 22px 48px rgba(35, 53, 111, 0.12)',
      },
    },
  },
  plugins: [],
}
