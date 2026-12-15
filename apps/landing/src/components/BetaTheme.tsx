"use client";

import { useEffect, useState } from "react";

/** Same key and values as the Lexica app (apps/lexica/app/lib/theme.ts), so the choice reads the same way. */
const KEY = "lexica-theme";
type Theme = "dark" | "light";

/**
 * Runs before first paint (inlined in the beta layout): a saved choice wins,
 * otherwise the device setting, so a light-mode visitor never sees a dark flash.
 */
export const BETA_THEME_BOOT = `(function(){try{var p=localStorage.getItem('${KEY}');var d=!window.matchMedia||matchMedia('(prefers-color-scheme: dark)').matches;var t=p==='light'||p==='dark'?p:(d?'dark':'light');document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

function current(): Theme {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

/** Sun / moon button in the header: switches between the app's two themes and remembers the choice on this device. */
export function BetaTheme() {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setTheme(current()), 0);
    return () => {
      clearTimeout(t);
      // Leaving /beta: the rest of the site has no light theme
      document.documentElement.removeAttribute("data-theme");
    };
  }, []);
  const flip = () => {
    const next: Theme = current() === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(KEY, next); } catch { /* private mode */ }
    setTheme(next);
  };
  const toLight = theme !== "light";
  return (
    <button type="button" className="b-theme" onClick={flip} aria-label={toLight ? "Đổi sang giao diện sáng" : "Đổi sang giao diện tối"} title={toLight ? "Giao diện sáng" : "Giao diện tối"}>
      {toLight ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
      )}
    </button>
  );
}
