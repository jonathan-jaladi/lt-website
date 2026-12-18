import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

const fears = [
  {
    number: "01",
    label: "Confidentiality",
    title: "Cloud and confidentiality exposure",
    copy: "Client PANs, Aadhaar copies, bank statements, and notices leaving the office on third-party servers or random AI tools.",
    icon: "shield",
  },
  {
    number: "02",
    label: "Time pressure",
    title: "Audit and notice panic",
    copy: "Articles and staff losing hours opening PDFs across laptops to find one clause, date, or annexure.",
    icon: "search",
  },
  {
    number: "03",
    label: "File integrity",
    title: "Duplicate and version traps",
    copy: "Final_v2, Signed_new, and local copies drifting out of sync until two people act on conflicting files.",
    icon: "files",
  },
  {
    number: "04",
    label: "Change fatigue",
    title: "Rip-and-replace fatigue",
    copy: "Another software pitch demanding data migration and retraining on top of Tally, Excel, and existing trackers.",
    icon: "layers",
  },
];

const archiveRows = [
  ["Notice_143_2_scan.pdf", "Unindexed scan", "Source page flagged"],
  ["FY23_Client_Docs_v2.pdf", "3 duplicate copies", "Local match grouped"],
  ["Bank_Stmt_Final.pdf", "Missing from shared folder", "Path verified locally"],
];

const questions = [
  {
    question: "Does client data leave our office?",
    answer: "No. Processing is designed to stay local on your office hardware.",
  },
  {
    question: "Do you replace Tally, Excel, or Turia/Jamku?",
    answer: "No. LambTech works with your existing tools. It addresses messy local files, not your accounting system or practice tracker.",
  },
  {
    question: "How do founding partner calls work?",
    answer: "A short 10-minute workflow and archive audit. Pricing is scoped to real archive size and setup needs.",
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
          <a href="#fears" onClick={closeMenu}>Fears</a>
          <a href="#privacy" onClick={closeMenu}>Privacy</a>
          <a href="#faq" onClick={closeMenu}>FAQ</a>
          <a href="#solution" onClick={closeMenu}>Solution</a>
          <a href="#founder" onClick={closeMenu}>Founder</a>
        </div>
        <a className="button button-nav" href="#contact-form" onClick={() => { track("Navigation request a 10-minute chat"); closeMenu(); }}>
          Request a 10-min chat <Icon name="arrow" size={17} />
        </a>
      </nav>
    </header>
  );
}

