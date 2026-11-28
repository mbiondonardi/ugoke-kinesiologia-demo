import { ambar, celeste, indigo, neutro, pastel, pastelOscuro, rojo, serie, verde, whatsapp } from './src/theme/palette.js';

// El tamaño de letra depende de --font-scale. Márgenes, íconos y cajas usan rem
// y no cambian: los botones A- / A+ agrandan solo el texto, no toda la página.
// --ajuste-fuente compensa fuentes más anchas (el modo dislexia lo baja un poco).
const texto = (rem, lineHeight) => [
  `calc(${rem}rem * var(--font-scale, 1) * var(--ajuste-fuente, 1))`,
  { lineHeight: String(lineHeight) }
];

// Grises y celestes como variables CSS: el modo de alto contraste las redefine en index.css
// sin tocar los componentes. Si la variable no está definida, se usa el color de palette.js.
const canales = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};
const conVariables = (nombre, escala) =>
  Object.fromEntries(
    Object.entries(escala).map(([paso, hex]) => [paso, `rgb(var(--${nombre}-${paso}, ${canales(hex)}) / <alpha-value>)`])
  );

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    fontSize: {
      '2xs': texto(0.8125, 1.4),
      xs: texto(0.875, 1.45),
      sm: texto(1, 1.55),
      base: texto(1.125, 1.6),
      lg: texto(1.25, 1.4),
      xl: texto(1.375, 1.3),
      '2xl': texto(1.75, 1.2),
      '3xl': texto(2.125, 1.15),
      '4xl': texto(2.625, 1.1),
      '5xl': texto(3.25, 1.06),
      '6xl': texto(3.875, 1.03)
    },
    extend: {
      fontFamily: {
        sans: ['"Atkinson Hyperlegible Next"', '"Atkinson Hyperlegible"', 'system-ui', 'sans-serif'],
        display: ['Besley', 'Georgia', 'serif'],
      },
      colors: {
        slate: conVariables('neutro', neutro),
        ugoke: conVariables('celeste', celeste),
        emerald: verde,
        rose: rojo,
        amber: ambar,
        purple: indigo,
        sky: conVariables('celeste', celeste),
        pastel,
        'pastel-oscuro': pastelOscuro,
        serie,
        whatsapp
      }
    },
  },
  plugins: [],
}
