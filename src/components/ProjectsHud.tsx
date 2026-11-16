"use client";

/**
 * Controls for the projects journey, so nobody is forced to scroll through
 * every world: step back / forward, jump to the overview, or skip the section.
 * Stage.tsx listens for the `project-go` event and does the scrolling.
 */
export default function ProjectsHud({ count }: { count: number }) {
  const current = () => {
    const f = document.getElementById("projects")?.dataset.focus ?? "-1";
    return f === "all" ? count : Number(f);
  };
  const go = (detail: number | "skip") => window.dispatchEvent(new CustomEvent("project-go", { detail }));

  return (
    <div className="phud">
      <p className="phud__count" aria-hidden="true">
        <span data-project-counter>01</span>
        <span className="phud__total">/ {String(count).padStart(2, "0")}</span>
      </p>
      <div className="phud__controls" role="group" aria-label="Project navigation">
        <button type="button" className="phud__btn phud__btn--icon" onClick={() => go(current() - 1)} aria-label="Previous project">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5 8 12l7 7" />
          </svg>
        </button>
        <button
          type="button"
          className="phud__btn phud__btn--icon"
          onClick={() => (current() >= count ? go("skip") : go(current() + 1))}
          aria-label="Next project"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 5 7 7-7 7" />
          </svg>
        </button>
        <button type="button" className="phud__btn phud__btn--all" onClick={() => go(count)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="5" cy="6" r="1.6" />
            <circle cx="12" cy="6" r="1.6" />
            <circle cx="19" cy="6" r="1.6" />
            <circle cx="5" cy="13" r="1.6" />
            <circle cx="12" cy="13" r="1.6" />
            <circle cx="19" cy="13" r="1.6" />
          </svg>
          See all
        </button>
        <button type="button" className="phud__btn" onClick={() => go("skip")}>
          Skip
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4v15M6 13l6 6 6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
