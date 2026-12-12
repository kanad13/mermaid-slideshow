/** @type {import('tailwindcss').Config} */
export default {
  // Follow the OS color scheme natively without JS or storage, while isolating the off-screen PDF
  // print tree so exported pages stay light even when the browser prefers dark mode.
  darkMode: [
    'variant',
    '@media (prefers-color-scheme: dark) { &:not(.print-deck, .print-deck *) }',
  ],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    './scripts/build-guides.mjs',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
