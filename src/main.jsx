import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

const storeTasks = [
  {
    title: "Match records across tools",
    copy: "Compare invoices, payments or orders across systems and flag differences for review.",
  },
  {
    title: "Keep information up to date",
    copy: "Move updates between spreadsheets and business software so people can enter information once.",
  },
  {
    title: "Send reports automatically",
    copy: "Send recurring summaries and alerts to the tools your team already checks.",
  },
];

const lanes = [
  {
    kicker: "Real estate agencies",
    title: "Inquiry to site visit",
    copy: "Collect inquiries, send brochures, remind agents to follow up and track booked visits.",
  },
  {
    kicker: "Compliance & accounting",
    title: "Get documents ready for review",
    copy: "Read scans, check for missing information and send reports to the right person for approval.",
  },
];

const modules = [
  {
    title: "Read and organise files",
    copy: "Pull information from spreadsheets, PDFs and scans. Check it for errors and remove duplicates.",
  },
  {
    title: "Flag items for review",
    copy: "Sort images and documents, and send uncertain results to your team to review.",
  },
  {
    title: "Connect the tools you use",
    copy: "Move updates between spreadsheets, inboxes and business software automatically.",
  },
];

const sprint = [
  ["Day 1", "Choose one task, review sample data and agree on what the tool needs to do."],
  ["Days 2 to 4", "Connect your tools and build the first version."],
  ["Days 5 to 8", "Test tricky examples and add alerts for anything your team needs to review."],
  ["Days 9 to 10", "Launch, check that it works with live data and show your team how to use it."],
];

const proof = [
  {
    title: "180+ business software rollouts",
    copy: "Set up operations and customer management software across multiple teams.",
  },
  {
    title: "Work with international teams",
    copy: "Built tools and helped deliver services for US-based managed IT providers.",
  },
  {
    title: "19 documented software projects",
    copy: "Documented design decisions for software that processes images and helps staff use business systems.",
  },
  {
    title: "Healthcare and hardware pilots",
    copy: "Worked on clinical and imaging pilots, built wearable prototypes and interviewed more than 20 people about their work.",
  },
];

const AUDIT_MAILTO = "mailto:ceo@lambtech.in?subject=15-minute%20intro%20call";

const models = [
  {
    title: "15-minute intro call",
    meta: "Free",
    copy: "Tell us which task takes too much time. We’ll discuss whether existing software or a custom build makes sense.",
    href: AUDIT_MAILTO,
    label: "Book a 15-minute call",
  },
  {
    title: "10-day build",
    meta: "One workflow",
    copy: "We agree on what one task should do, then build the tool and get it running.",
    href: "#sprints",
    label: "See the schedule",
  },
  {
    title: "Ongoing support",
    meta: "After launch",
    copy: "We can monitor the software, improve it and build new tools as your team grows.",
    href: "#audit",
    label: "Ask about support",
  },
];

