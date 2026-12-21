import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

const workflowExamples = [
  {
    number: "01",
    label: "Example workflow",
    title: "Orders into a daily report",
    copy: "Bring order and payment exports together, then surface the numbers and exceptions your team needs to review.",
    icon: "layers",
  },
  {
    number: "02",
    label: "Example workflow",
    title: "Lead follow-up that keeps moving",
    copy: "Route new inquiries, prepare a useful reply, and remind the right person when a lead needs attention.",
    icon: "search",
  },
  {
    number: "03",
    label: "Example workflow",
    title: "Documents ready for review",
    copy: "Pull key details from incoming documents and prepare a draft for someone on your team to verify.",
    icon: "files",
  },
  {
    number: "04",
    label: "Example workflow",
    title: "Support requests sorted",
    copy: "Group common requests, gather the relevant context, and prepare a response for a team member to approve.",
    icon: "shield",
  },
];

const questions = [
  {
    question: "What do you automate?",
    answer: "One repetitive, well-defined task at a time, using your existing tools and a clear human review step where it matters.",
  },
  {
    question: "How long does a first automation take?",
    answer: "A focused first workflow is scoped for delivery in about 10 working days, once we agree on the inputs, outputs, and access needed.",
  },
  {
    question: "How do we know whether it helped?",
    answer: "We agree on a simple baseline with you, then compare the time the task takes before and after the automation.",
  },
];

function Icon({ name, size = 22 }) {
  const paths = {
    shield: <><path d="M12 3 19 6v5c0 4.7-2.9 8.2-7 10-4.1-1.8-7-5.3-7-10V6l7-3Z" /><path d="m9 12 2 2 4-4" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m16 16 4 4M8 11h5M10.5 8.5v5" /></>,
    files: <><path d="M4 7.5h6l1.5 2H20v9H4z" /><path d="M7 5h6l1.2 1.5M8 13h8M8 16h5" /></>,
    layers: <><path d="m12 4 8 4-8 4-8-4 8-4Z" /><path d="m4 12 8 4 8-4M4 16l8 4 8-4" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    lock: <><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" /></>,
    file: <><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v6h5M9 14h6M9 17h6" /></>,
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
          <img src="assets/brand-mark.png" width="36" height="36" alt="" />
          <span className="brand-wordmark"><span>Lamb</span><span className="brand-name-tech">Tech</span><span className="brand-period">.</span></span>
        </a>
        <button className="menu-toggle home-menu-toggle" type="button" aria-controls="primary-nav" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "Close" : "Menu"}
        </button>
        <div className={`nav-links home-nav-links${menuOpen ? " is-open" : ""}`} id="primary-nav">
          <a href="#fears" onClick={closeMenu}>Examples</a>
          <a href="#solution" onClick={closeMenu}>How it works</a>
          <a href="#faq" onClick={closeMenu}>FAQ</a>
          <a href="#founder" onClick={closeMenu}>About</a>
        </div>
        <a className="button button-nav" href="#contact-form" onClick={() => { track("Navigation request a 15-minute chat"); closeMenu(); }}>
          Free 15-min workflow call <Icon name="arrow" size={17} />
        </a>
      </nav>
    </header>
  );
}

function AuditPreview() {
  return (
    <aside className="audit-card tech-card" aria-label="Illustrative sales reporting automation">
      <div className="audit-card-top">
        <div className="flow-brand">
          <img src="assets/brand-mark.png" width="22" height="22" alt="" />
          <span><small>LAMBTECH / FLOW 01</small><strong>Sales operations</strong></span>
        </div>
        <span className="local-pill"><span className="status-dot" />Sample flow</span>
      </div>
      <div className="flow-card-body">
        <div className="flow-card-heading">
          <p>ORDER-TO-REPORT</p>
          <h2 id="audit-title">Daily sales, ready for review.</h2>
        </div>
        <div className="flow-map">
          <div className="flow-inputs">
            <div className="flow-node">
              <span className="flow-node-icon"><Icon name="file" size={17} /></span>
              <span><strong>Orders export</strong><small>Sample source</small></span>
            </div>
            <div className="flow-node">
              <span className="flow-node-icon flow-node-icon-alt"><Icon name="layers" size={17} /></span>
              <span><strong>Payment report</strong><small>Sample source</small></span>
            </div>
          </div>
          <div className="flow-connector" aria-hidden="true"><span /><small>CHECK &amp; ORGANISE</small></div>
          <div className="flow-output">
            <div className="flow-output-top"><span>OUTPUT</span><Icon name="check" size={17} /></div>
            <strong>Daily sales summary</strong>
            <p>Exceptions highlighted for human review.</p>
            <span className="flow-review-chip"><Icon name="shield" size={13} /> Human review</span>
          </div>
        </div>
        <div className="flow-card-foot">
          <span><span className="status-dot" />Fictional example</span>
          <span>Illustration only</span>
        </div>
      </div>
    </aside>
  );
}

