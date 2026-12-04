export const THEME_STORAGE_KEY = "theme";

// Runs before paint so a saved choice never flashes the wrong theme.
export const themeInitScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export type Theme = "light" | "dark";

// The saved choice wins; otherwise the site follows the operating system.
export function currentTheme(): Theme {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "light" || explicit === "dark") return explicit;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
