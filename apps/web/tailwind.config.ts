import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "#FF5500",
          orangeLight: "#FF6B1A",
          orangeDark: "#CC4400",
          bgDark: "#0d0c0b",
          cardDark: "#161413",
          borderDark: "#282320",
        },
      },
      fontFamily: {
        display: ["Bricolage Grotesque", "Space Grotesk", "sans-serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
