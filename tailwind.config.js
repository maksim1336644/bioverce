/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          bg: '#050B14',
          alt: '#081321',
          surface: '#101E30',
          panel: '#14283B',
        },
        aqua: {
          DEFAULT: '#14E3C0',
          light: '#76F5DC',
        },
        sky: {
          DEFAULT: '#35BFFF',
        },
        text: {
          primary: '#F2F7FF',
          secondary: '#A3B9CA',
        },
        warn: '#FFB45A',
        err: '#FF647C',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(20, 227, 192, 0.25)',
        'glow-blue': '0 0 24px rgba(53, 191, 255, 0.25)',
        panel: '0 8px 32px rgba(0, 0, 0, 0.45)',
      },
      backgroundImage: {
        'grid-sci':
          'linear-gradient(rgba(20,227,192,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(20,227,192,0.05) 1px, transparent 1px)',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%,100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 4s ease-in-out infinite',
        shimmer: 'shimmer 3s linear infinite',
      },
    },
  },
  plugins: [],
}
