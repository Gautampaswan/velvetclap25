/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./public/**/*.html'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#08090F',
        surface: '#10121A',
        'surface-high': '#161922',
        'surface-card': '#12151E',
        wireframe: '#2A3144',
        'wireframe-mid': '#3D4660',
        'wireframe-light': '#5A6482',
        velvet: {
          DEFAULT: '#4F5D7A',
          deep: '#3A4660',
          light: '#6B7FA3',
        },
        clap: {
          DEFAULT: '#D4612F',
          hover: '#E87744',
          dim: '#B04E24',
        },
        lime: {
          DEFAULT: '#D4612F',
          hover: '#E87744',
          dim: '#B04E24',
        },
        purple: {
          accent: '#4F5D7A',
          dim: '#3A4660',
        },
        coral: {
          urgent: '#E87744',
          deep: '#D4612F',
        },
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        bricolage: ['"Bricolage Grotesque"', 'sans-serif'],
        instrument: ['"Instrument Serif"', 'serif'],
        space: ['"Space Grotesk"', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'zine-lime': '4px 4px 0px 0px #D4612F',
        'zine-velvet': '4px 4px 0px 0px #4F5D7A',
        'zine-white': '4px 4px 0px 0px #FFFFFF',
        'zine-black': '4px 4px 0px 0px #000000',
        'zine-coral': '4px 4px 0px 0px #E87744',
      },
    },
  },
  plugins: [],
};