"use client";

import { useEffect, useRef } from "react";
import { projects } from "@/content";
import type { Engine } from "@/three/engine";
import type { ThemeName } from "@/three/style";

/**
 * The fixed 3D backdrop. Owns the frame loop: reads the scroll position,
 * turns it into "which section, how far through" and hands that to the
 * engine, then pins the project cards to their planets.
 *
 * Three.js is loaded after first paint so the text is readable immediately.
 */
export default function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const root = document.documentElement;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let engine: Engine | null = null;
    let raf = 0;
    let dead = false;

    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-station]"));
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-project]"));
    const projectSection = document.getElementById("projects");
    const counter = document.querySelector<HTMLElement>("[data-project-counter]");
    let tops: number[] = [];
    let ends: number[] = [];

    const measure = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      tops = sections.map((s) => s.getBoundingClientRect().top + y);
      ends = sections.map((s, i) => Math.max(tops[i], tops[i] + s.offsetHeight - vh));
    };

    const state = { i: 0, f: 0, u: 0 };
    const read = () => {
      const y = window.scrollY;
      let i = 0;
      for (let k = 1; k < tops.length; k++) if (y >= tops[k]) i = k;
      const hold = ends[i] - tops[i];
      if (y > ends[i] && i < tops.length - 1) {
        state.f = Math.min(1, (y - ends[i]) / Math.max(1, tops[i + 1] - ends[i]));
        state.u = 1;
      } else {
        state.f = 0;
        state.u = hold > 0 ? Math.min(1, Math.max(0, (y - tops[i]) / hold)) : 0;
      }
      state.i = i;
    };

    let active = -1;
    let focus = -2;
    const nodeState = nodes.map(() => "");

    const loop = () => {
      raf = requestAnimationFrame(loop);
      read();

      const now = state.f > 0.5 ? state.i + 1 : state.i;
      if (now !== active) {
        active = now;
        root.dataset.section = sections[now]?.id ?? "";
        window.dispatchEvent(new CustomEvent("station", { detail: now }));
      }
      if (!engine) return;
      engine.frame(state);

      if (engine.focus !== focus) {
        focus = engine.focus;
        projectSection?.setAttribute("data-focus", String(focus));
        if (counter) counter.textContent = String(Math.max(0, focus) + 1).padStart(2, "0");
      }
      const sc = engine.screens;
      for (let j = 0; j < nodes.length; j++) {
        const on = sc[j * 4 + 3] > 0;
        const el = nodes[j];
        const key = on ? (j === focus ? "f" : "o") : "";
        if (key !== nodeState[j]) {
          nodeState[j] = key;
          el.classList.toggle("is-on", on);
          el.classList.toggle("is-focus", j === focus && on);
        }
        if (on) {
          const s = Math.min(1, Math.max(0.6, 9 / sc[j * 4 + 2]));
          el.style.transform = `translate3d(${sc[j * 4].toFixed(1)}px,${sc[j * 4 + 1].toFixed(1)}px,0) scale(${s.toFixed(3)})`;
        }
      }
    };

    const onResize = () => {
      measure();
      engine?.resize();
    };
    const onPointer = (e: PointerEvent) => {
      engine?.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    };

    measure();
    raf = requestAnimationFrame(loop);
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    const mo = new MutationObserver(() => engine?.setTheme((root.dataset.theme as ThemeName) || "light"));
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    const start = async () => {
      try {
        const { createEngine } = await import("@/three/engine");
        if (dead) return;
        engine = createEngine(canvas, {
          theme: (root.dataset.theme as ThemeName) || "light",
          projectCount: projects.length,
          reducedMotion,
        });
        read();
        engine.frame(state);
        canvas.classList.add("is-ready");
        root.classList.add("has-3d");
      } catch (err) {
        console.warn("3D scene unavailable, falling back to the flat page.", err);
        root.classList.add("no-3d");
      }
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => void start(), { timeout: 800 })
      : window.setTimeout(() => void start(), 120);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      engine?.dispose();
    };
  }, []);

  return <canvas ref={ref} className="stage" aria-hidden="true" />;
}
