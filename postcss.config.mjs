// Tailwind CSS v4 via PostCSS. Works with both the webpack and Turbopack
// pipelines, so `@theme`, `@custom-variant` and utility generation run
// regardless of how `next build` compiles CSS.
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
