/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Demo 5 warm palette — cream/ivory backgrounds, deep green kept for accents
        forest: { DEFAULT: '#173D2B', 700: '#1F4D37', 800: '#122F21', 900: '#0C2117' },
        cream: '#F5F0E4', // warm cream section background
        ivory: '#FAF8F1', // main page background
        terracotta: { DEFAULT: '#B66C4B', 600: '#A05A3B', 300: '#D49A80' },
        earth: '#806247',
        sage: { DEFAULT: '#A9B99A', 200: '#DCE3D3' },
        beige: '#E6D9C5', // kraft beige
        ink: '#29382D', // deep green-charcoal text
      },
      fontFamily: {
        display: ['"DM Sans"', 'system-ui', 'sans-serif'],
        serif: ['"DM Sans"', 'system-ui', 'sans-serif'], // legacy alias → headings font
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        organic: '60% 40% 55% 45% / 50% 55% 45% 50%',
        arch: '999px 999px 24px 24px',
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(41, 56, 45, 0.18)',
        card: '0 2px 20px -6px rgba(41, 56, 45, 0.12)',
      },
      letterSpacing: { brand: '0.32em' },
    },
  },
  plugins: [],
};
