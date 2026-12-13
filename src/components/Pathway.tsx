"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { roles, type Role } from "@/content";

/** The career path: each stop expands to tell its story and reveal its skills. */
export default function Pathway() {
  return (
    <div className="pathway" data-draw-area>
      <svg className="pathway__line" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true">
        <path
          data-draw
          pathLength={1}
          d="M20 0 C 34 80, 6 160, 20 250 S 34 420, 20 500 S 6 680, 20 760 S 32 920, 20 1000"
        />
      </svg>
      <ol className="pathway__stops" data-stagger>
        {roles.map((r) => (
          <Stop key={r.id} role={r} />
        ))}
      </ol>
    </div>
  );
}

function Stop({ role }: { role: Role }) {
  // every stop starts collapsed, so skills stay hidden until asked for
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  const animate = (next: boolean) => {
    const el = panel.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const done = () => window.dispatchEvent(new Event("layoutchange"));
    gsap.killTweensOf(el);
    if (reduce) {
      gsap.set(el, { height: next ? "auto" : 0, autoAlpha: next ? 1 : 0 });
      done();
      return;
    }
    if (next) {
      gsap.set(el, { autoAlpha: 1 });
      gsap.to(el, { height: "auto", duration: 0.9, ease: "expo.inOut", onComplete: done });
      gsap.fromTo(
        el.querySelectorAll("[data-item]"),
        { y: 18, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", stagger: 0.07, delay: 0.3 },
      );
    } else {
      gsap.to(el, { height: 0, autoAlpha: 0, duration: 0.7, ease: "expo.inOut", onComplete: done });
    }
  };

  return (
    <li className={`stop${open ? " is-open" : ""}${role.current ? " stop--now" : ""}`}>
      <span className="stop__dot" aria-hidden="true" />
      <div className={`stop__card card${role.current ? "" : " card--quiet"}`}>
        <button
          type="button"
          className="stop__head"
          aria-expanded={open}
          aria-controls={`role-${role.id}`}
          onClick={() => {
            animate(!open);
            setOpen(!open);
          }}
        >
          <span className="stop__period">
            {role.period}
            {role.current && <em className="stop__now">now</em>}
          </span>
          <span className="stop__role">{role.role}</span>
          <span className="stop__company">
            {role.company} <span aria-hidden="true">·</span> {role.place}
          </span>
          <span className="stop__toggle" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M4 12h16" />
              <path className="stop__plus" d="M12 4v16" />
            </svg>
          </span>
        </button>
        <div id={`role-${role.id}`} className="stop__panel" ref={panel} aria-hidden={!open}>
          <div className="stop__body">
            <p className="stop__lead" data-item>
              {role.lead}
            </p>
            <ul className="stop__points">
              {role.points.map((p) => (
                <li key={p} data-item>
                  {p}
                </li>
              ))}
            </ul>
            <p className="stop__skills-label" data-item>
              Skills I used here
            </p>
            <ul className="chips">
              {role.skills.map((s) => (
                <li key={s} className="chip" data-item>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </li>
  );
}
