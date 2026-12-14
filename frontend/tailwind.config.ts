import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        astra: {
          50: "#f0f9ff",
          100: "#e0f2fe",
          200: "#bae6fd",
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#0ea5e9",
          600: "#0284c7",
          700: "#0369a1",
          800: "#075985",
          900: "#0c4a6e",
          950: "#082f49",
        },
        oxford: {
          900: "#0a1128",
          850: "#0f1a36",
          800: "#142247",
          700: "#1e3160",
          50: "#f4f6fa",
        },
        bronze: {
          300: "#dfcfb8",
          400: "#c5a880",
          500: "#b08d5b",
          600: "#967342",
          700: "#7c5b2e",
        },
        parchment: {
          50: "#fcfbf9",
          100: "#f8f6f0",
          200: "#f0ece1",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "sans-serif"],
        display: ["var(--font-serif)", "'Bodoni Moda'", "Didot", "'Bodoni MT'", "'Playfair Display'", "'Cinzel'", "Georgia", "serif"],
        heading: ["var(--font-serif)", "'Bodoni Moda'", "Didot", "'Bodoni MT'", "'Playfair Display'", "'Cinzel'", "Georgia", "serif"],
        serif: ["var(--font-serif)", "'Bodoni Moda'", "Didot", "'Bodoni MT'", "'Playfair Display'", "'Cinzel'", "Georgia", "serif"],
        didot: ["var(--font-serif)", "'Bodoni Moda'", "Didot", "'Bodoni MT'", "'Playfair Display'", "'Cinzel'", "Georgia", "serif"],
        mono: ["var(--font-mono)", "'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
