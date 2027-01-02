import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { MotionButton, Ribbon, Signal, useMotion } from "./Lights";

const storeTasks = [
  {
    title: "AI & workflow automation",
    icon: <path d="M4 5h5v5H4zM15 14h5v5h-5zM9 7.5h6a3 3 0 0 1 3 3V12M15 16.5H9a3 3 0 0 1-3-3V12" />,
    copy: "Extract data from documents, reconcile records and route exceptions for human review.",
  },
  {
    title: "Internal tools & integrations",
    icon: <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-14-4 18" />,
    copy: "Connect APIs and databases, build dashboards or ship a scoped feature in your existing product.",
  },
  {
    title: "Sales operations systems",
    icon: <path d="M4 20V10m7 10V7m7 13V4" />,
    copy: "Connect lead intake, qualification, CRM updates and follow-up so your team can see where deals stall.",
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
  ["Kickoff", "Agree on one workflow or backlog item, the required access and acceptance criteria."],
  ["Week 1", "Build the first version and review it in a Friday demo."],
  ["Week 2", "Test against agreed examples, demo the result and hand over the code, tests and setup notes."],
];

const proof = [
  { title: "Property TDS automation", category: "LambTech workflow", href: "portfolio.html#property-tds", label: "See the filing workflow", copy: "LambTech built and demoed a workflow that extracts transaction data, checks it and prepares filing drafts for human approval." },
  { title: "FirmFlow", category: "LambTech product", href: "demo.html", label: "Try the workspace", copy: "LambTech built a compliance workspace informed by accounting-firm discovery, with recurring filings, client documents and AI lookup." },
  { title: "Retail ERP and sales operations", category: "Prior experience / Jonathan", href: "https://github.com/Jawknee-builds", label: "Explore Jonathan’s projects", copy: "Jonathan led product work on GoPerch's ERP serving 15+ retail locations, built outbound automation at People Pro and worked on US MSP partnerships at PurpleRain TechSafe." },
  { title: "CRM analytics and edge vision", category: "Prior experience / Barnak", href: "https://github.com/Xenomorph27/Client-Relationship-Management-System", label: "See Client Desk on GitHub", copy: "Barnak built Client Desk for a woodcraft business and developed image classification and edge inference pipelines at GoPerch." },
];

const team = [
  { name: "Jonathan Jaladi", role: "Founder / Product and delivery", copy: "Leads discovery, scoping and client delivery. Brings experience in startup operations, product management and B2B sales.", github: "https://github.com/Jawknee-builds" },
  { name: "Barnak Roy Nandy", role: "Engineering lead", copy: "Leads implementation, testing and technical handoff across Python, FastAPI, PostgreSQL, React and applied ML.", github: "https://github.com/Xenomorph27" },
];

const AUDIT_MAILTO = "mailto:ceo@lambtech.in?subject=LambTech%20pilot%20scoping&body=Workflow%20or%20backlog%20item%3A%0A%0ATools%20in%20use%3A%0A%0ASuccess%20criteria%3A%0A";


function Arrow({ down = false }) {
  return <svg className={down ? "lt-arrow down" : "lt-arrow"} aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10h14m-6-6 6 6-6 6" /></svg>;
}

function PilotLink({ label = "Discuss a pilot" }) {
  return <a className="lt-button" href={AUDIT_MAILTO} onClick={() => window.plausible?.("CTA Click", { props: { label } })}>{label} <Arrow /></a>;
}

function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="lt-header" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        event.currentTarget.querySelector("button").focus();
      }
    }}>
      <div className="lt-shell lt-header-inner">
        <a className="lt-brand" href="/" aria-label="LambTech home">
          <img src="assets/lambtech-mark.png" width="32" height="32" alt="" /> LambTech
        </a>
        <button type="button" className="lt-menu" aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        <nav id="primary-nav" className={open ? "is-open" : ""} aria-label="Main navigation" onClick={(event) => {
          if (event.target.closest("a")) setOpen(false);
        }}>
          <a href="#systems">Services</a>
          <a href="#proof">Selected work</a>
          <a href="#sprints">The pilot</a>
          <a href="#team">Team</a>
        </nav>
        <a className="lt-button lt-header-action" href="#audit">Contact <Arrow /></a>
      </div>
    </header>
  );
}

