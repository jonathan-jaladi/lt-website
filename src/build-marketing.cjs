const fs = require('node:fs');
const path = require('node:path');

const domain = 'https://www.lambtech.in';
const projectCta = 'Discuss a project';
const email = '<a href="mailto:ceo@lambtech.in">ceo@lambtech.in</a>';
// Re-enable the homepage portfolio and its promotional links when the new work is ready.
const showPortfolio = false;
const nav = [
  ['/what-we-build', 'Capabilities'], ['/work', 'Work'], [showPortfolio ? '/#map-heading' : '/#approach', 'Approach'], ['/pricing', 'Pricing'], ['/about', 'About'], ['/contact', 'Contact'],
];
const capabilities = [
  ['ai', 'AI &amp; ML', 'AI &amp; Machine Learning', 'Custom models, LLM applications and agents, predictive systems, and evaluation against real use cases.'],
  ['software', 'Software', 'Software &amp; Product Engineering', 'Web and mobile applications, SaaS platforms, APIs, and MVPs designed to grow into production products.'],
  ['data', 'Data', 'Data &amp; Infrastructure', 'Data pipelines, analytics, databases, cloud infrastructure, and system architecture.'],
  ['automation', 'Automation', 'Automation &amp; Integrations', 'API integrations, workflow orchestration, and internal tools with clear review and exception handling.'],
  ['vision', 'Computer Vision', 'Computer Vision &amp; Edge AI', 'Object detection, image processing, and real-time inference on edge devices.'],
  ['iot', 'IoT', 'IoT &amp; Emerging Technology', 'Embedded systems, connected devices, hardware and software integration, and technical R&amp;D.'],
];
const offerings = [
  ['build', 'Build', 'Build a new product', 'Take a product from technical planning through development, testing, and deployment.', 'SaaS platforms, web and mobile apps, MVPs, customer portals, and backend APIs.'],
  ['apply-ai', 'Apply AI', 'Build an AI or ML solution', 'Build around a specific task and evaluate performance on examples that matter to your team.', 'Custom ML, retrieval systems, agents, voice AI, computer vision, model evaluation and deployment.'],
  ['modernize', 'Modernize', 'Improve existing systems', 'Connect the tools you already use, fix bottlenecks, and improve how your systems handle growth.', 'Integrations, data pipelines, cloud and databases, internal tools, and legacy modernization.'],
  ['explore', 'Explore', 'Solve an advanced engineering problem', 'Test what is feasible when a project spans hardware, software, and unfamiliar constraints.', 'Embedded software, connected devices, Edge AI, hardware integration, and R&amp;D prototypes.'],
];
const briefOptions = [
  ['product', 'Build a new product', 'Web app, mobile app or SaaS', 'Build'],
  ['ai', 'Build something with AI', 'Models, agents, vision or voice', 'Apply AI'],
  ['modernize', 'Improve existing software', 'Modernization, integrations or infrastructure', 'Modernize'],
  ['data', 'Solve a data problem', 'Pipelines, analytics or databases', 'Modernize'],
  ['hardware', 'Explore hardware or R&amp;D', 'IoT, embedded systems or Edge AI', 'Explore'],
  ['guidance', 'Not sure yet', 'Technical guidance on a problem', 'Not sure yet'],
];
const projectTypes = ['Build', 'Apply AI', 'Modernize', 'Explore', 'Dedicated team', 'Not sure yet'];
const projectBudgets = ['Under $2,500', '$2,500 - $10,000', '$10,000 - $25,000', '$25,000+', 'Open to scoping'];
const startDates = ['Immediate', 'Within 2-4 weeks', 'Next quarter', 'Flexible'];
const optionalSelect = (label, field, options) => `<label>${label} <span class="optional">(optional)</span><select name="${field}">
  <option value="">Select an option</option>${options.map(value => `<option>${value}</option>`).join('')}</select></label>`;
