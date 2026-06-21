import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["class"],
  theme: {
    extend: {
      colors: {
        // Enterprise UI Colors (Strictly matching prompt)
        primary: "#C1121F",
        background: "#FFFFFF",
        secondary: "#F8F9FA",
        border: "#E5E7EB",
        textMain: "#111827",
        
        // Severity Colors
        critical: "#DC2626",
        high:     "#EA580C",
        medium:   "#D97706",
        low:      "#16A34A",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      boxShadow: {
        "glass":         "0 4px 30px rgba(0, 0, 0, 0.1)",
        "card":          "0 2px 10px rgba(0, 0, 0, 0.05)",
        "modern":        "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
