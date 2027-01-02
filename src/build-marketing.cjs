const fs = require('node:fs');
const path = require('node:path');

const domain = 'https://www.lambtech.in';
const duration = 'ten working days (two weeks)';
const projectCta = 'Discuss a project';
const email = '<a href="mailto:ceo@lambtech.in">ceo@lambtech.in</a>';
const nav = [
  ['/what-we-build', 'Capabilities'], ['/work', 'Work'], ['/about', 'About'], ['/contact', 'Contact'],
];
const capabilities = [
  ['ai', 'AI &amp; ML', 'AI &amp; Machine Learning', 'Custom models, LLM applications and agents, predictive systems, and evaluation against real use cases.'],
  ['software', 'Software', 'Software &amp; Product Engineering', 'Web and mobile applications, SaaS platforms, APIs, and MVPs designed to grow into production products.'],
  ['data', 'Data', 'Data &amp; Infrastructure', 'Data pipelines, analytics, databases, cloud infrastructure, and system architecture.'],
  ['automation', 'Automation', 'Automation &amp; Integrations', 'API integrations, workflow orchestration, and internal tools with clear review and exception handling.'],
  ['vision', 'Computer Vision', 'Computer Vision &amp; Edge AI', 'Object detection, image processing, and real-time inference on edge devices.'],
  ['iot', 'IoT', 'IoT &amp; Emerging Technology', 'Embedded systems, connected devices, hardware and software integration, and technical R&amp;D.'],
];
const delivery = [
  ['Discovery', 'Understand the problem', 'Define the outcome, the people using the system, the constraints, and what would count as success.'],
  ['Architecture', 'Decide what to build', 'Compare approaches, identify the skills and dependencies the project needs, and agree on scope and milestones.'],
  ['Engineering', 'Build and test', 'Work in reviewable increments, test against real use cases, and surface tradeoffs early.'],
  ['Deployment', 'Deploy and hand over', 'Agree on release and acceptance checks, document setup and operation, and walk through the system with the people who will own it.'],
];
const tasks = [
  ['Internal ops dashboard &amp; approval workflow', '$1,000', 'One dashboard and one approval path across Linear, Slack and Postgres. Give reviewers a queue, the context to make a decision, and a clear record of the outcome.'],
  ['Document intake, extraction &amp; structured routing', '$800', 'One document type and one destination. Extract agreed fields, flag missing information, and route records for review before saving them.'],
  ['CRM, billing &amp; internal API sync pipeline', '$1,200', 'One sync between your CRM, billing system or internal API. Match agreed fields, handle duplicates and give someone a clear place to review exceptions.'],
];
const examples = [
  {
    id: 'firmflow', status: 'Demo', title: 'FirmFlow Workspace',
    problem: 'Finding the right record and following up on work gets harder when documents, deadlines and tasks live in different places.',
    built: 'An interactive sample workspace for document lookup, team workflows and work queues.',
    approach: 'Structured records and source references keep the context for review in one place. The workspace uses fictional data.',
    image: '/assets/firmflow-work.webp', alt: 'FirmFlow work queue with sample tasks and deadlines',
    links: [['https://firmflow.lambtech.in', 'Try FirmFlow'], ['/workflow-demos.html#assistant', 'Try the sample assistant']],
  },
  {
    id: 'archive', status: 'Demo', title: 'Local-First Archive &amp; Retrieval',
    problem: 'Scanned records are difficult to search and easy to misread.',
    built: 'A sample archive workflow for reviewing extracted fields and looking up answers with citations.',
    approach: 'OCR turns images into text. Retrieved answers point back to a source, and uncertain fields stay open for review. The online examples use sample data.',
    image: '/assets/workflow-documents.jpg', alt: '',
    links: [['/workflow-demos.html#document-search', 'Try cited lookup'], ['/workflow-demos.html#review-scans', 'Try scan review']],
  },
  {
    id: 'property-tds', status: 'Prototype', title: 'Property TDS Filing Workflow',
    problem: 'Preparing a property TDS filing involves checking details across transaction records before submission.',
    built: 'A prototype built with input from a real estate firm.',
    approach: 'The proposed workflow extracts key fields, checks for missing inputs and sends the result for human review before filing.',
    image: '/assets/property-operations.jpg', alt: '',
    links: [],
  },
];
const engagement = [
  ['Project delivery', 'Scope a proof of concept, MVP, integration or end-to-end build with milestones and acceptance checks.'],
  ['Dedicated engineering team', 'Assemble a focused team for a product or technical roadmap, with roles and delivery cadence agreed up front.'],
  ['Technical consulting', 'Work through architecture decisions, feasibility questions, or a production issue and agree on the next steps.'],
];
const steps = [
  ['Day 1', 'Audit and scope', 'Start with a 15-minute workflow audit and agree on a locked scope doc. Define the inputs, what the tool delivers, and how we will test it.'],
  ['Days 2–8', 'Build and review', 'Build around your existing tools, with checkpoints where a person can check the result and approve the next action.'],
  ['Days 9–10', 'Test and hand off', 'Test normal cases and exceptions, deliver the handoff docs, and walk through the workflow live with your team.'],
];
const navLinks = (current = '') => nav.map(([url, label]) =>
  `<a href="${url}"${current === url ? ' aria-current="page"' : ''}>${label}</a>`).join('\n');