const securityNote = 'We scope access to what the task requires, avoid retaining unnecessary customer data, and route external actions through human review where needed. Security controls like audit trails and encrypted backups are documented as either live for a given deployment or planned or in design. LambTech is not SOC 2 or ISO certified.';
const trialTerms = 'Defined deliverables, clear acceptance criteria and handoff, with no open-ended hours.';
const projectTerms = 'Milestone-based builds with written scope changes.';
const ongoingTerms = 'Agreed sprint cadence, asynchronous updates via written notes and Loom, and scoped code and IP transfer upon payment as set out in the written agreement.';
const delivery = [
  ['Discovery', 'Understand the problem', 'Define the outcome, the people using the system, the constraints, and what would count as success.'],
  ['Architecture', 'Decide what to build', 'Compare approaches, identify the skills and dependencies the project needs, and agree on scope and milestones.'],
  ['Engineering', 'Build and test', 'Work in reviewable increments, test against real use cases, and surface tradeoffs early.'],
  ['Deployment', 'Deploy and hand over', 'Agree on release and acceptance checks, document setup and operation, and walk through the system with the people who will own it.'],
];
const projects = [
  {
    id: 'agent-foundry', shipped: 'A local agent runtime that checks tool calls against schema and allowlist rules before execution.', status: 'Prototype', headings: ['Before the tool runs', 'The planner proposes. The runtime checks.', 'What the tests exercise'], title: 'Agent Foundry', field: 'AI &amp; agent tooling', author: 'Jonathan Jaladi',
    repo: 'https://github.com/Jawknee-builds/agent-foundry',
    summary: 'A runtime for validating proposed tool calls before an agent can execute them.',
    problem: 'An agent may propose a tool call the application cannot safely execute, so the runtime needs to make its decision visible.',
    approach: 'A deterministic planner produces typed calls. Pydantic validates arguments and a policy layer checks the tool allowlist before execution. The runtime records each state transition as a structured event.',
    evidence: 'The repository documents tests for unknown tools, malformed arguments, dry-run behavior and the event trail. The planner is deterministic and the example CRM action is simulated.',
    flow: ['Request', 'Planner', 'Schema and policy', 'Tool execution', 'Event trail'],
  },
  {
    id: 'edge-vision-relay', shipped: 'An event relay with a bounded queue and an explicit drop policy so operators can review overload behavior.', status: 'Prototype', headings: ['When the uplink falls behind', 'What happens when the queue fills', 'What the fixtures can show'], title: 'Edge Vision Relay', field: 'Computer vision &amp; edge', author: 'Jonathan Jaladi',
    repo: 'https://github.com/Jawknee-builds/edge-vision-relay',
    summary: 'An asynchronous relay for moving vision observations off constrained devices.',
    problem: 'An unreliable uplink can create a backlog while an edge device continues producing observations.',
    approach: 'Capture and inference adapters feed a bounded event queue. An asynchronous relay drains the queue to an injected sink. The queue makes its drop policy explicit when the consumer falls behind.',
    evidence: 'The public service includes deterministic fixtures for exercising ingestion and overload behavior without a camera. Real-device inference and hardware measurements are documented as pending.',
    flow: ['Capture adapter', 'Inference adapter', 'Bounded queue', 'Async relay', 'Event sink'],
  },
  {
    id: 'client-desk', shipped: 'A public order and inventory application with a decision queue for operators and a sample-data mode.', status: 'Prototype', headings: ['One record across several screens', 'Where the stock check belongs', 'Run the sample workspace'], title: 'Client Desk', field: 'Software &amp; product engineering', author: 'Barnak Roy Nandy',
    repo: 'https://github.com/Xenomorph27/Client-Relationship-Management-System',
    summary: 'A product interface for orders, inventory, fulfillment and customer records.',
    problem: 'Orders, returns and stock need to stay consistent as the same records move between sales and fulfillment.',
    approach: 'A React frontend uses one client module for both sample and API-backed data. The FastAPI and PostgreSQL path keeps the stock check and decrement in a single transaction.',
    evidence: 'The public repository includes product screenshots and instructions for running the frontend with sample data. It documents a shared record model for orders and returns.',
    flow: ['React interface', 'Data client', 'FastAPI', 'PostgreSQL'],
  },
  {
    id: 'rust-latency-gateway', shipped: 'A Rust gateway scaffold with cache inspection and telemetry so developers can review what served a request.', status: 'Prototype', headings: ['An inspectable request path', 'What happens on a cache miss', 'Explore the scaffold'], title: 'Rust Latency Gateway', field: 'Data &amp; infrastructure', author: 'Jonathan Jaladi',
    repo: 'https://github.com/Jawknee-builds/rust-latency-gateway',
    summary: 'A Rust gateway scaffold with cache-first reads and request telemetry.',
    problem: 'An integration gateway needs predictable request behavior and a way to distinguish cache hits from upstream calls.',
    approach: 'The request path checks an in-memory cache before calling a mock upstream. Separate handlers and telemetry counters make the cache and upstream behavior inspectable.',
    evidence: 'The repository includes a runnable gateway, a cache inspection endpoint and a health endpoint with telemetry. The reference upstream is mocked.',
    flow: ['HTTP request', 'Route handler', 'Cache lookup', 'Upstream on miss', 'Response'],
  },
];
const engagement = [
  ['Project delivery', 'Plan a prototype, product, or integration around milestones, acceptance checks, and written scope changes.'],
  ['Dedicated engineering team', 'Agree on a lead engineer, specialist capacity, sprint cadence, and written or Loom updates. Code and IP transfer follow the agreement.'],
  ['Technical consulting', 'Scope an architecture decision, feasibility question, or production issue. Agree on the outputs, update cadence, and ownership up front.'],
];
const navLinks = (current = '') => nav.filter(([url]) => showPortfolio || url !== '/work').map(([url, label]) =>
  `<a href="${url}"${current === url ? ' aria-current="page"' : ''}>${label}</a>`).join('\n');
