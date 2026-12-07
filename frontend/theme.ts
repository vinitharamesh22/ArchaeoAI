export type Theme = "auto" | "light" | "dark";
export const getTheme = (): Theme => { try { return (localStorage.getItem("archaeoai:theme") as Theme) || "auto"; } catch { return "auto"; } };
export function applyTheme(t: Theme) {
  if (t === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", t);
  try { localStorage.setItem("archaeoai:theme", t); } catch { /* ignore */ }
}
