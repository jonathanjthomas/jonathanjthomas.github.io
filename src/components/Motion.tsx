"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll choreography for the DOM, driven by data attributes:
 *   data-split      heading whose words rise out of a mask
 *   data-reveal     element fades up when it enters
 *   data-stagger    children fade up one after another
 *   data-exit       block drifts away as its section leaves
 *   data-draw       SVG path that draws itself as you scroll
 */
export default function Motion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        gsap.from(el.querySelectorAll(".w > span"), {
          yPercent: 110,
          rotate: 2,
          duration: 1.5,
          ease: "expo.out",
          stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 28,
          autoAlpha: 0,
          duration: 1.4,
          ease: "expo.out",
          delay: Number(el.dataset.reveal || 0),
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) => {
        gsap.from(el.children, {
          y: 24,
          autoAlpha: 0,
          duration: 1.3,
          ease: "expo.out",
          stagger: 0.12,
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-exit]").forEach((el) => {
        const section = el.closest("section, footer") ?? el;
        gsap.to(el, {
          y: -50,
          autoAlpha: 0,
          ease: "sine.in",
          scrollTrigger: { trigger: section, start: "bottom 70%", end: "bottom 8%", scrub: 1.2 },
        });
      });

      gsap.utils.toArray<SVGPathElement>("[data-draw]").forEach((path) => {
        gsap.fromTo(
          path,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: { trigger: path.closest("[data-draw-area]") ?? path, start: "top 75%", end: "bottom 60%", scrub: 1.2 },
          },
        );
      });
    });

    // layouts shift when fonts land or cards expand
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("layoutchange", refresh);
    return () => {
      window.removeEventListener("layoutchange", refresh);
      ctx.revert();
    };
  }, []);

  return null;
}
