import Motion from "@/components/Motion";
import Pathway from "@/components/Pathway";
import TopNav from "@/components/TopNav";
import Stage from "@/components/Stage";
import ThemeToggle from "@/components/ThemeToggle";
import ProjectsHud from "@/components/ProjectsHud";
import { education, projects, publications, site, speaking, toolbox } from "@/content";

/** Words wrapped in masks so headings can rise into place. */
function Split({ children }: { children: string }) {
  return (
    <>
      {children.split(" ").map((w, i) => (
        <span key={i}>
          <span className="w">
            <span>{w}</span>
          </span>{" "}
        </span>
      ))}
    </>
  );
}

function Eyebrow({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="eyebrow" data-reveal>
      <span className="eyebrow__n">{n}</span>
      {children}
    </p>
  );
}

const Arrow = () => (
  <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 19 19 5M8 5h11v11" />
  </svg>
);

export default function Home() {
  return (
    <>
      {/* turbulence filter that makes straight CSS borders look hand-drawn */}
      <svg className="defs" aria-hidden="true" focusable="false">
        <filter id="sketch" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <Stage />
      <div className="veil" aria-hidden="true">
        <p>
          <span>turning to</span>
          <b data-veil-label />
        </p>
      </div>
      <Motion />
      <TopNav />
      <ThemeToggle />

      <main>
        {/* ── hello ────────────────────────────────────────────────── */}
        <section id="hello" data-label="Hello" className="section hero" data-station>
          <div className="hero__inner" data-exit>
            <p className="eyebrow hero__in" style={{ "--d": "0.1s" } as React.CSSProperties}>
              <span className="eyebrow__n">01</span>
              {site.title} · {site.location}
            </p>
            <h1 className="hero__title">
              <span className="w">
                <span style={{ "--d": "0.2s" } as React.CSSProperties}>Hi,</span>
              </span>{" "}
              <span className="w">
                <span style={{ "--d": "0.28s" } as React.CSSProperties}>I&rsquo;m</span>
              </span>{" "}
              <span className="w hero__name">
                <span style={{ "--d": "0.36s" } as React.CSSProperties}>
                  <em>{site.firstName}</em>
                </span>
                <svg className="scribble" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
                  <path pathLength={1} d="M4 14 C 40 4, 70 22, 110 12 S 180 4, 220 13 S 280 18, 296 8" />
                </svg>
              </span>
            </h1>
            <p className="lede hero__in" style={{ "--d": "0.6s" } as React.CSSProperties}>
              {site.intro}
            </p>
            <div className="hero__cta hero__in" style={{ "--d": "0.75s" } as React.CSSProperties}>
              <a className="btn btn--primary" href="#projects">
                Follow the path
              </a>
              <a className="btn" href="#contact">
                Say hello
              </a>
            </div>
            <ul className="hero__facts hero__in" style={{ "--d": "0.95s" } as React.CSSProperties}>
              <li>Bayut &amp; dubizzle</li>
              <li>First Class Honours, Heriot-Watt</li>
              <li>Published at AAAI &amp; PRICAI</li>
            </ul>
          </div>
          <a className="scroll-cue hero__in" href="#projects" style={{ "--d": "1.2s" } as React.CSSProperties}>
            <span>scroll</span>
            <svg viewBox="0 0 16 40" aria-hidden="true">
              <path d="M8 2v34M2 30l6 7 6-7" />
            </svg>
          </a>
        </section>

        {/* ── projects ────────────────────────────────────────────────── */}
        <section
          id="projects" data-label="Work"
          className="section projects"
          data-station
          data-focus="-1"
          style={{ "--stops": projects.length } as React.CSSProperties}
        >
          <div className="projects__sticky">
            <div className="projects__intro">
              <Eyebrow n="02">Projects</Eyebrow>
              <h2 className="title" data-split>
                <Split>A small universe of things I&rsquo;ve</Split>
                <span className="w">
                  <span>
                    <em>built.</em>
                  </span>
                </span>
              </h2>
              <p className="lede" data-reveal>
                Scroll to travel from world to world, or use the controls below to step, see them all at once, or skip
                ahead.
              </p>
            </div>
            <div className="projects__all">
              <p className="eyebrow">
                <span className="eyebrow__n">{String(projects.length).padStart(2, "0")}</span>
                projects, one map
              </p>
              <h2 className="title">
                The whole <em>picture.</em>
              </h2>
              <p className="lede">Pick any world to fly back to it.</p>
            </div>
            <ProjectsHud count={projects.length} />
          </div>
          {/* shown instead of the 3D journey when WebGL isn't available */}
          <ul className="projects__list">
            {projects.map((p) => (
              <li key={p.name} className="card">
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <a href={p.github}>GitHub</a>
              </li>
            ))}
          </ul>
        </section>

        {/* ── experience ───────────────────────────────────────────────── */}
        <section id="experience" data-label="Experience" className="section" data-station>
          <div className="col col--left" data-exit>
            <Eyebrow n="03">Experience</Eyebrow>
            <h2 className="title" data-split>
              <Split>I&rsquo;m an ML Engineer at</Split>
              <span className="w">
                <span>
                  <em>Bayut</em>
                </span>
              </span>{" "}
              <span className="w">
                <span>&amp;</span>
              </span>{" "}
              <span className="w">
                <span>
                  <em>dubizzle.</em>
                </span>
              </span>
            </h2>
            <p className="lede" data-reveal>
              Here&rsquo;s the path that got me here. Open a stop to read the story and see the skills that came with it.
            </p>
            <Pathway />
            <div className="edu">
              <p className="edu__label" data-reveal>
                Education
              </p>
              <div className="degree card card--quiet" data-reveal>
                <p className="degree__name">{education.degree}</p>
                <p className="degree__spec">({education.specialism})</p>
                <p className="degree__meta">
                  {education.university}, {education.campus} <span aria-hidden="true">·</span> {education.period}
                </p>
                <p className="degree__blurb">{education.blurb}</p>
              </div>
              <ul className="honours" data-stagger>
                {education.achievements.map((a, i) => (
                  <li key={i}>
                    <p className="honours__title">
                      <strong>{a.title}</strong> <span>{a.meta}</span>
                    </p>
                    <p className="honours__desc">{a.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── research ─────────────────────────────────────────────────── */}
        <section id="research" data-label="Research" className="section section--paper" data-station>
          <div className="journal" data-exit>
            <header className="journal__head">
              <p className="journal__running" data-reveal>
                <span>04 &middot; Vol. I</span>
                <span>The Collected Papers of {site.name}</span>
                <span>pp. 1–{publications.length}</span>
              </p>
              <h2 className="journal__title" data-split>
                <Split>Research</Split>
              </h2>
              <p className="journal__abstract" data-reveal>
                <strong>Abstract.</strong> Peer-reviewed papers on knowledge-graph retrieval for fact-checking, followed by
                the talks and workshops that grew out of them.
              </p>
            </header>
            <ol className="refs">
              {publications.map((p, i) => (
                <li key={p.doi} className="ref" data-reveal>
                  <p className="ref__year">
                    <span>{p.year}</span>
                  </p>
                  <a className="thumb" href={`https://doi.org/${p.doi}`} aria-label={`Open “${p.title}”`}>
                    <span className="thumb__page">
                      <span className="thumb__title">{p.title}</span>
                      <span className="thumb__authors">{p.authors.join(", ")}</span>
                      <span className="thumb__abstract" />
                      <span className="thumb__cols">
                        <span />
                        <span className={i % 2 ? "has-fig" : undefined} />
                      </span>
                    </span>
                  </a>
                  <div className="ref__body">
                    <p className="ref__n">[{i + 1}]</p>
                    <h3 className="ref__title">{p.title}</h3>
                    <p className="ref__authors">
                      {p.authors.map((a, j) => (
                        <span key={a}>
                          {a === site.name ? <b>{a}</b> : a}
                          {j < p.authors.length - 1 ? ", " : ""}
                        </span>
                      ))}
                    </p>
                    <p className="ref__venue">
                      <i>{p.venue}</i>, {p.date}.
                    </p>
                    <p className="ref__summary">{p.summary}</p>
                    <p className="ref__doi">
                      <span>DOI</span>
                      <a href={`https://doi.org/${p.doi}`}>{p.doi}</a>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="journal__talks">
              <h3 className="journal__sub" data-reveal>
                Talks &amp; workshops
              </h3>
              <ol className="posts" data-stagger>
                {speaking.map((w) => (
                  <li key={w.title}>
                    <a className="post" href={w.href}>
                      <p className="post__meta">
                        {w.date} <span aria-hidden="true">&middot;</span> {w.kind}
                      </p>
                      <h4 className="post__title">{w.title}</h4>
                      <p className="post__excerpt">{w.excerpt}</p>
                      <Arrow />
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ── toolbox ──────────────────────────────────────────────────── */}
        <section id="toolbox" data-label="Toolbox" className="section" data-station>
          <div className="col col--left col--wide" data-exit>
            <Eyebrow n="05">Toolbox</Eyebrow>
            <h2 className="title" data-split>
              <Split>The tools I</Split>
              <span className="w">
                <span>
                  <em>reach</em>
                </span>
              </span>{" "}
              <span className="w">
                <span>
                  <em>for.</em>
                </span>
              </span>
            </h2>
            <ul className="kit" data-stagger>
              {toolbox.map((g) => (
                <li key={g.group} className="kit__group card card--quiet">
                  <h3>{g.group}</h3>
                  <p className="kit__note">{g.note}</p>
                  <ul className="chips">
                    {g.items.map((t) => (
                      <li key={t} className="chip">
                        {t}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── contact ──────────────────────────────────────────────────── */}
        <footer id="contact" data-label="Contact" className="section contact" data-station>
          <div className="col col--left">
            <Eyebrow n="06">Contact</Eyebrow>
            <h2 className="title title--xl" data-split>
              <Split>Let&rsquo;s build something</Split>
              <span className="w">
                <span>
                  <em>together.</em>
                </span>
              </span>
            </h2>
            <ul className="links" data-stagger>
              <li>
                <a href={site.links.linkedin}>
                  <span className="links__k">LinkedIn</span>
                  <span className="links__v">Connect with me</span>
                  <Arrow />
                </a>
              </li>
              <li>
                <a href={site.links.github}>
                  <span className="links__k">GitHub</span>
                  <span className="links__v">See the code</span>
                  <Arrow />
                </a>
              </li>
            </ul>
            <p className="colophon">
              © {new Date().getFullYear()} {site.name}. Drawn in pencil, by day and by night.
              <a href="#hello">Back to the top ↑</a>
            </p>
          </div>
        </footer>
      </main>

      {/* project cards, pinned to their planets by the Stage loop */}
      <div className="project-layer">
        {projects.map((p, i) => (
          <article key={p.name} className="pnode" data-project tabIndex={0}>
            <span className="pnode__ring" aria-hidden="true" />
            <div className="pnode__card">
              <p className="pnode__n">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="pnode__name">{p.name}</h3>
              <p className="pnode__tag">{p.tagline}</p>
              <div className="pnode__more">
                <div>
                  <p>{p.description}</p>
                  <ul className="chips">
                    {p.tags.map((t) => (
                      <li key={t} className="chip">
                        {t}
                      </li>
                    ))}
                  </ul>
                  <a className="btn btn--primary btn--sm" href={p.github}>
                    View on GitHub <Arrow />
                  </a>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
