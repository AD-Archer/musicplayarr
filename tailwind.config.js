/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: '#1a73e8',
        secondary: '#1557b0',
        accent: '#4285f4',
        background: '#0f1419',
        'background-alt': '#1a1f2e',
        surface: '#242938',
        text: '#e8eaed',
        'text-secondary': '#9aa0a6',
        border: '#3c4043',
        success: '#34a853',
        warning: '#fbbc04',
        error: '#ea4335',
        disabled: '#5f6368',
      },
    },
  },
  plugins: [],
}

