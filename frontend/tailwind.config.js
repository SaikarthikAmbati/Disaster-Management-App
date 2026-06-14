export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        command: {
          sidebar: '#1E293B',
          content: '#F8FAFC',
          line: '#CBD5E1',
        },
      },
    },
  },
  plugins: [],
};