const button = (label = projectCta, href = '/contact') => `<a class="button" href="${href}">${label}</a>`;
const intro = (title, copy) => `<section class="wrap page-intro"><h1>${title}</h1><p>${copy}</p></section>`;
const brief = () => `<form class="project-brief" id="project-brief" action="/contact" method="get">
  <fieldset><legend>What are you looking to build?</legend>
  <p>Choose the closest description. You don&rsquo;t need to know the technology yet.</p>
  <div class="brief-options">${briefOptions.map(([value, label, copy], index) => `
    <label class="brief-option"><input type="radio" name="project" value="${value}"${index === 0 ? ' checked required' : ''}>
    <span><strong>${label}</strong><small>${copy}</small></span></label>`).join('')}</div></fieldset>
  <button class="button" type="submit">Discuss this requirement <span aria-hidden="true">&nearr;</span></button>
</form>`;
const serviceList = (detailed = false) => `<div class="service-list">${offerings.map(([id, verb, title, description, scope]) => `
  <article id="service-${id}"><p class="eyebrow">${verb}</p><h3>${title}</h3><p>${description}</p>
  ${detailed ? `<p class="service-scope">${scope}</p>` : `<a href="/what-we-build#service-${id}">Explore <span class="visually-hidden">${title}</span><span aria-hidden="true"> &nearr;</span></a>`}</article>`).join('')}</div>`;
const capabilityMap = () => `<section class="engineering-map" aria-labelledby="map-heading">
  <div class="wrap section"><div class="map-heading"><h2 id="map-heading">One requirement. Multiple disciplines.</h2></div>
  <div class="map-flow" data-capability-map>
    <div class="map-stage"><strong>Business problem</strong><span>Understand &middot; Scope &middot; Architect</span></div>
    <div class="map-disciplines">${capabilities.map(([id, label], index) => `
      <a href="/what-we-build#${id}" data-map-link="${id}"${index === 0 ? ' class="is-current"' : ''}>${label}</a>`).join('')}</div>
    <div class="map-stage"><strong>Working technology</strong><span>Build &middot; Test &middot; Deploy &middot; Improve</span></div>
    <div class="map-details">${capabilities.map(([id, , title, copy], index) => `
      <div id="map-${id}"${index ? ' hidden' : ''}><h3>${title}</h3><p>${copy}</p><a href="/what-we-build#${id}">Explore this discipline <span aria-hidden="true">&nearr;</span></a></div>`).join('')}</div>
  </div></div>
</section>`;
const capabilityList = (details = false) => `<dl class="capability-list">${capabilities.map(([id, , title, copy]) => `
  <div id="${id}"><dt>${details ? title : `<a href="/what-we-build#${id}">${title}</a>`}</dt><dd>${copy}</dd></div>`).join('')}</dl>`;
