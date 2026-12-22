import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,tsx,mdx}",
    "./src/components/**/*.{js,ts,tsx,mdx}",
    "./src/app/**/*.{js,ts,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F7FAF8",
        surface: "#FFFFFF",
        sage: {
          50: "#EEF7F2",
          100: "#D7EDE1",
          200: "#B0DBC5",
          600: "#247A5B",
          700: "#1C6349",
          800: "#154D39",
        },
        ink: {
          900: "#17201C",
          700: "#3C4B44",
          500: "#63746C",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
