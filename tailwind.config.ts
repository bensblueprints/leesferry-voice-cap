import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bark: "#1c1410",
        moss: "#c2410c",
        sage: "#a8a29e",
        gold: "#fbbf24",
        cream: "#fef3e2",
        rust: "#991b1b"
      },
      fontFamily: {
        serif: ["'Playfair Display'", "Georgia", "serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};
export default config;
