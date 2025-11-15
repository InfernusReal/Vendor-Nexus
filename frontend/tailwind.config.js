/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        charcoal: {
          50: '#f4f6fb',
          100: '#dfe4ef',
          200: '#a6b0c8',
          400: '#1c2333',
          500: '#141b29',
          600: '#0d111c',
          900: '#05070f',
        },
        obsidian: {
          900: '#03040b',
          800: '#050812',
          700: '#080c18',
          600: '#0e1422',
          500: '#171f31',
        },
        aurora: '#5ff5ff',
        nebula: '#8c7bff',
        ember: '#ffb787',
        graphite: '#7f8aa5',
      },
      boxShadow: {
        glow: '0 10px 45px rgba(95, 245, 255, 0.35)',
        glam: '0 25px 120px rgba(140, 123, 255, 0.25)',
      },
      backgroundImage: {
        grid: 'radial-gradient(circle at center, rgba(255,255,255,0.05) 0, transparent 50%)',
        glow: 'radial-gradient(circle at top, rgba(95,245,255,0.2), transparent 60%)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
