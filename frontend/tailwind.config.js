/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    screens: {
      'xs': '320px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        'bg-light-mid': '#F5F5F5',   // White Smoke
        'bg-light-end': '#E8F5E9',   // Light Greenish White
        'bg-dark-start': '#0A192F', // Deep Navy Blue
        'bg-dark-mid': '#172A45',   // Darker Steel Blue
        'bg-dark-end': '#213B5C',   // Deep Blue-Gray
        'glass-light': 'rgba(255, 255, 255, 0.8)', // More opaque white
        'glass-dark': 'rgba(23, 42, 69, 0.6)',     // Dark Blue with transparency
        'glass-border-light': 'rgba(179, 229, 252, 0.6)', // Light Blue with transparency
        'glass-border-dark': 'rgba(0, 206, 209, 0.2)',    // Dark Turquoise with transparency
        'btn-light-start': '#3B82F6', // Blue-500
        'btn-light-end': '#9333EA',   // Purple-600
        'btn-dark-start': '#2DD4BF',  // Teal-400
        'btn-dark-end': '#3B82F6',    // Blue-500
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        border: 'hsl(var(--border))',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      keyframes: {
        'gradient-shift': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        'gradient-shift': 'gradient-shift 10s ease infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      },
    },
  },
  plugins: [],
}
