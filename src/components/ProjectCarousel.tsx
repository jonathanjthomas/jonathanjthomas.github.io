"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/content";
import type { Figures } from "@/three/figures";
import type { ThemeName } from "@/three/style";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Selected work as one carousel. A plate on the left holds a small 3D figure
 * of the current project; the pages on the right scroll sideways with native
 * scroll-snap, so swipe, trackpad, arrow keys, the buttons and the dots all
 * move the same track, and the page itself always scrolls normally.
 */
export default function ProjectCarousel({ projects }: { projects: Project[] }) {
  const track = useRef<HTMLOListElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const figures = useRef<Figures | null>(null);
  const [index, setIndex] = useState(0);
  // the slide we are heading to; ahead of `index` while a smooth scroll is under way
  const target = useRef(0);
  const steering = useRef(false);
  const n = projects.length;

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const j = Math.max(0, Math.min(n - 1, i));
      const slide = el.children[j] as HTMLElement | undefined;
      if (!slide) return;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.current = j;
      steering.current = !reduce;
      setIndex(j);
      el.scrollTo({ left: slide.offsetLeft - el.offsetLeft, behavior: reduce ? "auto" : "smooth" });
    },
    [n],
  );

  // which slide is in place: the one whose left edge is nearest the track's
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    let settle = 0;
    const nearest = () => {
      const kids = Array.from(el.children) as HTMLElement[];
      let best = 0, bd = Infinity;
      kids.forEach((k, i) => {
        const d = Math.abs(k.offsetLeft - el.offsetLeft - el.scrollLeft);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      target.current = best;
      setIndex(best);
    };
    // a swipe or trackpad scroll moves the index as it goes; a button press already set it
    const onScroll = () => {
      window.clearTimeout(settle);
      // fallback for browsers without "scrollend"
      settle = window.setTimeout(onEnd, steering.current ? 1500 : 180);
      if (steering.current) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(nearest);
    };
    const onEnd = () => {
      window.clearTimeout(settle);
      steering.current = false;
      nearest();
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("scrollend", onEnd);
    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("scrollend", onEnd);
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
    };
  }, []);

  useEffect(() => {
    figures.current?.show(index);
  }, [index]);

  // the 3D plate: loaded after first paint, drawn only while it is on screen
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const root = document.documentElement;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dead = false;
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!figures.current) return;
      if (visible && !document.hidden) figures.current.start();
      else figures.current.stop();
    });
    io.observe(c);
    const ro = new ResizeObserver(() => figures.current?.resize());
    ro.observe(c);
    const mo = new MutationObserver(() => figures.current?.setTheme((root.dataset.theme as ThemeName) || "light"));
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    const onVis = () => {
      if (document.hidden) figures.current?.stop();
      else if (visible) figures.current?.start();
    };
    document.addEventListener("visibilitychange", onVis);
    const onPointer = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      figures.current?.setPointer(
        Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)),
        Math.max(-1, Math.min(1, -(((e.clientY - r.top) / r.height) * 2 - 1))),
      );
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const load = async () => {
      try {
        const { createFigures } = await import("@/three/figures");
        if (dead) return;
        figures.current = createFigures(
          c,
          projects.map((p) => p.figure),
          { theme: (root.dataset.theme as ThemeName) || "light", reducedMotion },
        );
        c.classList.add("is-ready");
        if (visible) figures.current.start();
      } catch (err) {
        console.warn("Project figures unavailable.", err);
      }
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => void load(), { timeout: 1500 })
      : window.setTimeout(() => void load(), 300);

    return () => {
      dead = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointer);
      figures.current?.dispose();
      figures.current = null;
    };
  }, [projects]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(target.current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(target.current - 1);
    }
  };

  const p = projects[index];

  return (
    <div className="carousel" role="region" aria-roledescription="carousel" aria-label="Selected work" onKeyDown={onKey}>
      <figure className="plate">
        <div className="plate__frame">
          <canvas ref={canvas} className="plate__canvas" aria-hidden="true" />
        </div>
        <figcaption className="plate__caption" aria-live="polite">
          <span className="plate__fig">Fig. 2.{index + 1}</span> {p.caption}
        </figcaption>
      </figure>

      <div className="carousel__main">
        <ol className="carousel__track" ref={track} tabIndex={0} aria-label="Projects; use the arrow keys to move">
          {projects.map((q, i) => (
            <li
              key={q.name}
              className={`slide${i === index ? " is-current" : ""}`}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}: ${q.name}`}
            >
              <p className="slide__context">{q.rank === "featured" ? `Featured · ${q.context}` : q.context}</p>
              <h3 className="slide__name">{q.name}</h3>
              <p className="slide__tagline">{q.tagline}</p>
              <dl className="slide__story">
                {q.problem ? (
                  <div>
                    <dt>Problem</dt>
                    <dd>{q.problem}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Approach</dt>
                  <dd>{q.approach}</dd>
                </div>
                <div className="slide__result">
                  <dt>Result</dt>
                  <dd>{q.result}</dd>
                </div>
              </dl>
              <p className="slide__tags">{q.tags.join(" · ")}</p>
              <a className="slide__link" href={q.github} tabIndex={i === index ? 0 : -1}>
                View on GitHub <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ol>

        <div className="carousel__controls">
          <div className="carousel__dots" role="group" aria-label="Choose a project">
            {projects.map((q, i) => (
              <button
                key={q.name}
                type="button"
                className={`carousel__dot${i === index ? " is-current" : ""}`}
                aria-label={`Show ${q.name}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
              >
                <span />
              </button>
            ))}
          </div>
          <div className="carousel__step">
            <button type="button" className="carousel__btn" onClick={() => go(target.current - 1)} disabled={index === 0} aria-label="Previous project">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <p className="carousel__count">
              {pad(index + 1)} <span>/ {pad(n)}</span>
            </p>
            <button type="button" className="carousel__btn" onClick={() => go(target.current + 1)} disabled={index === n - 1} aria-label="Next project">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
