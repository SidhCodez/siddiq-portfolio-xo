import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // Design System Palette Tokens (extracted from guiferreira.com)
        bg: "var(--bg)",
        paper: "var(--paper)",
        night: "var(--night)",
        surface: "var(--surface)",
        "surface-strong": "var(--surface-strong)",
        ink: "var(--ink)",
        accent: "var(--accent)",
        "accent-strong": "var(--accent-strong)",
        "accent-ink": "var(--accent-ink)",
        secondary: "var(--secondary)",
        muted: "var(--muted)",
        "muted-soft": "var(--muted-soft)",
        success: "var(--success)",
        warning: "var(--warning)",

        // Reference hex codes
        charcoal: "#16141b",
        "deep-night": "#0e0d12",
        bone: "#f2ede4",
        vermilion: "#ff4f2b",
        mist: "#aaa49d",
        bust: {
          a: "#d8cdc0",
          b: "#b3a596",
        },

        // Borders
        "border-subtle": "var(--border-subtle)",
        "border-surface": "var(--border-surface)",
        "border-strong": "var(--border-strong)",
      },
      fontFamily: {
        // Grotesque utility/display (Bricolage Grotesque variable)
        bricolage: ["var(--font-bricolage)", "sans-serif"],
        inter: ["var(--font-bricolage)", "sans-serif"],
        display: ["var(--font-bricolage)", "sans-serif"],
        // Serif editorial display (Fraunces variable, light + italic)
        fraunces: ["var(--font-fraunces)", "Georgia", "serif"],
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      letterSpacing: {
        eyebrow: "0.16em",
        button: "0.1em",
        display: "-0.035em",
      },
      borderRadius: {
        btn: "10px",
        card: "19.2px",
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
