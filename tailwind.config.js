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
        // ── shadcn-vue semantic tokens (CSS-variable driven) ──
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        // ── project color palette (keep existing numbered shades) ──
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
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
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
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
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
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
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'collapsible-down': 'collapsible-down 0.2s ease-out',
        'collapsible-up': 'collapsible-up 0.2s ease-out',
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
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'collapsible-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-collapsible-content-height)' },
        },
        'collapsible-up': {
          from: { height: 'var(--radix-collapsible-content-height)' },
          to: { height: '0' },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