function Hero() {
  const movePointerGlow = (event) => {
    if (event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--cursor-x", `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty("--cursor-y", `${event.clientY - bounds.top}px`);
    event.currentTarget.classList.add("has-pointer");
  };

  const resetPointerGlow = (event) => {
    event.currentTarget.classList.remove("has-pointer");
  };

  return (
    <section className="home-hero" aria-labelledby="hero-title" onPointerMove={movePointerGlow} onPointerLeave={resetPointerGlow}>
      <div className="hero-grid-pattern" aria-hidden="true" />
      <div className="wrap home-hero-layout">
        <div className="home-hero-copy">
          <p className="home-eyebrow"><span className="eyebrow-mark"><Icon name="layers" size={14} /></span> LambTech · Custom automation studio</p>
          <h1 id="hero-title">Less busywork.<br /><span>More room to grow.</span></h1>
          <p className="home-hero-lead">We build focused AI and automations around the tools your team already uses. Start with one repetitive task, then measure the time it gives back.</p>
          <a className="button button-primary hero-cta" href="#contact-form" onClick={() => track("Hero tell us where it hurts")}>
            Find your first workflow <span className="button-subtitle">(free 15-min call)</span><Icon name="arrow" size={18} />
          </a>
          <div className="hero-assurance">
            <span className="assurance-icon"><Icon name="check" size={15} /></span>
            <p>A small, clearly scoped first build — about 10 working days.</p>
          </div>
          <div className="hero-credibility">
            <span><Icon name="check" size={15} /> Built around your process</span>
            <span className="credibility-separator" />
            <span>Human review where it matters</span>
          </div>
        </div>
        <AuditPreview />
      </div>
      <div className="hero-bottom-line" aria-hidden="true"><span>ONE WORKFLOW</span><span>~10 WORKING DAYS</span><span>MEASURE WHAT CHANGES</span></div>
    </section>
  );
}

function Fears() {
  return (
    <section className="home-section fears-section" id="fears" aria-labelledby="fears-title">
      <div className="wrap">
        <div className="home-section-heading">
          <div>
            <p className="eyebrow-label"><span className="section-index">01</span> Possibilities, not promises</p>
            <h2 id="fears-title">A good first automation starts small.</h2>
          </div>
          <p className="section-aside">These are examples to spark a conversation. Your first build is scoped to one real task.</p>
        </div>
        <div className="fears-grid">
          {workflowExamples.map((fear) => (
            <article className="fear-card" key={fear.number}>
              <div className="fear-card-top">
                <span className="fear-number">{fear.number}</span>
                <span className="fear-icon"><Icon name={fear.icon} size={22} /></span>
                <span className="fear-label">{fear.label}</span>
              </div>
              <h3>{fear.title}</h3>
              <p>{fear.copy}</p>
              <span className="fear-rule" aria-hidden="true" />
            </article>
          ))}
        </div>
        <p className="fears-footnote"><span className="status-dot" /> No platform switch required. Start with the workflow that matters to your team.</p>
      </div>
    </section>
  );
}

function FitStrip() {
  return (
    <section className="fit-strip" aria-labelledby="fit-title">
      <div className="wrap fit-layout">
        <div className="fit-heading">
          <p className="eyebrow-label"><span className="section-index">02</span> Small scope. Clear outcome.</p>
          <h2 id="fit-title">One task, automated in about 10 working days.</h2>
        </div>
        <div className="fit-copy">
          <p>We agree on one repetitive task, build a focused automation around your current tools, and compare the time it takes before and after. Any AI output stays reviewable by your team.</p>
          <div className="local-flow" aria-label="How the first automation works: choose a task, build the flow, measure time saved">
            <span><Icon name="layers" size={17} /> Choose a task</span>
            <i aria-hidden="true" />
            <span><Icon name="files" size={17} /> Build the flow</span>
            <i aria-hidden="true" />
            <span><Icon name="search" size={17} /> Measure time saved</span>
          </div>
          <a className="button button-primary" href="#contact-form" onClick={() => track("Workflow fit discussion")}>Talk through a task <Icon name="arrow" size={17} /></a>
        </div>
      </div>
      <div className="fit-orbit fit-orbit-one" aria-hidden="true" />
      <div className="fit-orbit fit-orbit-two" aria-hidden="true" />
    </section>
  );
}

function PrivacyFaq() {
  return (
    <section className="home-section privacy-section" id="privacy" aria-labelledby="privacy-title">
      <div className="wrap">
        <div className="privacy-panel">
          <div className="privacy-intro">
            <p className="eyebrow-label"><span className="section-index">03</span> A straightforward first project</p>
            <div className="privacy-shield"><Icon name="shield" size={30} /></div>
            <h2 id="privacy-title">Automation should fit your business, not the other way around.</h2>
            <p>We begin with a small, defined workflow and work with the tools your team already uses. You stay in control of the process and its outputs.</p>
            <div className="privacy-note"><Icon name="check" size={17} /><span>No system overhaul or long discovery project.</span></div>
          </div>
          <div className="faq-content" id="faq">
            <h3>Questions business owners ask first</h3>
            <dl className="direct-answers">
              {questions.map(({ question, answer }, index) => (
                <div className="answer-item" key={question}>
                  <dt><span className="answer-number">0{index + 1}</span>{question}</dt>
                  <dd>{answer}</dd>
                </div>
              ))}
            </dl>
            <p className="compliance-caveat">Every workflow is scoped before work begins. We do not claim results until they have been measured.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Solution() {
  const steps = [
    {
      title: "Choose one repetitive task",
      copy: "Map the steps, inputs, exceptions, and handoffs with the people who do the work.",
    },
    {
      title: "Build a focused automation",
      copy: "Connect the tools you already use and keep human approval for decisions that need it.",
    },
    {
      title: "Measure what changed",
      copy: "Compare task time before and after delivery, then discuss ongoing maintenance for the flow.",
    },
  ];

  return (
    <section className="solution-section" id="solution" aria-labelledby="solution-title">
      <div className="wrap solution-layout">
        <div className="solution-intro">
          <p className="eyebrow-label"><span className="section-index">04</span> From task to working flow</p>
          <h2 id="solution-title">A useful first automation, without a big-bang rollout.</h2>
          <p>Start with one process the team repeats. Build only what the task needs, then keep the workflow understandable and maintainable.</p>
          <div className="solution-proof"><Icon name="check" size={18} /><span>One small scope. Your existing tools. Clear human checks.</span></div>
        </div>
        <ol className="solution-steps">
          {steps.map(({ title, copy }, index) => (
            <li key={title}>
              <span className="solution-step-number">0{index + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Founder() {
  return (
    <section className="founder-section" id="founder" aria-labelledby="founder-title">
      <div className="wrap founder-layout">
        <div className="founder-photo-wrap">
          <img src="assets/jonathan-jaladi.png" width="800" height="800" loading="lazy" alt="Jonathan Jaladi, founder of LambTech" />
          <span className="founder-photo-label">Founder, LambTech</span>
        </div>
        <div className="founder-note">
          <p className="eyebrow-label"><span className="section-index">05</span> A note from the founder</p>
          <h2 id="founder-title">Building around the work people actually do.</h2>
          <blockquote>
            <p>I’m Jonathan Jaladi, an Industrial Engineering student at MIT Manipal. I’m focused on finding repetitive business tasks where a small, carefully scoped automation can save people time without adding unnecessary complexity.</p>
          </blockquote>
          <p className="founder-signoff"><strong>Jonathan Jaladi</strong><span>Founder, LambTech</span></p>
        </div>
        <span className="founder-watermark" aria-hidden="true">L</span>
      </div>
    </section>
  );
}

function FeedbackForm() {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  async function submitFeedback(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmitting(true);
    setMessage("");
    setMessageType("");

    try {
      const fields = Object.fromEntries(new FormData(form));
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(fields),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "We couldn’t send your request.");
      setMessageType("success");
      setMessage(result.message);
      form.reset();
    } catch (error) {
      setMessageType("error");
      setMessage(`${error instanceof Error ? error.message : "We couldn’t send your request."} You can also email ceo@lambtech.in.`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="feedback-form" action="/api/early-access" method="post" onSubmit={submitFeedback}>
      <div className="form-fields">
        <div className="form-field">
          <label htmlFor="feedback-name">Name</label>
          <input id="feedback-name" name="name" autoComplete="name" required maxLength="100" />
        </div>
        <div className="form-field">
          <label htmlFor="feedback-firm">Business name</label>
          <input id="feedback-firm" name="firm" autoComplete="organization" required maxLength="140" />
        </div>
        <div className="form-field">
          <label htmlFor="feedback-email">Work email</label>
          <input id="feedback-email" name="email" type="email" autoComplete="email" required maxLength="254" />
        </div>
        <div className="form-field">
          <label htmlFor="feedback-team-size">Team size</label>
          <select id="feedback-team-size" name="teamSize" defaultValue="" required>
            <option value="" disabled>Select team size</option>
            <option value="1">1</option>
            <option value="2–5">2-5</option>
            <option value="6–15">6-15</option>
            <option value="16–50">16-50</option>
            <option value="51+">51+</option>
          </select>
        </div>
        <div className="form-field form-field-wide">
          <label htmlFor="feedback-challenge">What repetitive task would you automate?</label>
          <textarea id="feedback-challenge" name="challenge" rows="4" maxLength="2000" placeholder="For example, preparing a daily sales report from order exports" />
        </div>
      </div>
      <div className="form-honeypot" aria-hidden="true" tabIndex={-1} style={{ display: "none" }}>
        <label htmlFor="feedback-website">Website</label>
        <input id="feedback-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="consent-field">
        <input type="checkbox" name="consent" value="yes" required />
        <span>I agree LambTech may contact me about this enquiry. See the <a href="privacy.html">Privacy policy</a>.</span>
      </label>
      <button className="button button-primary submit-button" type="submit" disabled={submitting} onClick={() => track("Feedback form submit")}>
        {submitting ? "Sending your note..." : "Send feedback & request call"}
        {!submitting && <Icon name="arrow" size={17} />}
      </button>
      <p className={`form-status${messageType ? ` ${messageType}` : ""}`} role="status" aria-live="polite">{message}</p>
    </form>
  );
}

function Contact() {
  return (
    <section className="home-section contact-section" id="contact-form" aria-labelledby="contact-title">
      <div className="wrap contact-layout">
        <div className="contact-intro">
          <p className="eyebrow-label"><span className="section-index">06</span> A short, useful conversation</p>
          <h2 id="contact-title">What task is eating into your team’s day?</h2>
          <p>Tell us what repeats, how your team handles it today, and what a better process would look like.</p>
          <div className="contact-assurance"><Icon name="check" size={17} /><span>No pressure. Just a free 15-minute conversation about one repetitive task.</span></div>
          <p className="contact-email">Prefer email? <a href="mailto:ceo@lambtech.in">ceo@lambtech.in</a></p>
        </div>
        <FeedbackForm />
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="home-footer">
      <div className="wrap home-footer-inner">
        <span className="footer-wordmark"><span>Lamb</span><span className="brand-name-tech">Tech</span><span className="brand-period">.</span></span>
        <nav aria-label="Footer navigation">
          <a href="/">Home</a>
          <a href="privacy.html">Privacy</a>
          <a href="https://x.com/LambTechLabs" target="_blank" rel="noopener noreferrer">@LambTechLabs</a>
        </nav>
        <small>© 2026 LambTech</small>
      </div>
    </footer>
  );
}

function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Fears />
        <FitStrip />
        <PrivacyFaq />
        <Solution />
        <Founder />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