function AuditPreview() {
  return (
    <aside className="audit-card tech-card" aria-labelledby="audit-title">
      <div className="audit-card-top">
        <div className="audit-product-mark"><img src="assets/brand-mark.png" width="22" height="22" alt="" /><span>Archive check</span></div>
        <span className="local-pill"><span className="status-dot" />Local only</span>
      </div>
      <div className="audit-card-heading">
        <p className="eyebrow-label">A familiar audit moment</p>
        <h2 id="audit-title">Before vs. During an Audit</h2>
        <p>One file hunt can put the whole team on hold.</p>
      </div>
      <div className="audit-table-wrap">
        <table className="audit-table">
          <colgroup><col style={{ width: "42%" }} /><col style={{ width: "25%" }} /><col style={{ width: "33%" }} /></colgroup>
          <thead><tr><th scope="col">File</th><th scope="col">Before</th><th scope="col">During an audit</th></tr></thead>
          <tbody>
            {archiveRows.map(([file, before, after]) => (
              <tr key={file}>
                <th scope="row"><span className="audit-file-name"><Icon name="file" size={16} /><code>{file}</code></span></th>
                <td data-label="Before">{before}</td>
                <td data-label="During an audit"><span className="audit-result"><Icon name="check" size={14} />{after}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="audit-card-foot">
        <span><Icon name="lock" size={15} /> No external upload</span>
        <span>Illustrative examples</span>
      </div>
    </aside>
  );
}

function Hero() {
  return (
    <section className="home-hero" aria-labelledby="hero-title">
      <div className="hero-grid-pattern" aria-hidden="true" />
      <div className="wrap home-hero-layout">
        <div className="home-hero-copy">
          <p className="home-eyebrow"><span className="eyebrow-mark"><Icon name="lock" size={14} /></span> Built for Indian CA partners <span className="eyebrow-divider">/</span> Zero cloud upload</p>
          <h1 id="hero-title">One leaked client folder or missed notice can cost a CA firm its reputation.</h1>
          <p className="home-hero-lead">Most CA offices sit on years of scattered drives, duplicate PDFs, and unsearchable scans while trying to stay safe under ICAI confidentiality standards and DPDP rules.</p>
          <a className="button button-primary hero-cta" href="#contact-form" onClick={() => track("Hero tell us where it hurts")}>
            Tell us where it hurts <span className="button-subtitle">(10-min call)</span><Icon name="arrow" size={18} />
          </a>
          <div className="hero-assurance">
            <span className="assurance-icon"><Icon name="check" size={15} /></span>
            <p>A focused conversation about your archive, not a software migration pitch.</p>
          </div>
          <div className="hero-credibility">
            <span><Icon name="lock" size={15} /> Local processing</span>
            <span className="credibility-separator" />
            <span>Built around your existing office PCs</span>
          </div>
        </div>
        <AuditPreview />
      </div>
      <div className="hero-bottom-line" aria-hidden="true"><span>LOCAL FIRST</span><span>CLIENT FILES STAY IN YOUR OFFICE</span><span>LOCAL FIRST</span></div>
    </section>
  );
}

function Fears() {
  return (
    <section className="home-section fears-section" id="fears" aria-labelledby="fears-title">
      <div className="wrap">
        <div className="home-section-heading">
          <div>
            <p className="eyebrow-label"><span className="section-index">01</span> The risk is already in the archive</p>
            <h2 id="fears-title">What actually keeps CA partners up at night.</h2>
          </div>
          <p className="section-aside">Not another list of software features. The everyday risks inside a busy firm's files.</p>
        </div>
        <div className="fears-grid">
          {fears.map((fear) => (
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
        <p className="fears-footnote"><span className="status-dot" /> If one of these sounds familiar, start with the files. Nothing else needs to change.</p>
      </div>
    </section>
  );
}

function FitStrip() {
  return (
    <section className="fit-strip" aria-labelledby="fit-title">
      <div className="wrap fit-layout">
        <div className="fit-heading">
          <p className="eyebrow-label"><span className="section-index">02</span> Only if the pain is real</p>
          <h2 id="fit-title">Where LambTech fits</h2>
        </div>
        <div className="fit-copy">
          <p>A local-first cleanup and cited-lookup layer on your office PCs. It deduplicates files, OCRs scans locally, and points to the exact file and page with zero external upload. Keep Tally, Excel, and your current tracker.</p>
          <div className="local-flow" aria-label="How LambTech fits: existing office PCs, local archive cleanup, exact file and page citations">
            <span><Icon name="layers" size={17} /> Existing office PCs</span>
            <i aria-hidden="true" />
            <span><Icon name="files" size={17} /> Local archive cleanup</span>
            <i aria-hidden="true" />
            <span><Icon name="search" size={17} /> Exact file and page</span>
          </div>
          <a className="button button-light" href="#contact-form" onClick={() => track("Archive fit discussion")}>Talk through my archive <Icon name="arrow" size={17} /></a>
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
            <p className="eyebrow-label"><span className="section-index">03</span> Direct answers, no hand-waving</p>
            <div className="privacy-shield"><Icon name="shield" size={30} /></div>
            <h2 id="privacy-title">Client files should not need a cloud to become findable.</h2>
            <p>Processing is designed to stay on your office hardware. LambTech focuses on the files and folders underneath the tools your team already uses.</p>
            <div className="privacy-note"><Icon name="lock" size={17} /><span>No client files are needed for an introductory conversation.</span></div>
          </div>
          <div className="faq-content" id="faq">
            <h3>Questions partners ask first</h3>
            <dl className="direct-answers">
              {questions.map(({ question, answer }, index) => (
                <div className="answer-item" key={question}>
                  <dt><span className="answer-number">0{index + 1}</span>{question}</dt>
                  <dd>{answer}</dd>
                </div>
              ))}
            </dl>
            <p className="compliance-caveat">We do not claim a blanket compliance certification. Every setup is scoped around your firm's hardware, access controls, and retention policies.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Solution() {
  const steps = [
    {
      title: "Start with the folders you already use",
      copy: "Choose existing office drives and shared folders. Your team keeps its current tools and file locations.",
    },
    {
      title: "Clean and read files locally",
      copy: "Group duplicate documents and run OCR on scanned PDFs using your office hardware.",
    },
    {
      title: "Find the answer with its source",
      copy: "Search the archive and open the exact file and page behind a result, so your team can verify it.",
    },
  ];

  return (
    <section className="solution-section" id="solution" aria-labelledby="solution-title">
      <div className="wrap solution-layout">
        <div className="solution-intro">
          <p className="eyebrow-label"><span className="section-index">04</span> The local-first solution</p>
          <h2 id="solution-title">Make local client files easier to find and trust.</h2>
          <p>LambTech adds a cleanup and cited-lookup layer beneath your existing software. Files stay on office hardware, with no external cloud upload.</p>
          <div className="solution-proof"><Icon name="lock" size={18} /><span>Keep Tally, Excel, and your current practice tracker.</span></div>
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
          <h2 id="founder-title">Listening before building more.</h2>
          <blockquote>
            <p>I’m Jonathan Jaladi, an Industrial Engineering student at MIT Manipal. I’m speaking with CA partners across India to validate whether local drive chaos and cloud hesitation are worth solving before overbuilding.</p>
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
          <label htmlFor="feedback-firm">Firm name</label>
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
          <label htmlFor="feedback-challenge">Biggest headache or feedback</label>
          <textarea id="feedback-challenge" name="challenge" rows="4" maxLength="2000" placeholder="For example, finding the right notice across shared drives" />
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
          <h2 id="contact-title">Where does your archive make work harder?</h2>
          <p>Share the headache you would fix first. We’ll use your feedback to decide what is worth building.</p>
          <div className="contact-assurance"><Icon name="lock" size={17} /><span>No client files. No pressure. Just a 10-minute archive conversation.</span></div>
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
