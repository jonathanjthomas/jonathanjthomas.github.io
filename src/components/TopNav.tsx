"use client";

import { useEffect, useRef, useState } from "react";
import { navHidden, sections, site } from "@/content";
import ThemeToggle from "@/components/ThemeToggle";

/**
 * The running head: one slim sheet at the top of the page, like the header
 * line of a journal. Your name, the chapter you're in, a Contents button that
 * opens the chapter list, and the theme switch. It slides away while you read
 * downward and comes back as soon as you scroll up; it never hides while the
 * contents are open or something inside it has focus.
 */
export default function TopNav() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    const onStation = (e: Event) => setActive((e as CustomEvent<number>).detail);
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      if (Math.abs(dy) > 6) {
        // stay put while someone is tabbing through it
        const focused = !!ref.current?.querySelector(":focus-visible");
        setHidden(dy > 0 && y > 160 && !focused);
        lastY = y;
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("station", onStation);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("station", onStation);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    // Stage decides how to get there: a smooth scroll next door, a page turn further away
    window.dispatchEvent(new CustomEvent("travel", { detail: id }));
    setOpen(false);
  };

  // chapters as the reader sees them; a hidden section belongs to the one before it
  const chapters = sections.filter((s) => s.id === "hello" || !navHidden.includes(s.id));
  let current = 0;
  sections.forEach((s, i) => {
    const k = chapters.findIndex((c) => c.id === s.id);
    if (i <= active && k >= 0) current = k;
  });
  const name = (i: number) => (i === 0 ? "Title page" : chapters[i].label);
  // "Jonathan John Thomas" → "J. J. Thomas" for narrow screens
  const parts = site.name.split(" ");
  const short = [...parts.slice(0, -1).map((w) => `${w[0]}.`), parts.at(-1)].join(" ");
  const num = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <header
      ref={ref}
      className={`runhead${hidden && !open ? " is-hidden" : ""}${open ? " is-open" : ""}`}
      onFocus={() => setHidden(false)}
    >
      <div className="runhead__bar">
        <a className="runhead__name" href="#hello" onClick={go("hello")} aria-label={site.name}>
          <span className="runhead__full">{site.name}</span>
          <span className="runhead__short">{short}</span>
        </a>
        <span className="runhead__rule" aria-hidden="true" />
        <p className="runhead__here">
          § {num(current)} · {name(current)}
        </p>
        <button
          type="button"
          className="runhead__btn"
          aria-expanded={open}
          aria-controls="runhead-contents"
          onClick={() => setOpen((o) => !o)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
          </svg>
          Contents
        </button>
        <ThemeToggle />
      </div>
      <nav id="runhead-contents" className="runhead__contents" aria-label="Contents" hidden={!open}>
        <ol>
          {chapters.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={go(s.id)}
                className={i === current ? "is-active" : undefined}
                aria-current={i === current ? "location" : undefined}
              >
                <span>{name(i)}</span>
                <span className="runhead__leader" aria-hidden="true" />
                <span className="runhead__num">{num(i)}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </header>
  );
}
