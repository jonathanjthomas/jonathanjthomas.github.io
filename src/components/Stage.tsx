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
        const all = focus >= nodes.length;
        projectSection?.setAttribute("data-focus", all ? "all" : String(focus));
        nodes[0]?.parentElement?.classList.toggle("is-all", all);
        if (counter && !all && focus >= 0) counter.textContent = String(focus + 1).padStart(2, "0");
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
          el.tabIndex = on ? 0 : -1;
        }
        if (on) {
          const s = Math.min(1, Math.max(0.6, 9 / sc[j * 4 + 2]));
          el.style.transform = `translate3d(${sc[j * 4].toFixed(1)}px,${sc[j * 4 + 1].toFixed(1)}px,0) scale(${s.toFixed(3)})`;
        }
      }
    };

    // travelling the projects journey without scrolling by hand:
    // -1 = opening view, 0..n-1 = a world, n = the overview, "skip" = next section
    const reduce = () => (reducedMotion ? "auto" : "smooth") as ScrollBehavior;
    const goProject = (to: number | "skip") => {
      const i = sections.findIndex((s) => s.id === "projects");
      if (i < 0) return;
      if (to === "skip") {
        window.scrollTo({ top: tops[i + 1] ?? ends[i], behavior: reduce() });
        return;
      }
      const u = (Math.max(-1, Math.min(nodes.length, to)) + 1) / (nodes.length + 1);
      window.scrollTo({ top: tops[i] + u * (ends[i] - tops[i]) + 2, behavior: reduce() });
    };
    const onGo = (e: Event) => goProject((e as CustomEvent<number | "skip">).detail);
    const nodeClicks = nodes.map((el, j) => {
      const fn = (e: MouseEvent) => {
        // a click on a world that isn't the current stop flies there
        if (el.classList.contains("is-focus") || (e.target as HTMLElement).closest("a")) return;
        goProject(j);
      };
      el.addEventListener("click", fn);
      return fn;
    });

    // Anchor links. A hop to the neighbouring section is a smooth scroll; anything
    // further (e.g. "Back to the top") would drag the camera through every scene
    // in between, so the page is turned instead: veil in, jump, veil out.
    const veil = document.querySelector<HTMLElement>(".veil");
    const veilLabel = document.querySelector<HTMLElement>("[data-veil-label]");
    let travelling = 0;
    const travel = (id: string) => {
      const target = sections.findIndex((s) => s.id === id);
      if (target < 0) return;
      history.replaceState(null, "", `#${id}`);
      const here = state.f > 0.5 ? state.i + 1 : state.i;
      if (reducedMotion || !veil) {
        window.scrollTo({ top: tops[target] + 1, behavior: "auto" });
        engine?.snap();
        return;
      }
      if (Math.abs(target - here) <= 1) {
        window.scrollTo({ top: tops[target] + 1, behavior: "smooth" });
        return;
      }
      window.clearTimeout(travelling);
      if (veilLabel) veilLabel.textContent = sections[target].dataset.label ?? id;
      veil.classList.remove("is-leaving");
      veil.classList.add("is-on");
      travelling = window.setTimeout(() => {
        window.scrollTo({ top: tops[target] + 1, behavior: "auto" });
        read();
        engine?.snap();
        window.dispatchEvent(new Event("layoutchange"));
        travelling = window.setTimeout(() => {
          veil.classList.add("is-leaving");
          veil.classList.remove("is-on");
          travelling = window.setTimeout(() => veil.classList.remove("is-leaving"), 900);
        }, 260);
      }, 620);
    };
    const onAnchor = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement).closest?.('a[href^="#"]');
      const id = a?.getAttribute("href")?.slice(1);
      if (!id || !document.getElementById(id)) return;
      e.preventDefault();
      travel(id);
    };
    const onTravel = (e: Event) => travel((e as CustomEvent<string>).detail);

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
    window.addEventListener("project-go", onGo);
    window.addEventListener("travel", onTravel);
    document.addEventListener("click", onAnchor);
    document.addEventListener("visibilitychange", onVisibility);

    const mo = new MutationObserver(() => engine?.setTheme((root.dataset.theme as ThemeName) || "light"));
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    const start = async () => {
      try {
        const { createEngine } = await import("@/three/engine");
        if (dead) return;
        engine = createEngine(canvas, {
          theme: (root.dataset.theme as ThemeName) || "light",
          stations: sections.map((s) => s.id),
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
      window.removeEventListener("project-go", onGo);
      window.removeEventListener("travel", onTravel);
      document.removeEventListener("click", onAnchor);
      window.clearTimeout(travelling);
      nodes.forEach((el, j) => el.removeEventListener("click", nodeClicks[j]));
      document.removeEventListener("visibilitychange", onVisibility);
      engine?.dispose();
    };
  }, []);

  return <canvas ref={ref} className="stage" aria-hidden="true" />;
}
