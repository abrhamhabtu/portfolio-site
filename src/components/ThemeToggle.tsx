import { Moon, Sun } from "lucide-react";
import { cx } from "../lib/cx";
import { useUi } from "./UiProvider";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useUi();
  const label = theme === "dark" ? "Switch to light theme" : theme === "light" ? "Switch to dark theme" : "Toggle theme";
  return (
    <button type="button" className={cx("iconbtn", "theme-toggle", className)} onClick={toggleTheme} aria-label={label} title={label}>
      {/* Both icons render; CSS shows the right one from <html data-theme> so SSR never mismatches. */}
      <Sun className="theme-toggle__sun" size={17} aria-hidden="true" />
      <Moon className="theme-toggle__moon" size={17} aria-hidden="true" />
    </button>
  );
}
