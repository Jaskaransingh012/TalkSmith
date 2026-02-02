// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        graphite: {
          50: '#f8f9fa',
          100: '#e9ecef',
          200: '#dee2e6',
          300: '#ced4da',
          400: '#adb5bd',
          500: '#6c757d',
          600: '#495057',
          700: '#343a40',
          800: '#212529',
          900: '#121416',
        },
        pencil: {
          red: '#e63946',
          green: '#2a9d8f',
          blue: '#457b9d',
        }
      },
      animation: {
        'pencil-draw': 'draw 0.3s ease-in-out forwards',
        'pencil-write': 'write 1.5s ease-in-out infinite',
        'pencil-check': 'check 0.5s ease-in-out forwards',
        'ring-fill': 'fill 1s ease-out forwards',
      },
      keyframes: {
        draw: {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
        write: {
          '0%, 100%': { transform: 'translateX(-2px)' },
          '50%': { transform: 'translateX(2px)' },
        },
        check: {
          '0%': { strokeDashoffset: 100 },
          '100%': { strokeDashoffset: 0 },
        },
        fill: {
          '0%': { strokeDasharray: '0, 100' },
          '100%': { strokeDasharray: 'var(--percentage), 100' },
        }
      },
      boxShadow: {
        'pencil': '0 1px 3px rgba(0, 0, 0, 0.12)',
        'pencil-md': '0 4px 6px -1px rgba(0, 0, 0, 0.08)',
      }
    },
  },
  plugins: [],
}