"use client";

type VT = { startViewTransition?: (cb: () => void) => unknown };

/** Sun / moon switch. The new theme ripples out from the button. */
export default function ThemeToggle() {
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {}
    };
    const r = e.currentTarget.getBoundingClientRect();
    root.style.setProperty("--vt-x", `${r.left + r.width / 2}px`);
    root.style.setProperty("--vt-y", `${r.top + r.height / 2}px`);
    const doc = document as unknown as VT;
    if (doc.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      doc.startViewTransition(apply);
    } else apply();
  };

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Switch between light and dark theme">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <g className="theme-toggle__sun">
          <circle cx="16" cy="16" r="5.5" />
          <path d="M16 3.5v4M16 24.5v4M3.5 16h4M24.5 16h4M7.2 7.2l2.8 2.8M22 22l2.8 2.8M7.2 24.8 10 22M22 10l2.8-2.8" />
        </g>
        <path className="theme-toggle__moon" d="M25.5 19.2A10.5 10.5 0 0 1 12.8 6.5a10.5 10.5 0 1 0 12.7 12.7Z" />
      </svg>
    </button>
  );
}