const projectPath = project => `/work/${project.id}`;
const clientDesk = projects.find(project => project.id === 'client-desk');
const clientDeskScreen = `<img src="/assets/client-desk-overview.png" width="1440" height="900" alt="Client Desk overview showing orders in flight, fulfillment stages, and a queue of decisions.">`;
const flow = project => `<ol class="architecture-flow" aria-label="${project.title} architecture">${project.flow.map(stage => `<li>${stage}</li>`).join('')}</ol>`;
const projectSummary = project => `<p class="eyebrow">${project.field}</p>
  <h3><a href="${projectPath(project)}">${project.title}</a></h3>
  <p class="project-credit">Public project by ${project.author}</p>
  <dl class="case-card-lines"><div><dt>Problem</dt><dd>${project.problem}</dd></div>
  <div><dt>What we shipped</dt><dd>${project.shipped}</dd></div>
  <div><dt>Status</dt><dd><span class="pill">${project.status}</span></dd></div></dl>`;
const workCards = (selected = projects) => {
  const [featured, ...others] = selected;
  return `<div class="work-spread">
    <article class="featured-project">${projectSummary(featured)}${flow(featured)}
      <a href="${projectPath(featured)}">Read the walkthrough <span aria-hidden="true">&nearr;</span></a>
    </article>
    <div class="supporting-projects">${others.map(project => `<article>${projectSummary(project)}</article>`).join('')}</div>
  </div>`;
};
const showcaseCategories = [
  ['AI &amp; ML', 'agent-foundry'], ['Software', 'client-desk'], ['Data', 'rust-latency-gateway'],
  ['Computer Vision', 'edge-vision-relay'], ['IoT', null],
];
const showcase = () => `<div class="technical-showcase"><fieldset>
  <legend class="visually-hidden">Technical example category</legend>
  ${showcaseCategories.map(([label, id], index) => {
    const project = projects.find(item => item.id === id);
    return `<input type="radio" name="showcase" id="showcase-${index}"${index === 0 ? ' checked' : ''}>
    <label for="showcase-${index}">${label}</label>
    <article class="showcase-panel">${project ? `${projectSummary(project)}${flow(project)}` : '<h3>Connected-device feasibility</h3><p>Technical example. A prototype can check whether a sensor buffers observations during a network outage and delivers them when connectivity returns.</p>'}</article>`;
  }).join('')}
</fieldset></div>`;
const casePage = project => [
  projectPath(project), project.title, project.summary, `
    <section class="wrap page-intro case-intro"><a href="/work">&larr; All work</a><p class="eyebrow">${project.field}</p>
    <h1>${project.title}</h1><p>${project.summary}</p>
    <p class="project-credit"><span class="pill">${project.status}</span> Public project by ${project.author}</p>
    <a href="${project.repo}">View source on GitHub <span aria-hidden="true">&nearr;</span></a></section>
    ${project === clientDesk ? `<figure class="wrap case-screen">${clientDeskScreen}<figcaption>Client Desk overview with sample records. <a href="/assets/client-desk-MIT.txt">Image license</a></figcaption></figure>` : ''}
    <section class="wrap section case-lead">
      <div><h2>${project.headings[0]}</h2><p>${project.problem}</p></div>
      <figure><figcaption>Architecture</figcaption>${flow(project)}</figure>
    </section>
    <section class="wash"><div class="wrap section prose case-notes">
      <h2>${project.headings[1]}</h2><p>${project.approach}</p>
      <h2>${project.headings[2]}</h2><p>${project.evidence}</p>
    </div></section>
  `,
];
const process = () => `<dl class="delivery-list">${delivery.map(([phase, , copy]) => `
  <div><dt>${phase}</dt><dd>${copy}</dd></div>`).join('')}</dl>`;
