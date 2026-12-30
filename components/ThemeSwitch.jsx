"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { currentTheme, subscribeToTheme, toggleTheme } from "@/lib/theme";
import styles from "./ThemeSwitch.module.css";

export default function ThemeSwitch({ locale }) {
  const theme = useSyncExternalStore(subscribeToTheme, currentTheme, () => null);
  const label = locale === "pt-BR" ? "Modo escuro" : "Dark mode";
  return (
    <button type="button" role="switch" className={styles.switch}
      aria-label={label} title={label} aria-checked={theme === "dark"}
      disabled={theme === null} onClick={toggleTheme}>
      <span className={styles.track} aria-hidden="true">
        <Sun size={16} />
        <Moon size={15} />
      </span>
    </button>
  );
}
