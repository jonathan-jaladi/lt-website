const fs = require('node:fs');
const path = require('node:path');

const domain = 'https://www.lambtech.in';
const projectCta = 'Discuss a project';
const email = '<a href="mailto:ceo@lambtech.in">ceo@lambtech.in</a>';
// Keep the homepage showcase separate from the portfolio page in the navigation.
const showPortfolio = false;
const nav = [
  ['/what-we-build', 'What we build'], ['/how-it-works', 'Our approach'], ['/work', 'Our work'], ['/about', 'About'], ['/contact', 'Contact'],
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
  ['build', 'Product development', 'Have a product in mind?', 'We design and build web apps, SaaS platforms, and mobile products, including the systems they need behind the scenes.', 'MVPs / Web and mobile apps / SaaS / APIs'],
  ['apply-ai', 'Artificial intelligence', 'Put AI to work on a specific task.', 'Bring a task and a few real examples. We can build a model, retrieval tool, or agent and test how it handles the cases you care about.', 'Machine learning / LLMs / Agents / Vision / Voice'],
  ['modernize', 'Systems &amp; infrastructure', 'Fix the parts of your system that slow you down.', 'Connect tools that don&rsquo;t talk to each other, improve an aging application, or give your data a reliable path from collection to use.', 'Integrations / Data / Cloud / APIs / Automation'],
  ['explore', 'Advanced engineering', 'Find out what&rsquo;s technically possible.', 'Have something that involves both hardware and software? We can help prototype and engineer it.', 'Embedded systems / IoT / Edge AI / Prototyping'],
];
const briefOptions = [
  ['product', 'I have an idea for a product', 'Build'],
  ['ai', 'I want to use AI or ML', 'Apply AI'],
  ['modernize', 'Something in our existing systems isn&rsquo;t working', 'Modernize'],
  ['guidance', 'I have a technical problem to figure out', 'Not sure yet'],
];
const briefAliases = [
  ['data', 'Solve a data problem', 'Modernize'],
  ['hardware', 'Explore hardware or R&amp;D', 'Explore'],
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
  ['Understand', 'We talk through what you need, who will use it, and what&rsquo;s getting in the way.'],
  ['Work out the plan', 'We compare a few ways to build it and agree on what fits your scope, budget, and timeline.'],
  ['Build together', 'You&rsquo;ll see working versions as we go, share feedback, and know what&rsquo;s coming next.'],
  ['Launch and hand over', 'We test, deploy, and document the system, then walk through it with the people who will run it.'],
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
const navLinks = (current = '') => nav.map(([url, label]) =>
  `<a href="${url}"${current === url ? ' aria-current="page"' : ''}>${label}</a>`).join('\n');
const button = (label = projectCta, href = '/contact') => `<a class="button" data-magnetic href="${href}">${label}</a>`;
const intro = (title, copy) => `<section class="wrap page-intro"><h1>${title}</h1><p>${copy}</p></section>`;
const brief = () => `<form class="project-brief" id="project-brief" action="/contact" method="get">
  <fieldset><legend>Tell us what you&rsquo;re working on.</legend>
  <div class="brief-options">${briefOptions.map(([value, label], index) => `
    <label class="brief-option"><input type="radio" name="project" value="${value}"${index === 0 ? ' required' : ''}>
    <span><strong>${label}</strong></span></label>`).join('')}</div></fieldset>
  <div class="brief-actions"><button class="button" data-magnetic type="submit">Continue with this project <span aria-hidden="true">&rarr;</span></button>
  <a href="/contact">Contact us directly</a><span data-brief-status aria-hidden="true"></span></div>
</form>`;
const serviceProof = { build: 'software', 'apply-ai': 'ai', modernize: 'data', explore: 'vision' };
const serviceList = (detailed = false) => `<div class="service-list${detailed ? ' service-editorial' : ''}">${offerings.map(([id, label, title, description, scope]) => `
  <article id="service-${id}"><div><p class="eyebrow">${label}</p><h3>${title}</h3><p>${description}</p>
  <p class="service-scope">${scope}</p>${detailed ? '' : `<a href="/what-we-build#service-${id}">Explore ${label.toLowerCase()} <span aria-hidden="true"> &nearr;</span></a>`}</div>
  ${detailed ? technicalProof(serviceProof[id]) : ''}</article>`).join('')}</div>`;
const capabilityMap = () => `<section class="engineering-map" aria-label="Engineering disciplines">
  <div class="wrap section">
  <div class="map-flow" data-capability-map>
    <div class="map-stage"><strong>Business problem</strong><span>Understand &middot; Scope &middot; Architect</span></div>
    <div class="engineering-network" data-network></div>
    <div class="map-disciplines">${capabilities.map(([id, label], index) => `
      <a href="/what-we-build#${id}" data-map-link="${id}"${index === 0 ? ' class="is-current"' : ''}>${label}</a>`).join('')}</div>
    <div class="map-stage"><strong>Working technology</strong><span>Build &middot; Test &middot; Deploy &middot; Improve</span></div>
    <div class="map-details">${capabilities.map(([id, , title, copy], index) => `
      <div id="map-${id}" data-map-panel="${id}"${index ? ' hidden' : ''}><h3>${title}</h3><p>${copy}</p>${technicalProof(id)}<a href="/what-we-build#${id}">Explore this discipline <span aria-hidden="true">&nearr;</span></a></div>`).join('')}</div>
  </div></div>
</section>`;
const capabilityList = (details = false) => `<dl class="capability-list">${capabilities.map(([id, , title, copy]) => `
  <div id="${id}"><dt>${details ? title : `<a href="/what-we-build#${id}">${title}</a>`}</dt><dd>${copy}</dd></div>`).join('')}</dl>`;
const projectPath = project => `/work/${project.id}`;
const clientDesk = projects.find(project => project.id === 'client-desk');
const clientDeskScreen = `<img src="/assets/client-desk-overview.png" width="1440" height="900" alt="Client Desk overview showing orders in flight, fulfillment stages, and a queue of decisions.">`;
const flow = project => `<ol class="architecture-flow" aria-label="${project.title} architecture">${project.flow.map(stage => `<li>${stage}</li>`).join('')}</ol>`;
const proofProjects = {
  ai: 'agent-foundry',
  software: 'client-desk',
  data: 'rust-latency-gateway',
  vision: 'edge-vision-relay',
};
const technicalProof = id => {
  const project = projects.find(item => item.id === proofProjects[id]);
  if (!project) return '';
  const evidence = project === clientDesk
    ? clientDeskScreen.replace('<img ', '<img loading="lazy" ')
    : flow(project);
  return `<figure class="map-proof">${evidence}<figcaption>${project.title} &middot; Public prototype by ${project.author}. ${project === clientDesk ? '<a href="/assets/client-desk-MIT.txt">Image license</a> &middot; ' : ''}<a href="${project.repo}">GitHub source</a></figcaption></figure>`;
};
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
    ${project === clientDesk ? `<figure class="wrap case-screen"><a class="project-image-link" href="${project.repo}" aria-label="View Client Desk source on GitHub">${clientDeskScreen}<span data-image-caption aria-hidden="true"></span></a><figcaption>Client Desk overview with sample records. <a href="/assets/client-desk-MIT.txt">Image license</a></figcaption></figure>` : ''}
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
const engagementCards = () => `<div class="grid">${engagement.map(([title, copy]) =>
  `<article class="task"><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div>`;
const asyncNote = '<p class="note">Updates run asynchronously via written notes and short Loom videos. No daily standups or fixed shift hours are required.</p>';
const homeCopy = 'Need an AI application, a new product, or an existing system fixed? Tell us what you&rsquo;re trying to accomplish. We&rsquo;ll work out the engineering and build it with you.';
const founderBio = 'I bridge product, operations, and shipping so early-stage teams do not stall between an idea and production. My background spans ERP and API integrations, AI workflows, and US partnerships. At LambTech, I lead discovery, scoping, and client handoffs.';
const engineeringBio = 'Roy leads engineering at LambTech. He works across frontend, backend, and system architecture, taking a project from its first technical decisions through implementation, testing, and deployment.';
const team = `<div class="team-profiles">
  <article class="team-person"><img src="/assets/jonathan-jaladi.png" alt="Jonathan Jaladi" width="800" height="800" loading="lazy">
    <div><h3>Jonathan Jaladi</h3><p class="eyebrow">Founder / Product and client delivery</p><p>${founderBio}</p></div>
  </article>
  <article class="team-person"><div><h3>Barnak Roy Nandy</h3><p class="eyebrow">Core tech lead</p><p>${engineeringBio}</p></div></article>
</div>`;
const pages = [
  ['/', 'Technology Consulting &amp; Engineering', 'LambTech builds software across applications, AI systems and infrastructure.', `
    <section class="hero"><div class="wrap hero-inner">
      <p class="eyebrow">Technology consulting &amp; engineering</p>
      <h1>Got something technical to figure out?</h1>
      <p class="lead">${homeCopy}</p>
      <div class="actions">${button('Tell us what you need', '#brief-area')}<a href="#what-we-do">See what we build <span aria-hidden="true">&darr;</span></a></div>
    </div></section>
    <section class="brief-section" id="brief-area"><div class="wrap brief-layout">
      <div><p class="eyebrow">Project enquiry</p><h2>Start with what you need.</h2><p>Choose whichever sounds closest. You can explain the details on the next screen.</p></div>${brief()}
    </div></section>
    <section class="wrap section" id="what-we-do"><div class="section-heading"><div><h2>What we can help you build.</h2></div></div>${serviceList()}</section>
    ${showPortfolio ? `<section class="wrap section"><div class="section-heading"><h2>Selected engineering work</h2><a href="/work">All projects <span aria-hidden="true">&nearr;</span></a></div>${showcase()}</section>` : ''}
    <section class="wrap section approach" id="approach" aria-labelledby="approach-title">
      <div class="section-heading"><div><p class="eyebrow">Our approach</p><h2 id="approach-title">First, let&rsquo;s figure out what you need.</h2></div><a href="/how-it-works">How we work <span aria-hidden="true">&nearr;</span></a></div>
      <div class="timeline-track"><span data-timeline-progress></span><ol class="approach-flow" aria-label="Delivery process">${delivery.map(([phase]) => `<li>${phase}</li>`).join('')}</ol></div>
    </section>
    ${capabilityMap()}
    <section class="wrap section engagement" id="engagement"><div class="section-heading"><h2>Ways to work with us</h2><a href="/pricing">See engagement terms <span aria-hidden="true">&nearr;</span></a></div>${engagementCards()}</section>
    <section class="wash"><div class="wrap section"><div class="section-heading"><h2>Who you&rsquo;ll work with</h2><a href="/about">About LambTech <span aria-hidden="true">&nearr;</span></a></div>${team}</div></section>
    <section class="contact-band"><div class="wrap"><h2>What are you building?</h2><p>Tell us where you&rsquo;re stuck or what you&rsquo;re trying to get off the ground. Email ${email} or send us a note.</p>${button()}</div></section>
  `],
  ['/what-we-build', 'Capabilities', 'Explore six LambTech engineering disciplines, from AI and software to infrastructure and connected devices.', `
    ${intro('What we build', 'Bring us a product idea, a task you want AI to handle, a system that needs fixing, or a technical question you need to test.')}
    <section class="wrap section first-section" aria-label="Services">${serviceList(true)}</section>
    <section class="wash"><div class="wrap section"><h2>Engineering disciplines</h2>${capabilityList(true)}</div></section>
  `],
  ['/how-it-works', 'How we work', 'Technical consulting, architecture, development and handoff for startups and growing businesses.', `
    ${intro('How we work', 'Bring us the outcome you need and the constraints you are working with. We will work with you to define a feasible project.')}
    <section class="wrap section first-section"><h2>From first conversation to handoff</h2><div class="timeline-track"><span data-timeline-progress></span><ol class="detail-timeline">${delivery.map(([phase, copy]) => `<li><h3>${phase}</h3><p>${copy}</p></li>`).join('')}</ol></div>${asyncNote}</section>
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
  ['/pricing', 'Engagements', 'How LambTech scopes and prices project delivery, dedicated engineering teams, and technical consulting.', `
    ${intro('Engineering pricing', 'What you pay depends on the scope, the engineering capacity you need, and the risks we need to resolve. We put the price and what it covers in writing before work starts.')}
    <section class="wrap section first-section" aria-labelledby="engagement-pricing">
      <div class="section-heading"><div><h2 id="engagement-pricing">Compare engagement models</h2><p>Choose the arrangement that fits how much you know about the work today.</p></div></div>
      <dl class="engagement-comparison">
        <div><dt>Project delivery</dt><dd><strong>When it fits</strong>A defined prototype, product, or integration.</dd><dd><strong>How we price it</strong>Agreed deliverables and milestones, with acceptance criteria for each stage.</dd></div>
        <div><dt>Dedicated engineering team</dt><dd><strong>When it fits</strong>An ongoing roadmap that needs steady engineering capacity.</dd><dd><strong>How we price it</strong>Reserved engineering capacity, allocation, billing cadence, and review checkpoints. <a href="/how-it-works#dedicated-team">See how the team works.</a></dd></div>
        <div><dt>Technical consulting</dt><dd><strong>When it fits</strong>An architecture choice, feasibility question, or production problem.</dd><dd><strong>How we price it</strong>An agreed fee and scope around the decision or output you need.</dd></div>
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
      ${team}
      <div class="team-process"><h2>How we work together</h2><p>You&rsquo;ll work with Jonathan on scope and with Roy on the build. We tell you who&rsquo;s doing the work and when we&rsquo;ll need a specialist. If we bring someone in, we agree on their role and availability before we commit to a delivery plan.</p><a href="/how-it-works">See the delivery process &nearr;</a></div>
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
      <template id="brief-options">${[...briefOptions, ...briefAliases].map(([value, label, type]) => `<span data-project="${value}" data-project-type="${type}">${label}</span>`).join('')}</template>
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
  <script defer src="/assets/studio-interactions.js"></script>
  ${route === '/' || route === '/contact' ? '<script defer src="/assets/project-brief.js"></script>' : ''}
</head>
<body>
  <div id="studio-cursor"></div>
  <a class="skip" href="#main">Skip to content</a>
  <header class="header"><div class="wrap header-inner">
    <a class="brand" href="/"><img src="/assets/lambtech-mark.png" width="40" height="40" alt="">LambTech</a>
    <nav class="nav" aria-label="Main navigation">${navLinks(route)}</nav>
  </div></header>
  <main id="main">${content}</main>
  <footer class="footer"><div class="wrap">
    <div class="footer-main"><div><a class="brand" href="/"><img src="/assets/lambtech-mark.png" width="40" height="40" alt="">LambTech</a><a class="domain" href="${domain}">${domain}</a></div>
    <nav aria-label="Footer navigation">${navLinks(route)}</nav></div>
    <div class="footer-bottom"><nav aria-label="Secondary navigation"><a href="/pricing">Engagements &amp; pricing</a><a href="/security">Security</a><a href="/careers">Careers</a><a href="/contact#engineering">Need engineers? Talk to us</a><a href="/privacy.html">Privacy</a></nav><small>© 2027 LambTech. All rights reserved.</small></div>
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