const button = (label = projectCta, href = '/contact') => `<a class="button" href="${href}">${label}</a>`;
const intro = (title, copy) => `<section class="wrap page-intro"><h1>${title}</h1><p>${copy}</p></section>`;
const capabilityIcons = ['&#10023;', '&#9001;&#9002;', '&#9636;', '&#8644;', '&#9678;', '&#9635;'];
const capabilityCards = (details = false) => `<div class="grid capability-grid">${capabilities.map(([id, , title, copy], index) => `
  <article class="task" id="${id}"><span class="capability-icon" aria-hidden="true">${capabilityIcons[index]}</span>
  <h3>${title}</h3><p>${copy}</p>${details ? '<a href="/contact">Discuss this capability <span aria-hidden="true">&nearr;</span></a>' : `<a href="/what-we-build#${id}">Explore <span class="sr-only">${title}</span><span aria-hidden="true"> &nearr;</span></a>`}</article>`).join('')}</div>`;
const taskCards = () => `<div class="grid">${tasks.map(([title, price, copy]) => `
  <article class="task"><p class="eyebrow">Example starting scope</p><h3>${title}</h3>
  <p>${copy}</p><strong>From ${price}</strong></article>`).join('')}</div>`;
const workCards = () => `<div class="project-list">${examples.map(project => `
  <article class="project" id="${project.id}">
    <figure><img src="${project.image}" alt="${project.alt}" loading="lazy" width="640" height="430"></figure>
    <div class="project-copy"><span class="pill ${project.status.toLowerCase()}">${project.status}</span>
      <h3>${project.title}</h3>
      <dl><div><dt>Problem</dt><dd>${project.problem}</dd></div>
      <div><dt>What we built</dt><dd>${project.built}</dd></div>
      <div><dt>Technical approach</dt><dd>${project.approach}</dd></div></dl>
      ${project.links.length ? `<div class="project-links">${project.links.map(([url, label]) => `<a href="${url}">${label} <span aria-hidden="true">&nearr;</span></a>`).join('')}</div>` : ''}
    </div>
  </article>`).join('')}</div>`;
const process = () => `<ol class="delivery">${delivery.map(([phase, , copy], index) => `
  <li><span class="delivery-marker" aria-hidden="true">${index + 1}</span><h3>${phase}</h3><p>${copy}</p></li>`).join('')}</ol>`;
