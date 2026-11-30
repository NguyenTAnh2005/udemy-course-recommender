// src/components/ThemeToggle.jsx
import { Moon, Sun } from "lucide-react";
import useTheme from "../hooks/useTheme";
import { BTN_ICON } from "../utils/style";

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggle}
      className={BTN_ICON}
      aria-label={isDark ? "Chuyển sang sáng" : "Chuyển sang tối"}
      title={isDark ? "Chế độ sáng" : "Chế độ tối"}
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}