function Icon({ name, size = 18 }) {
  const paths = {
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    check: <path d="m5 12 4 4L19 6" />,
  };
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function track(label) {
  window.plausible?.("CTA Click", { props: { label } });
}

function Wordmark() {
  return (
    <span className="brand-wordmark">
      Lamb<span className="brand-name-tech">Tech</span>
    </span>
  );
}

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`site-header home-header${scrolled ? " is-scrolled" : ""}`}>
      <nav className="wrap nav home-nav" aria-label="Main navigation">
        <a className="brand home-brand" href="/" aria-label="LambTech home" onClick={closeMenu}>
          <img src="assets/lambtech-mark.png" width="36" height="36" alt="" />
          <Wordmark />
        </a>
        <button className="menu-toggle home-menu-toggle" type="button" aria-controls="primary-nav" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "Close" : "Menu"}
        </button>
        <div className={`nav-links home-nav-links${menuOpen ? " is-open" : ""}`} id="primary-nav">
          <a href="#systems" onClick={closeMenu}>What we build</a>
          <a href="#sprints" onClick={closeMenu}>10-day build</a>
          <a href="#proof" onClick={closeMenu}>Our experience</a>
          <a href="#audit" onClick={closeMenu}>Contact</a>
          <a className="nav-architecture" href="#architecture" onClick={() => { track("Navigation see architecture"); closeMenu(); }}>How it works</a>
        </div>
        <div className="nav-actions">
          <a className="button button-ghost nav-ghost" href="#architecture" onClick={() => track("Navigation see architecture")}>
            How it works
          </a>
          <a className="button button-nav" href={AUDIT_MAILTO} onClick={() => { track("Navigation book audit"); closeMenu(); }}>
            <span className="cta-full">Book a 15-minute call</span>
            <span className="cta-short">Book a call</span>
          </a>
        </div>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="home-hero" aria-labelledby="hero-title">
      <img className="hero-image" src="assets/workflow-warehouse.jpg" alt="" fetchPriority="high" />
      <div className="wrap home-hero-layout">
        <div className="home-hero-copy">
          <p className="home-eyebrow">Custom automation, AI and internal software</p>
          <h1 id="hero-title">Bespoke systems, <span>zero bloat.</span></h1>
          <p className="home-hero-lead">We build around the way your team already works. Connect your tools, put repetitive tasks on autopilot and give people more time for work that needs their judgment.</p>
          <div className="hero-actions">
            <a className="button button-primary hero-cta" href={AUDIT_MAILTO} onClick={() => track("Hero book audit")}>
              Book a 15-minute call <Icon name="arrow" />
            </a>
            <a className="button button-ghost" href="#sprints" onClick={() => track("Hero scope sprint")}>
              See the 10-day plan
            </a>
          </div>
        </div>
      </div>
      <a className="hero-scroll" href="#systems"><span>Scroll to explore</span><i aria-hidden="true" /></a>
    </section>
  );
}

