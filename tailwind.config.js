/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#0D0D0D',
        indigo: {
          DEFAULT: '#4F46E5',
          bright: '#6366F1',
          dim: '#3730A3',
          faint: 'rgba(79,70,229,0.1)',
        },
        zinc: {
          DEFAULT: '#27272A',
          light: '#3F3F46',
          lighter: '#52525B',
        },
        'raw-white': '#FAFAFA',
        muted: '#A1A1AA',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['DM Sans', 'sans-serif'],
      },
      borderRadius: {
        brutal: '2px',
        sm: '4px',
      },
      animation: {
        'cursor-blink': 'cursor-blink 1.1s step-end infinite',
      },
      keyframes: {
        'cursor-blink': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};