const pilotFacts = [
  ["Scope", "One deliverable", <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" fill="currentColor" /></>],
  ["Timeline", "Two weeks", <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 10h18M7 14h2m3 0h2m-7 3h2" /></>],
  ["Review", "Friday demos", <><rect x="2" y="4" width="20" height="15" rx="3" /><path d="m10 8 5 3.5-5 3.5z" /></>],
  ["Handoff", "Code, tests and setup notes", <path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5" />],
];

function Hero({ playing, toggle }) {
  return (
    <section className="lt-hero" aria-labelledby="hero-title">
      <div className="lt-intro">
        <div className="lt-shell">
          <p className="lt-label">Managed AI &amp; automation for startups</p>
          <h1 id="hero-title"><span>Ship your first</span> automation <em>in two weeks.</em></h1>
          <p className="lt-lead">Bring us one workflow or product bottleneck. Our product and engineering team will scope, build and test a solution with you in a paid pilot.</p>
          <div className="lt-actions">
            <PilotLink />
            <a className="lt-link" href="#proof">See selected work <Arrow down /></a>
          </div>
        </div>
        <MotionButton playing={playing} toggle={toggle} />
      </div>
      <dl className="lt-shell lt-facts">
        {pilotFacts.map(([name, value, icon]) => (
          <div key={name}>
            <dt>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
              {name}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="lt-shell lt-showcase">
        <a className="lt-preview" href="demo.html">
          <span className="lt-preview-caption"><span><strong>FirmFlow</strong><small>Interactive compliance workspace</small></span><span>Try the demo <Arrow /></span></span>
          <img src="linkedin-firmflow/01-firmflow-dashboard.png" width="1440" height="1080" alt="" fetchPriority="high" />
        </a>
      </div>
    </section>
  );
}

function Services({ playing, toggle }) {
  return (
    <section className="lt-section lt-shell" id="systems" aria-labelledby="systems-title">
      <div className="lt-services">
        <div>
          <p className="lt-label">Services</p>
          <h2 id="systems-title">What we build</h2>
          <p className="lt-lead">For founder-led teams with a workflow stuck in spreadsheets or a product milestone to ship while hiring.</p>
          <div className="lt-service-list">
            {storeTasks.map((item) => (
              <article key={item.title}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{item.icon}</svg>
                <div><h3>{item.title}</h3><p>{item.copy}</p></div>
              </article>
            ))}
          </div>
        </div>
        <Signal playing={playing} toggle={toggle} />
      </div>
      <div className="lt-details" id="architecture">
        <details id="lanes">
          <summary>Examples by industry</summary>
          <ul>{lanes.map((lane) => <li key={lane.title}><strong>{lane.kicker} · {lane.title}</strong><p>{lane.copy}</p></li>)}</ul>
        </details>
        <details>
          <summary>How the workflows work</summary>
          <ul>{modules.map((module) => <li key={module.title}><strong>{module.title}</strong><p>{module.copy}</p></li>)}</ul>
        </details>
      </div>
    </section>
  );
}

function Work() {
  const [property, firmflow, ...priorWork] = proof;
  return (
    <section className="lt-work lt-section" id="proof" aria-labelledby="proof-title">
      <div className="lt-shell">
        <div className="lt-heading-row">
          <div><p className="lt-label">Selected work</p><h2 id="proof-title">Built by LambTech</h2></div>
          <a className="lt-link" href="portfolio.html">View the portfolio <Arrow /></a>
        </div>
        <div className="lt-grid lt-grid-two">
          <article className="lt-card lt-case">
            <ol aria-label="Property TDS workflow" className="lt-flow"><li>Extract</li><li>Check</li><li>Review</li></ol>
            <h3>{property.title}</h3><p>{property.copy}</p>
            <a className="lt-link" href={property.href}>{property.label} <Arrow /></a>
          </article>
          <article className="lt-card lt-case">
            <img className="lt-case-image" src="linkedin-firmflow/02-firmflow-work-queue.png" alt="FirmFlow work queue" loading="lazy" />
            <h3>{firmflow.title}</h3><p>{firmflow.copy}</p>
            <a className="lt-link" href={firmflow.href}>{firmflow.label} <Arrow /></a>
          </article>
        </div>
        <a className="lt-link lt-more" href="workflow-demos.html">Explore interactive workflow demos <Arrow /></a>
      </div>
      <div className="lt-shell lt-team" id="team">
        <h2>Who you’ll work with</h2>
        <div className="lt-grid lt-grid-two">
          {team.map((person, index) => (
            <article className="lt-person" key={person.name}>
              <p className="lt-label">{person.role}</p>
              <h3>{person.name}</h3>
              <p>{person.copy}</p>
              <p><strong>{priorWork[index].title}.</strong> {priorWork[index].copy}</p>
              <div className="lt-actions">
                <a className="lt-link" href={priorWork[index].href}>{index === 0 ? "Explore Jonathan’s projects" : priorWork[index].label} <Arrow /></a>
                {index === 1 && <a className="lt-link" href={person.github} aria-label={person.name + " on GitHub"}>GitHub <Arrow /></a>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pilot() {
  return (
    <section className="lt-section lt-shell lt-pilot" id="sprints" aria-labelledby="sprints-title">
      <div>
        <p className="lt-label">The pilot</p>
        <h2 id="sprints-title">One milestone. Two weeks.</h2>
        <p className="lt-lead">We start with a free 15-minute scoping call, then quote a fixed fee for one agreed deliverable.</p>
        <p id="engage">Have more to ship after the pilot? Keep the same team on a capped monthly retainer with a shared backlog, weekly prioritization and Friday demos.</p>
      </div>
      <ol className="lt-timeline" id="pilot-schedule">
        {sprint.map(([when, outcome]) => <li key={when}><h3>{when}</h3><p>{outcome}</p></li>)}
      </ol>
    </section>
  );
}

function App() {
  const [playing, setPlaying] = useMotion();
  const toggle = () => setPlaying(value => !value);
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <>
      <a className="lt-skip" href="#main">Skip to content</a>
      <Ribbon playing={playing} />
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero playing={playing} toggle={toggle} />
        <Services playing={playing} toggle={toggle} />
        <Work />
        <Pilot />
        <section className="lt-contact" id="audit" aria-labelledby="audit-title">
          <div className="lt-shell lt-contact-inner">
            <div>
              <p className="lt-label">Free 15-minute call</p>
              <h2 id="audit-title">What would you like to ship?</h2>
              <p>Tell us what needs to work better, which tools you use, and what a good result looks like.</p>
            </div>
            <div className="lt-contact-action"><PilotLink /><a href="mailto:ceo@lambtech.in">ceo@lambtech.in</a></div>
          </div>
        </section>
      </main>
      <footer className="lt-shell lt-footer">
        <a className="lt-brand" href="/">LambTech</a>
        <nav aria-label="Footer"><a href="portfolio.html">Portfolio</a><a href="workflow-demos.html">Demos</a><a href="privacy.html">Privacy</a></nav>
        <small>© 2026 LambTech</small>
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