const engagementCards = () => `<div class="grid">${engagement.map(([title, copy]) =>
  `<article class="task"><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div>`;
const asyncNote = '<p class="note">Updates run asynchronously via written notes and short Loom videos. No daily standups or fixed shift hours are required.</p>';
const homeCopy = 'Some projects start with an idea. Others start with a system that isn&rsquo;t working. We help businesses figure out what needs to be built, choose the right technology and make it happen.';
const team = `<div class="team-profiles">
  <article class="team-person"><img src="/assets/jonathan-jaladi.png" alt="Jonathan Jaladi" width="800" height="800" loading="lazy">
    <div><h3>Jonathan Jaladi</h3><p>Jonathan works through the product problem with clients and turns it into a build the team can test and deliver. His public projects include a policy check for agent tool calls and a relay for edge vision events.</p>${showPortfolio ? '<a href="/work/agent-foundry">Read about Agent Foundry</a>' : ''}</div>
  </article>
  <article class="team-person"><div><h3>Barnak Roy Nandy</h3><p>Roy leads the build, from the React screens people use to the API and database underneath. In Client Desk, he put the inventory check and stock update in the same database transaction so they stay in sync.</p>${showPortfolio ? '<a href="/work/client-desk">Read about Client Desk</a>' : ''}</div></article>
