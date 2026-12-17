import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["class", '[data-theme="light"]'],
  theme: {
    extend: {
      colors: {
        // Design System Palette Tokens
        bg: "var(--bg)",
        surface: "var(--surface)",
        ink: "var(--ink)",
        accent: "var(--accent)",
        "accent-strong": "var(--accent-strong)",
        secondary: "var(--secondary)",
        muted: "var(--muted)",
        success: "var(--success)",
        warning: "var(--warning)",

        // Specific named hex codes for reference
        charcoal: "#0B0A07",
        bone: "#FAF5EA",
        saffron: {
          dark: "#E0A24A",
          light: "#A45E10",
        },
        sage: {
          dark: "#8EA582",
          light: "#4F6B52",
        },

        // Borders
        "border-subtle": "var(--border-subtle)",
        "border-surface": "var(--border-surface)",
        "border-strong": "var(--border-strong)",
      },
      fontFamily: {
        fraunces: ["var(--font-cabinet)", "sans-serif"],
        inter: ["var(--font-cabinet)", "sans-serif"],
      },
      letterSpacing: {
        eyebrow: "0.18em",
        button: "0.14em",
        display: "-0.02em",
      },
      borderRadius: {
        btn: "2px",
        card: "3px",
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
