/**
 * POSTCSS CONFIG — how the CSS is built.
 * tailwindcss turns the Tailwind classes into real CSS; autoprefixer adds
 * browser prefixes (-webkit- etc.) where older browsers need them.
 * You shouldn't need to touch this.
 */
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} },
};
