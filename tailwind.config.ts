import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    // Mobile-first screen breakpoints. `xs` lets us tune for iPhone SE and
    // older compact Androids without overriding Tailwind's standard stops.
    screens: {
      xs: "420px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        // Mutt's palette — diner mustard, ketchup red, charred char, paper cream.
        mustard: {
          50: "#fdf6e3",
          100: "#fbe9b7",
          200: "#f6d572",
          300: "#efc035",
          400: "#e0a81f",
          500: "#c48a14",
          600: "#9a6a0e",
          700: "#704d0a",
          800: "#4c3407",
          900: "#2e1f04",
        },
        ketchup: {
          500: "#d93a24",
          600: "#b82e1b",
          700: "#8e2214",
        },
        char: {
          700: "#2b2320",
          800: "#1d1816",
          900: "#120f0e",
        },
        cream: {
          50: "#fdf9f0",
          100: "#f9f1dc",
          200: "#f1e3bd",
        },
      },
      fontFamily: {
        display: ['"Impact"', '"Oswald"', "system-ui", "sans-serif"],
        body: ['"Inter"', "system-ui", "sans-serif"],
        hand: ['"Patrick Hand"', '"Comic Sans MS"', "cursive"],
      },
      boxShadow: {
        diner: "0 6px 0 0 rgba(0,0,0,0.15)",
        paper: "0 1px 2px rgba(0,0,0,0.08), 0 4px 20px rgba(0,0,0,0.08)",
      },
      backgroundImage: {
        paper:
          "radial-gradient(circle at 1px 1px, rgba(0,0,0,0.05) 1px, transparent 0)",
      },
    },
  },
  plugins: [],
};

export default config;
