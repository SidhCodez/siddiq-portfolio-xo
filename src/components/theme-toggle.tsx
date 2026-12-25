"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Sun, Moon } from "@phosphor-icons/react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-10 w-10 rounded-[10px] border border-transparent" />;
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={`Switch to ${isDark ? "Paper mode" : "Night mode"}`}
      className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-border-surface text-current/75 transition-all duration-200 hover:border-accent hover:text-accent active:scale-95 focus:outline-none focus:ring-1 focus:ring-accent"
    >
      <span className="sr-only">Toggle Theme</span>
      {isDark ? (
        <Sun size={17} weight="regular" />
      ) : (
        <Moon size={17} weight="regular" />
      )}
    </button>
  );
}