function Systems() {
  return (
    <section className="home-section fears-section" id="systems" aria-labelledby="systems-title">
      <div className="wrap">
        <div className="home-section-heading">
          <div>
            <p className="eyebrow-label">What we automate</p>
            <h2 id="systems-title">Give repetitive work a better system.</h2>
          </div>
          <p className="section-aside">If someone has to copy it, check it or send it every week, we can help automate it.</p>
        </div>
        <div className="fears-grid wedge-grid">
          {storeTasks.map((item) => (
            <article className="fear-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>

        <a className="button workflow-demo-link" href="workflow-demos.html" onClick={() => track("Open workflow demos")}>
          Try the interactive demos <Icon name="arrow" />
        </a>

        <figure className="story-panel">
          <img src="assets/workflow-documents.jpg" alt="A person reviewing a printed document with a pen in hand." loading="lazy" decoding="async" />
          <figcaption>
            <strong>Your team can check the work before it’s sent or saved.</strong>
          </figcaption>
        </figure>

        <div className="lane-block" id="lanes">
          <div className="home-section-heading">
            <div>
              <p className="eyebrow-label">Examples by industry</p>
              <h2>Built around the work each team does.</h2>
            </div>
          </div>
          <div className="lane-grid">
            {lanes.map((lane) => (
              <article className="fear-card" key={lane.title}>
                <p className="lane-kicker">{lane.kicker}</p>
                <h3>{lane.title}</h3>
                <p>{lane.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Architecture() {
  return (
    <section className="solution-section" id="architecture" aria-labelledby="architecture-title">
      <img className="architecture-image" src="assets/workflow-team.jpg" alt="" loading="lazy" decoding="async" />
      <div className="wrap solution-layout">
        <div className="solution-intro">
          <p className="eyebrow-label">How it works</p>
          <h2 id="architecture-title">Custom tools that fit the way you work.</h2>
          <p>We reuse parts we’ve already tested and tailor the rest to your team’s needs.</p>
        </div>
        <ol className="solution-steps">
          {modules.map((module, index) => (
            <li key={module.title}>
              <span className="solution-step-number">0{index + 1}</span>
              <div>
                <h3>{module.title}</h3>
                <p>{module.copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Sprints() {
  return (
    <section className="home-section sprint-section" id="sprints" aria-labelledby="sprints-title">
      <div className="wrap">
        <div className="home-section-heading">
          <div>
            <p className="eyebrow-label">From kickoff to launch</p>
            <h2 id="sprints-title">How a 10-day build works.</h2>
          </div>
          <p className="section-aside">On day one we agree on what the tool needs to do. On day ten we get it running with your team.</p>
        </div>
        <div className="sprint-table-wrap">
          <table className="sprint-table">
            <caption className="visually-hidden">10-day build schedule</caption>
            <thead>
              <tr><th scope="col">When</th><th scope="col">What happens</th></tr>
            </thead>
            <tbody>
              {sprint.map(([window, deliverable]) => (
                <tr key={window}>
                  <th scope="row">{window}</th>
                  <td>{deliverable}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="engage-grid" id="engage">
          {models.map((model) => (
            <article className="engage-card" key={model.title}>
              <p className="lane-kicker">{model.meta}</p>
              <h3>{model.title}</h3>
              <p>{model.copy}</p>
              <a href={model.href} onClick={() => track(model.label)}>{model.label} <Icon name="arrow" size={15} /></a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Proof() {
  return (
    <section className="home-section proof-section" id="proof" aria-labelledby="proof-title">
      <div className="wrap">
        <div className="home-section-heading">
          <div>
            <p className="eyebrow-label">Past work</p>
            <h2 id="proof-title">What we’ve worked on.</h2>
          </div>
        </div>
        <div className="proof-grid">
          {proof.map((item) => (
            <article className="fear-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>
        <a className="button workflow-demo-link" href="portfolio.html" onClick={() => track("Open portfolio")}>
          Explore our portfolio <Icon name="arrow" />
        </a>
      </div>
    </section>
  );
}

function Audit() {
  return (
    <section className="home-section contact-section" id="audit" aria-labelledby="audit-title">
      <div className="wrap contact-layout">
        <div className="contact-intro">
          <p className="eyebrow-label">Free 15-minute call</p>
          <h2 id="audit-title">What’s taking up too much time?</h2>
          <p>Bring one task your team does by hand. We’ll talk through whether an existing tool or a custom build would help.</p>
        </div>
        <div className="contact-mail-card">
          <h3>Tell us about the task.</h3>
          <p>Email us a short description of the task and the tools you use today.</p>
          <a className="button button-primary contact-mail-button" href={AUDIT_MAILTO} onClick={() => track("Audit email contact")}>
            Write to LambTech <Icon name="arrow" />
          </a>
          <a className="contact-mail-address" href="mailto:ceo@lambtech.in">ceo@lambtech.in</a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="home-footer">
      <div className="wrap home-footer-inner">
        <span className="footer-wordmark">Lamb<span className="brand-name-tech">Tech</span></span>
        <nav aria-label="Footer">
          <a href="#systems">What we build</a>
          <a href="#sprints">10-day build</a>
          <a href="#proof">Our experience</a>
          <a href="#audit">Contact</a>
          <a href="portfolio.html">Portfolio</a>
          <a href="workflow-demos.html">Demos</a>
          <a href="privacy.html">Privacy</a>
          <a href="mailto:ceo@lambtech.in">ceo@lambtech.in</a>
        </nav>
        <small>© 2026 LambTech</small>
      </div>
    </footer>
  );
}

function App() {
  useEffect(() => {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
      document.documentElement.style.setProperty("--scroll-progress", String(progress));
    };
    const section = document.getElementById(window.location.hash.slice(1));
    section?.scrollIntoView({ behavior: "instant" });
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Systems />
        <Architecture />
        <Sprints />
        <Proof />
        <Audit />
      </main>
      <Footer />
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
