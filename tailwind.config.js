/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fairplay: {
          red: '#D0021B',
          'red-dark': '#A50015',
          'red-light': '#FF1A35',
          'red-muted': '#FFF0F2',
          black: '#0A0A0A',
          'gray-dark': '#1C1C1C',
          'gray-mid': '#4A4A4A',
          'gray-soft': '#9B9B9B',
          'gray-light': '#F5F5F5',
          white: '#FFFFFF',
        }
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'fp': '4px 4px 0px 0px #D0021B',
        'fp-dark': '4px 4px 0px 0px #0A0A0A',
        'fp-sm': '2px 2px 0px 0px #D0021B',
      },
      animation: {
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-up': 'fadeUp 0.4s ease-out forwards',
        'pulse-red': 'pulseRed 2s infinite',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseRed: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(208,2,27,0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(208,2,27,0)' },
        },
      }
    },
  },
  plugins: [],
}
