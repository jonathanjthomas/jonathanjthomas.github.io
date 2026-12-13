"use client";

import { useEffect, useState } from "react";
import { navHidden, sections, site } from "@/content";

/**
 * A quiet, labelled bar across the top: your name on the left, the chapters on
 * the right, the current one underlined. It gains a paper backing once the page
 * has scrolled so text never runs underneath it. On narrow screens the
 * chapters fold into a "Menu" button.
 */
export default function TopNav() {
  const [active, setActive] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onStation = (e: Event) => setActive((e as CustomEvent<number>).detail);
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    onScroll();
    window.addEventListener("station", onStation);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("station", onStation);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    // Stage decides how to get there: a smooth scroll next door, a page turn further away
    window.dispatchEvent(new CustomEvent("travel", { detail: id }));
    setOpen(false);
  };

  // the projects universe belongs to Work
  const current = sections[active]?.id === "projects" ? sections.findIndex((s) => s.id === "work") : active;

  return (
    <header className={`topnav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
      <a className="topnav__name" href="#hello" onClick={go("hello")}>
        {site.name}
      </a>
      <button
        type="button"
        className="topnav__menu"
        aria-expanded={open}
        aria-controls="topnav-links"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav id="topnav-links" className="topnav__links" aria-label="Sections">
        <ol>
          {sections.map((s, i) =>
            navHidden.includes(s.id) ? null : (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={go(s.id)}
                  className={i === current ? "is-active" : undefined}
                  aria-current={i === current ? "location" : undefined}
                >
                  {s.label}
                </a>
              </li>
            ),
          )}
        </ol>
      </nav>
    </header>
  );
}
