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
          red: "#FF2E4C",
          redLight: "#FF4D66",
          redDark: "#D91432",
          bgDark: "#0d0b0c",
          cardDark: "#151214",
          borderDark: "#261e22",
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