const engagementCards = () => `<div class="grid">${engagement.map(([title, copy]) =>
  `<article class="task"><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div>`;
const timeline = (items = steps) => `<ol class="steps">${items.map(([day, title, copy]) => `
  <li><p class="eyebrow">${day}</p><div><h3>${title}</h3><p>${copy}</p></div></li>`).join('')}</ol>`;
const asyncNote = '<p class="note">Updates run asynchronously via written notes and short Loom videos. No daily standups or fixed shift hours are required.</p>';
const homeCopy = 'We partner with startups and growing businesses to solve technical challenges, build intelligent systems, and develop products from the ground up.';
const team = `<div class="people"><article class="task"><h3>Jonathan Jaladi</h3><p>Leads LambTech. He has worked on ERPs, computer vision and voice agents at early-stage startups.</p></article><article class="task"><h3>Barnak Roy Nandy</h3><p>Leads core engineering and technical delivery, including implementation, testing and handoff.</p></article></div>`;

const pages = [
  ['/', 'Technology Consulting &amp; Engineering', homeCopy, `
    <section class="hero"><div class="wrap hero-inner"><div class="hero-copy">
      <p class="eyebrow">Technology consulting &amp; engineering</p>
      <h1>Bring us the hard problem. We&rsquo;ll build the technology behind the answer.</h1>
      <p class="hero-subtitle">From AI to full-scale engineering.</p>
      <p class="lead">${homeCopy}</p>
      <ul class="capability-links" aria-label="Explore capabilities">${capabilities.map(([id, label]) => `<li><a href="/what-we-build#${id}">${label}</a></li>`).join('')}</ul>
      <div class="actions">${button('Discuss a project &nearr;')}<a href="/work">Explore our work <span aria-hidden="true">&nearr;</span></a></div>
    </div><figure class="hero-art"><img src="/assets/engineering-hero.jpg" alt="" width="1122" height="1402" fetchpriority="high"></figure></div></section>
    <section class="wrap section"><div class="section-heading"><div><h2>One engineering partner. Multiple disciplines.</h2><p>Bring us the technical problem. We&rsquo;ll help define the right approach and bring together the skills to deliver it.</p></div></div>${capabilityCards()}</section>
    <section class="wash"><div class="wrap section"><div class="section-heading"><h2>Ideas we&rsquo;ve turned into working systems.</h2><a href="/work">Explore the portfolio &nearr;</a></div>${workCards()}</div></section>
    <section class="wrap section"><div class="section-heading"><h2>From discovery to deployment.</h2><a href="/how-it-works">See the delivery process &nearr;</a></div>${process()}</section>
    <section class="wrap section engagement" id="engagement"><div class="section-heading"><div><p class="eyebrow">Engagement models</p><h2>The expertise you need, when you need it.</h2></div></div>${engagementCards()}</section>
    <section class="wash"><div class="wrap section"><div class="section-heading"><h2>Who we are</h2><a href="/about">About LambTech &nearr;</a></div>${team}</div></section>
    <section class="contact-band"><div class="wrap"><h2>Let&rsquo;s talk about what you&rsquo;re building.</h2><p>Share a technical problem, a product idea or a system you need to improve. You can also email ${email}.</p>${button()}</div></section>
  `],
  ['/what-we-build', 'Capabilities', 'Explore six LambTech engineering disciplines, from AI and software to infrastructure and connected devices.', `
    ${intro('Technology without boundaries.', 'From an initial technical assessment to a deployed system, we bring together the disciplines your problem calls for.')}
    <section class="wrap section first-section" aria-label="Engineering disciplines">${capabilityCards(true)}</section>
  `],
  ['/how-it-works', 'How we work', 'Technical consulting, architecture, development and handoff for startups and growing businesses.', `
    ${intro('How we work', 'Bring us the outcome you need and the constraints you are working with. We will work with you to define a feasible project.')}
    <section class="wrap section first-section">${process()}${asyncNote}</section>
    <section class="wash"><div class="wrap section prose"><h2>Start with a focused task</h2><p>For a well-defined internal tool or automation, we offer a fixed-scope paid trial over ${duration}. It includes agreed acceptance checks, human approval where the workflow needs it, and a documented handoff.</p><p><a href="/pricing">See example task pricing &nearr;</a></p></div></section>
  `],
  ['/work', 'Work', 'Browse explicitly labelled LambTech demos and prototypes.', `
    ${intro('Work', 'We label every item strictly. “Client work” is used only with written permission and a measured result.')}
    <section class="wrap section first-section" aria-label="Demos and prototypes">${workCards()}</section>
  `],
  ['/pricing', 'Pricing', `Per-task pricing for a fixed-scope paid trial over ${duration}.`, `
    ${intro('Pricing', `We quote engineering projects against an agreed scope and milestones. For a defined internal tool or automation, a paid trial over ${duration} covers the build, testing and handoff for one task.`)}
    <section class="wrap section first-section"><h2>Example starting prices</h2>${taskCards()}<p class="note">These are starting prices in USD. We confirm the fixed price and what it covers in the scope doc after the 15-minute workflow audit.</p><p class="note"><a href="/contact">Book a 15-min workflow audit ↗</a></p></section>
    <section class="wash"><div class="wrap section"><h2>Focused trial schedule</h2>${timeline()}</div></section>
  `],
  ['/about', 'About', 'Meet the technical team behind LambTech consulting and engineering.', `
    ${intro('About LambTech', 'LambTech is a technology consulting and engineering partner for startups and growing businesses. We help teams work through technical decisions and build the systems their work depends on.')}
    <section class="wrap section first-section"><h2>Who&rsquo;s behind it</h2>${team}</section>
  `],
  ['/security', 'Security', 'Current safeguards and planned security controls at LambTech.', `
    ${intro('Security', 'Not SOC 2 or ISO certified.')}
    <section class="wrap section first-section people"><article class="task"><h2>Built today</h2><ul><li>Access scoped to the agreed workflow.</li><li>Human approval before external writes.</li><li>Minimal data collection for the task.</li></ul></article><article class="task"><h2>In design / planned</h2><ul><li>Role-based audit logs.</li><li>Automated encrypted backups.</li><li>Retention controls.</li></ul></article></section>
  `],
  ['/contact', 'Contact', 'Discuss a technical challenge or engineering project with LambTech.', `
    <section class="wrap contact-page"><div><h1>What are you trying to build?</h1><p class="lead">Tell us what you are building or where you are stuck. We will set up a 15-minute introductory call to understand the problem and discuss the next step.</p><p>Prefer email? Write to ${email}.</p></div>
    <form action="/api/early-access" method="post" class="contact-form">
      <label>Name <input name="name" autocomplete="name" maxlength="100" required></label>
      <label>Work email <input name="email" type="email" autocomplete="email" maxlength="254" required></label>
      <label>Company <span class="optional">(optional)</span><input name="firm" autocomplete="organization" maxlength="140"></label>
      <label>What would you like to build or solve?<textarea name="challenge" rows="5" maxlength="2000" required></textarea></label>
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
      <h2>What you share</h2><p>The contact form asks for your name, work email, project description and, optionally, your company. Please avoid sharing customer records or other sensitive information.</p>
      <h2>How we use it</h2><p>We use these details to reply to your inquiry and prepare for an introductory call. Vercel hosts the website. Depending on the configured delivery service, inquiries may be saved in Supabase or sent to Google Sheets and email. The intake uses a coded version of your IP address to limit abuse.</p>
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
    <nav aria-label="Footer navigation">${navLinks()}<a href="/how-it-works">How we work</a><a href="/pricing">Pricing</a></nav></div>
    <div class="footer-bottom"><nav aria-label="Secondary navigation"><a href="/security">Security</a><a href="/careers">Careers</a><a href="/contact#engineering">Need engineers? Talk to us</a><a href="/privacy.html">Privacy</a></nav><small>© 2027 LambTech. All rights reserved.</small></div>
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

const sitemap = [...pages.map(([route]) => route), '/workflow-demos.html'];
fs.writeFileSync(path.join(__dirname, '..', 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map(route => `  <url><loc>${domain}${route}</loc></url>`).join('\n')}
</urlset>
`);
