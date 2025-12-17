/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neu: {
          bg: '#e0e5ec',
          'bg-dark': '#d1d9e6',
          'bg-light': '#f0f5fc',
          text: '#4a5568',
          'text-dark': '#2d3748',
          'text-muted': '#718096',
          primary: '#6366f1',
          'primary-light': '#818cf8',
          'primary-dark': '#4f46e5',
          success: '#10b981',
          warning: '#f59e0b',
          danger: '#ef4444',
          info: '#3b82f6',
        },
      },
      boxShadow: {
        'neu-flat': '6px 6px 12px #b8bec7, -6px -6px 12px #ffffff',
        'neu-pressed': 'inset 4px 4px 8px #b8bec7, inset -4px -4px 8px #ffffff',
        'neu-convex': '6px 6px 12px #b8bec7, -6px -6px 12px #ffffff, inset 1px 1px 2px #ffffff, inset -1px -1px 2px #b8bec7',
        'neu-concave': 'inset 6px 6px 12px #b8bec7, inset -6px -6px 12px #ffffff',
        'neu-sm': '3px 3px 6px #b8bec7, -3px -3px 6px #ffffff',
        'neu-sm-pressed': 'inset 2px 2px 4px #b8bec7, inset -2px -2px 4px #ffffff',
        'neu-lg': '10px 10px 20px #b8bec7, -10px -10px 20px #ffffff',
        'neu-sidebar': '8px 0 16px #b8bec7',
      },
      borderRadius: {
        'neu': '16px',
        'neu-sm': '12px',
        'neu-lg': '24px',
        'neu-full': '50px',
      },
    },
  },
  plugins: [],
}
