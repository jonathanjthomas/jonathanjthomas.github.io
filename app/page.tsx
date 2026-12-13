import Motion from "@/components/Motion";
import Pathway from "@/components/Pathway";
import TopNav from "@/components/TopNav";
import Stage from "@/components/Stage";
import ThemeToggle from "@/components/ThemeToggle";
import ProjectsHud from "@/components/ProjectsHud";
import { contactLinks, education, projects, publications, site, speaking, toolbox, type Project } from "@/content";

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

function Eyebrow({ n, children }: { n?: string; children: React.ReactNode }) {
  return (
    <p className="eyebrow" data-reveal>
      {n && <span className="eyebrow__n">{n}</span>}
      {children}
    </p>
  );
}

function CaseCard({ p, featured }: { p: Project; featured?: boolean }) {
  return (
    <article className={`case card${featured ? " case--featured" : " card--quiet"}`}>
      <p className="case__context">{featured ? `Featured · ${p.context}` : p.context}</p>
      <h3 className="case__name">{p.name}</h3>
      {featured && <p className="case__tagline">{p.tagline}</p>}
      <dl className="case__story">
        {p.problem ? (
          <div>
            <dt>Problem</dt>
            <dd>{p.problem}</dd>
          </div>
        ) : null}
        <div>
          <dt>Approach</dt>
          <dd>{p.approach}</dd>
        </div>
        <div className="case__result">
          <dt>Result</dt>
          <dd>{p.result}</dd>
        </div>
      </dl>
      <ul className="chips" aria-label="Tools">
        {p.tags.map((t) => (
          <li key={t} className="chip">
            {t}
          </li>
        ))}
      </ul>
    </article>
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
              {site.name} <span aria-hidden="true">·</span> {site.location}
            </p>
            <h1 className="hero__title">
              {site.headline[0].split(" ").map((w, i) => (
                <span key={i}>
                  <span className="w">
                    <span style={{ "--d": `${0.2 + i * 0.05}s` } as React.CSSProperties}>{w}</span>
                  </span>{" "}
                </span>
              ))}
              {site.headline[1].split(" ").map((w, i, all) => (
                <span key={`e${i}`}>
                  <span className="w">
                    <span style={{ "--d": `${0.5 + i * 0.05}s` } as React.CSSProperties}>
                      <em>{w}</em>
                    </span>
                  </span>
                  {i < all.length - 1 ? " " : null}
                </span>
              ))}
            </h1>
            <p className="lede hero__in" style={{ "--d": "0.7s" } as React.CSSProperties}>
              {site.intro}
            </p>
            <div className="hero__cta hero__in" style={{ "--d": "0.85s" } as React.CSSProperties}>
              <a className="btn btn--primary" href="#work">
                See selected work
              </a>
              {site.links.email ? (
                <a className="btn" href={`mailto:${site.links.email}`}>
                  Email me
                </a>
              ) : (
                <a className="btn" href="#contact">
                  Get in touch
                </a>
              )}
            </div>
            <ul className="proof hero__in" style={{ "--d": "1s" } as React.CSSProperties}>
              {site.proof.map((p) => (
                <li key={p.k}>
                  <strong>{p.k}</strong>
                  <span>{p.v}</span>
                </li>
              ))}
            </ul>
          </div>
          <a className="scroll-cue hero__in" href="#work" style={{ "--d": "1.2s" } as React.CSSProperties}>
            <span>scroll</span>
            <svg viewBox="0 0 16 40" aria-hidden="true">
              <path d="M8 2v34M2 30l6 7 6-7" />
            </svg>
          </a>
        </section>

        {/* ── work ─────────────────────────────────────────────────────── */}
        <section id="work" data-label="Work" className="section work" data-station>
          <div className="work__inner">
            <header className="work__head">
              <div>
                <Eyebrow n="02">Selected work</Eyebrow>
                <h2 className="title" data-split>
                  <Split>Things I&rsquo;ve</Split>
                  <span className="w">
                    <span>
                      <em>built,</em>
                    </span>
                  </span>{" "}
                  <Split>and what they did.</Split>
                </h2>
              </div>
              <a className="btn" href="#projects">
                Explore them as a universe
                <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-20 12 12)" />
                </svg>
              </a>
            </header>
            <div data-reveal>
              {projects
                .filter((p) => p.rank === "featured")
                .map((p) => (
                  <CaseCard key={p.name} p={p} featured />
                ))}
            </div>
            <div className="cases" data-stagger>
              {projects
                .filter((p) => p.rank === "selected")
                .map((p) => (
                  <CaseCard key={p.name} p={p} />
                ))}
            </div>
            <div className="also" data-reveal>
              <p className="also__k">Also built</p>
              <ul>
                {projects
                  .filter((p) => p.rank === "more")
                  .map((p) => (
                    <li key={p.name}>
                      <a href={p.github}>{p.name}</a> — {p.tagline.charAt(0).toLowerCase() + p.tagline.slice(1)}.{" "}
                      {p.result}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── projects ────────────────────────────────────────────────── */}
        <section
          id="projects" data-label="Universe"
          className="section projects"
          data-station
          data-focus="-1"
          style={{ "--stops": projects.length } as React.CSSProperties}
        >
          <div className="projects__sticky">
            <div className="projects__intro">
              <Eyebrow>The same projects, as worlds</Eyebrow>
              <h2 className="title" data-split>
                <Split>A small universe of things I&rsquo;ve</Split>
                <span className="w">
                  <span>
                    <em>built.</em>
                  </span>
                </span>
              </h2>
              <p className="lede" data-reveal>
                Scroll to fly from world to world, or use the controls below to step, see them all at once, or skip
                ahead to Experience.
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
              {contactLinks.map((l) => (
                <li key={l.k}>
                  <a href={l.href}>
                    <span className="links__k">{l.k}</span>
                    <span className="links__v">{l.v}</span>
                    <Arrow />
                  </a>
                </li>
              ))}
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
