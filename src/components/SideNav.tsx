"use client";

import { useEffect, useRef, useState } from "react";
import { sections } from "@/content";

/**
 * Section navigation that slides out when the pointer drifts toward the left
 * edge (or when focused with the keyboard). A slim rail of ticks stays
 * visible as a hint; on touch screens the rail itself is the toggle.
 */
export default function SideNav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const panel = ref.current?.querySelector<HTMLElement>(".sidenav__panel");
      const w = panel?.offsetWidth ?? 240;
      setOpen((was) => (was ? e.clientX < w + 48 : e.clientX < 56));
    };
    const onStation = (e: Event) => setActive((e as CustomEvent<number>).detail);
    const onLeave = () => setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("station", onStation);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("station", onStation);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
    setOpen(false);
  };

  return (
    <nav
      ref={ref}
      className={`sidenav${open ? " is-open" : ""}`}
      aria-label="Sections"
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        className="sidenav__rail"
        aria-label={open ? "Close section menu" : "Open section menu"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {sections.map((s, i) => (
          <span key={s.id} className={i === active ? "is-active" : undefined} />
        ))}
      </button>
      <div className="sidenav__panel">
        <p className="sidenav__title">Jump to</p>
        <ol>
          {sections.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={go(s.id)}
                className={i === active ? "is-active" : undefined}
                aria-current={i === active ? "true" : undefined}
                tabIndex={open ? 0 : -1}
              >
                <span className="sidenav__num">{String(i + 1).padStart(2, "0")}</span>
                <span className="sidenav__label">{s.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
