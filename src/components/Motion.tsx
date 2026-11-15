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
          yPercent: 115,
          rotate: 4,
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.045,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 44,
          autoAlpha: 0,
          duration: 1,
          ease: "power3.out",
          delay: Number(el.dataset.reveal || 0),
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) => {
        gsap.from(el.children, {
          y: 36,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-exit]").forEach((el) => {
        const section = el.closest("section, footer") ?? el;
        gsap.to(el, {
          y: -90,
          autoAlpha: 0,
          scale: 0.96,
          ease: "power1.in",
          scrollTrigger: { trigger: section, start: "bottom 62%", end: "bottom 12%", scrub: 0.4 },
        });
      });

      gsap.utils.toArray<SVGPathElement>("[data-draw]").forEach((path) => {
        gsap.fromTo(
          path,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: { trigger: path.closest("[data-draw-area]") ?? path, start: "top 75%", end: "bottom 60%", scrub: 0.5 },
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
