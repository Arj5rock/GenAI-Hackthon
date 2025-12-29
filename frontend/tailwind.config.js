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
        'google-blue': '#4285F4',
        'google-red': '#EA4335',
        'google-yellow': '#FBBC05',
        'google-green': '#34A853',
        'google-gray': '#F1F3F4',
        'google-dark': '#202124',
        'bg-light-mid': '#F5F5F5',   // White Smoke
        'bg-light-end': '#E8F5E9',   // Light Greenish White
        'bg-dark-start': '#202124', // Google Dark Background
        'bg-dark-mid': '#292a2d',   // Slightly lighter
        'bg-dark-end': '#303134',   // Even lighter
        'glass-light': 'rgba(255, 255, 255, 0.9)', // More opaque white
        'glass-dark': 'rgba(32, 33, 36, 0.8)',     // Google Dark with transparency
        'glass-border-light': 'rgba(66, 133, 244, 0.2)', // Google Blue with transparency
        'glass-border-dark': 'rgba(234, 67, 53, 0.2)',    // Google Red with transparency
        'btn-light-start': '#4285F4', // Google Blue
        'btn-light-end': '#34A853',   // Google Green
        'btn-dark-start': '#EA4335',  // Google Red
        'btn-dark-end': '#FBBC05',    // Google Yellow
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