</div>`;

const pages = [
  ['/', 'Technology Consulting &amp; Engineering', 'LambTech builds software across applications, AI systems and infrastructure.', `
    <section class="hero"><div class="wrap hero-inner"><div class="hero-copy">
      <p class="eyebrow">Technology consulting &amp; engineering</p>
      <h1>Software, AI and engineering. Built around your problem.</h1>
      <p class="lead">${homeCopy}</p>
      <div class="actions">${button('Tell us what you&rsquo;re building', '#project-brief')}<a href="#what-we-do">Explore our capabilities <span aria-hidden="true">&darr;</span></a></div>
    </div>${brief()}</div></section>
    <section class="wrap section" id="what-we-do"><div class="section-heading"><div><p class="eyebrow">What we do</p><h2>From the first technical decision to the finished product.</h2></div></div>${serviceList()}</section>
    ${showPortfolio ? `<section class="wrap section"><div class="section-heading"><h2>Selected engineering work</h2><a href="/work">All projects <span aria-hidden="true">&nearr;</span></a></div>${showcase()}</section>` : `
    <section class="wrap section editorial-split approach" id="approach" aria-labelledby="approach-title">
      <div><p class="eyebrow">Our approach</p><h2 id="approach-title">Good engineering starts with understanding the problem.</h2></div>
      <div class="approach-copy"><p>We work across disciplines, choosing the right technologies and assembling the right engineering capabilities for each requirement.</p>
      <p>From an initial prototype to a complete product, we focus on building systems that solve real problems.</p></div>
    </section>`}
    ${capabilityMap()}
    <section class="wrap section editorial-split"><div><h2>How we work</h2><p>We agree on what the system needs to do, share work as it takes shape, and stay involved through rollout.</p><p><a href="/how-it-works">See the delivery process <span aria-hidden="true">&nearr;</span></a></p></div>${process()}</section>
    <section class="wrap section engagement" id="engagement"><div class="section-heading"><h2>Ways to work with us</h2><a href="/pricing">How pricing works <span aria-hidden="true">&nearr;</span></a></div>${engagementCards()}</section>
    <section class="wash"><div class="wrap section"><div class="section-heading"><h2>Who you&rsquo;ll work with</h2><a href="/about">About LambTech <span aria-hidden="true">&nearr;</span></a></div>${team}</div></section>
    <section class="contact-band"><div class="wrap"><h2>What are you building?</h2><p>Tell us where you&rsquo;re stuck or what you&rsquo;re trying to get off the ground. Email ${email} or send us a note.</p>${button()}</div></section>
  `],
  ['/what-we-build', 'Capabilities', 'Explore six LambTech engineering disciplines, from AI and software to infrastructure and connected devices.', `
    ${intro('What we build', 'Start with what you need to accomplish. We bring together the disciplines your problem calls for.')}
    <section class="wrap section first-section" aria-label="Services">${serviceList(true)}</section>
    <section class="wash"><div class="wrap section"><h2>Engineering disciplines</h2>${capabilityList(true)}</div></section>
  `],
  ['/how-it-works', 'How we work', 'Technical consulting, architecture, development and handoff for startups and growing businesses.', `
    ${intro('How we work', 'Bring us the outcome you need and the constraints you are working with. We will work with you to define a feasible project.')}
    <section class="wrap section first-section">${process()}${asyncNote}</section>
    <section class="wash" id="dedicated-team"><div class="wrap section editorial-split">
      <div><h2>How a dedicated team works</h2><p>For an ongoing product or engineering roadmap, we agree on the roles, capacity, and decisions each team owns before work begins.</p></div>
      <dl class="delivery-list">
        <div><dt>Team composition</dt><dd>A lead engineer owns technical direction, code review, and handoff. We scope additional product, frontend, backend, data, or ML capacity around the work. Jonathan coordinates discovery and delivery.</dd></div>
        <div><dt>Responsibilities</dt><dd>Your product lead sets priorities and approves tradeoffs. The engineering lead turns priorities into work, coordinates implementation and testing, and flags risks before they affect release.</dd></div>
        <div><dt>Delivery cadence</dt><dd>We work from a shared backlog, split delivery into reviewable increments, and agree on a rhythm for written updates, demos, and release checks. We review capacity as the roadmap changes.</dd></div>
      </dl>
    </div></section>
    <section class="wrap section prose">
      <h2>Ways to start</h2><p><a href="/#engagement">Explore engagement models</a> or <a href="/pricing">see how we price the work</a>.</p>
      <details class="optional-trial"><summary>Optional paid trial over ten working days (two weeks)</summary><p>Best for internal tools, workflow automations, connectors, or a focused slice of an existing product with clear acceptance criteria. Larger ML applications, hardware-linked systems, or multi-module enterprise rollouts start with a paid discovery and architecture phase before a build schedule is locked.</p><p>${trialTerms}</p></details>
    </section>
  `],
  ['/pricing', 'Pricing', 'How LambTech scopes and prices project delivery, dedicated engineering teams, and technical consulting.', `
    ${intro('Engineering pricing', 'What you pay depends on the scope, the engineering capacity you need, and the risks we need to resolve. We put the price and what it covers in writing before work starts.')}
    <section class="wrap section first-section editorial-split" aria-labelledby="engagement-pricing">
      <div><h2 id="engagement-pricing">Three ways to engage</h2><p>Choose the arrangement that fits how much you know about the work today.</p></div>
      <dl class="delivery-list">
        <div><dt>Project delivery</dt><dd>For a defined prototype, product, integration, or modernization project. The proposal prices the agreed deliverables and milestones, with acceptance criteria for each stage.</dd></div>
        <div><dt>Dedicated engineering team</dt><dd>For an ongoing roadmap. Pricing follows the lead engineer and specialist capacity you reserve. The proposal covers allocation, responsibilities, billing cadence, and review checkpoints. <a href="/how-it-works#dedicated-team">See how the team works.</a></dd></div>
        <div><dt>Technical consulting</dt><dd>For architecture choices, feasibility, or a production problem. We scope the assessment around the decisions you need to make and agree on the fee and expected outputs up front.</dd></div>
      </dl>
    </section>
    <section class="wash"><div class="wrap section editorial-split" aria-labelledby="proposal-scope">
      <div><h2 id="proposal-scope">What the proposal covers</h2></div>
      <div><p>We start with the outcome you need, the systems you already have, and who will use or run the result. Those details shape the scope, timeline, dependencies, and handoff.</p>
      <p>The proposal lists deliverables, acceptance criteria, billing milestones, and any separate hosting, model, or third-party costs. If the scope changes, we agree on the impact on price and timing before starting that work.</p>
      <p>${button('Discuss your project')}</p></div>
    </div></section>
    <section class="wrap section prose"><h2>Engagement terms</h2><dl class="delivery-list">
      <div><dt>Fixed-scope task or optional trial</dt><dd>${trialTerms}</dd></div>
      <div><dt>Project delivery</dt><dd>${projectTerms}</dd></div>
      <div><dt>Dedicated engineering or consulting</dt><dd>${ongoingTerms}</dd></div>
    </dl><p>See <a href="/security">security</a> and <a href="/privacy.html">privacy</a> for how we handle access and customer data.</p></section>
  `],
  ['/work', 'Work', 'Explore public engineering projects from the people behind LambTech.', `
    ${intro('Engineering work', 'Public projects by the people behind LambTech, with source code, architecture, and the engineering decisions behind each build.')}
    <section class="wrap section first-section" aria-label="Public engineering projects">${workCards()}</section>
  `],
  ...projects.map(casePage),
  ['/about', 'About', 'Meet the technical team behind LambTech consulting and engineering.', `
    ${intro('About LambTech', 'LambTech is a technology consulting and engineering partner for startups and growing businesses. We help teams work through technical decisions and build the systems their work depends on.')}
    <section class="wrap section first-section about-team"><h2>Who&rsquo;s behind it</h2>
      <div class="team-profiles about-profiles">
        <article class="team-person">
          <img src="/assets/jonathan-jaladi.png" alt="Jonathan Jaladi" width="800" height="800" loading="lazy">
          <div><p class="eyebrow">Founder</p><h3>Jonathan Jaladi</h3>
          <p>I bridge product, operations, and shipping so early-stage teams do not stall between an idea and production. I have spent the last couple of years working across ERP and API integrations, AI workflows, and US partnerships, and I run discovery, scoping, and client handoffs at LambTech.</p></div>
        </article>
        <article class="team-person">
          <div><p class="eyebrow">Core tech lead</p><h3>Barnak Roy Nandy</h3>
          <p>Roy leads architecture and engineering execution at LambTech, turning rough specs into dependable systems. He is strongest at owning end-to-end builds, stabilizing integrations, and keeping releases predictable once scope is locked.</p></div>
        </article>
      </div>
      <div class="team-process"><h2>How we work together</h2><p>Jonathan starts with the problem, the people using the system, and the scope. Roy works through implementation risks, leads technical decisions and testing, and gets the system ready for handoff. They review tradeoffs together before changes to the scope or release plan.</p><a href="/how-it-works">See the delivery process &nearr;</a></div>
    </section>
  `],
  ['/security', 'Security', 'Current safeguards and planned security controls at LambTech.', `
    ${intro('Security', securityNote)}
    <section class="wrap section first-section people"><article class="task"><h2>Built today</h2><ul><li>Access scoped to what the task requires.</li><li>Human review for external actions where needed.</li><li>Collection and retention limited to what the task requires.</li></ul></article><article class="task"><h2>In design / planned</h2><ul><li>Role-based audit logs.</li><li>Automated encrypted backups.</li><li>Retention controls.</li></ul></article></section>
    <section class="wrap section first-section prose"><p>We document which controls are live for your deployment. See our <a href="/privacy.html">privacy policy</a> and <a href="/pricing#proposal-scope">engagement notes</a>.</p></section>
  `],
  ['/contact', 'Contact', 'Discuss a technical challenge or engineering project with LambTech.', `
    <section class="wrap contact-page"><div><h1>What are you trying to build?</h1><p class="lead">Tell us what you are building or where you are stuck. We will set up a 15-minute introductory call to understand the problem and discuss the next step.</p><p>Prefer email? Write to ${email}.</p></div>
    <form action="/api/early-access" method="post" class="contact-form">
      <p class="brief-selection" id="brief-selection" hidden></p>
      <template id="brief-options">${briefOptions.map(([value, label, , type]) => `<span data-project="${value}" data-project-type="${type}">${label}</span>`).join('')}</template>
      <label>Name <input name="name" autocomplete="name" maxlength="100" required></label>
      <label>Work email <input name="email" type="email" autocomplete="email" maxlength="254" required></label>
      <label>Company <span class="optional">(optional)</span><input name="firm" autocomplete="organization" maxlength="140"></label>
      <label>What would you like to build or solve?<textarea name="challenge" rows="5" maxlength="2000" required></textarea></label>
      <div class="contact-optional">
        ${optionalSelect('Project type', 'projectType', projectTypes)}
        ${optionalSelect('Approximate budget', 'projectBudget', projectBudgets)}
        ${optionalSelect('Expected start date', 'expectedTimeframe', startDates)}
      </div>
      <input type="text" name="website" hidden tabindex="-1" autocomplete="off">
      <label class="consent"><input name="consent" type="checkbox" value="yes" required> LambTech may contact me about this request.</label>
      <button class="button" type="submit">Send project inquiry</button>
    </form></section>
    <section class="wash" id="engineering"><div class="wrap section prose"><h2>Need engineers?</h2><p>Tell us what you need help building at ${email}.</p></div></section>
  `],
  ['/careers', 'Careers', 'Founding Business Development (BD) Associate at LambTech.', `
    ${intro('Careers', 'Founding Business Development (BD) Associate')}
    <section class="wrap section first-section prose"><h2>Founding BD Associate</h2><p>Help identify and qualify startups and growing businesses with technical problems LambTech can help solve.</p><p>Compensation is strictly commission-based under the signed agreement.</p><p>To apply, email ${email}.</p></section>
  `],
  ['/privacy.html', 'Privacy policy', 'How LambTech handles project inquiries.', `
    ${intro('Privacy policy', 'This policy covers inquiries sent through https://www.lambtech.in.')}
    <section class="wrap section first-section prose">
      <h2>What you share</h2><p>The contact form asks for your name, work email, project description and, optionally, your company, project type, approximate budget and expected start date. Please avoid sharing customer records or other sensitive information.</p>
      <h2>How we use it</h2><p>We use these details to reply to your inquiry and prepare for an introductory call. Vercel hosts the website. Depending on the configured delivery service, inquiries may be saved in Supabase or sent to Google Sheets and email. The intake uses a coded version of your IP address to limit abuse.</p>
      <h2>Customer data and safeguards</h2><p>${securityNote}</p>
      <h2>Contact</h2><p>Email ${email} to ask about your information, request a correction or deletion, or withdraw consent to be contacted.</p>
    </section>
  `],
];

function render([route, title, description, content]) {
  const pageTitle = `${title} | LambTech`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#faf8f3">
  <title>${pageTitle}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${domain}${route}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="LambTech">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${domain}${route}">
  <meta property="og:image" content="${domain}/assets/lambtech-mark.png">
  <meta name="twitter:card" content="summary">
  <link rel="icon" href="/assets/lambtech-mark.png" type="image/png">
  <link rel="stylesheet" href="/assets/marketing.css">
  ${route === '/' || route === '/contact' ? '<script defer src="/assets/project-brief.js"></script>' : ''}
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="header"><div class="wrap header-inner">
    <a class="brand" href="/"><img src="/assets/lambtech-mark.png" width="40" height="40" alt="">LambTech</a>
    <nav class="nav" aria-label="Main navigation">${navLinks(route)}</nav>
  </div></header>
  <main id="main">${content}</main>
  <footer class="footer"><div class="wrap">
    <div class="footer-main"><div><a class="brand" href="/"><img src="/assets/lambtech-mark.png" width="40" height="40" alt="">LambTech</a><a class="domain" href="${domain}">${domain}</a></div>
    <nav aria-label="Footer navigation">${navLinks(route)}</nav></div>
    <div class="footer-bottom"><nav aria-label="Secondary navigation"><a href="/how-it-works">How we work</a><a href="/#engagement">Engagement models</a><a href="/security">Security</a><a href="/careers">Careers</a><a href="/contact#engineering">Need engineers? Talk to us</a><a href="/privacy.html">Privacy</a></nav><small>© 2027 LambTech. All rights reserved.</small></div>
  </div></footer>
</body>
</html>
`;
}

for (const page of pages) {
  const [route] = page;
  const output = path.join(__dirname, '..', route.slice(1), route.endsWith('.html') ? '' : 'index.html');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, render(page).replace(/[ \t]+$/gm, ''));
}

const sitemap = pages.map(([route]) => route);
fs.writeFileSync(path.join(__dirname, '..', 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map(route => `  <url><loc>${domain}${route}</loc></url>`).join('\n')}
</urlset>
`);
