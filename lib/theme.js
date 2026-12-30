export const THEME_KEY = "lucas-reis.theme";

// The document is the source of truth even when the browser denies storage.
export function currentTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function applyTheme(theme) {
  if (currentTheme() === theme) return;
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event("themechange"));
}

export function toggleTheme() {
  const next = currentTheme() === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Keep the selection in this document when persistence is unavailable.
  }
}

export function subscribeToTheme(notify) {
  function restore(event) {
    if (event.type === "pageshow" && !event.persisted) return;
    if (event.type === "storage" && event.key && event.key !== THEME_KEY) return;
    try {
      applyTheme(localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light");
    } catch {
      // Retain the current theme.
    }
  }
  window.addEventListener("themechange", notify);
  window.addEventListener("pageshow", restore);
  window.addEventListener("storage", restore);
  return () => {
    window.removeEventListener("themechange", notify);
    window.removeEventListener("pageshow", restore);
    window.removeEventListener("storage", restore);
  };
}
