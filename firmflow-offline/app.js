const $ = (selector) => document.querySelector(selector);
const ui = {
  documentList: $("#document-list"), categoryFilter: $("#category-filter"),
  documentFilter: $("#document-filter"), announcements: $("#announcement-list"),
  announcementForm: $("#announcement-form"), uploadResult: $("#upload-result"),
  uploadStatus: $("#upload-status"), chatLog: $("#chat-log"),
};
const review = "Needs review";
const sampleTitle = "Travel and meal reimbursement policy";
const sampleId = "travel-policy-demo";
const sampleFilename = "travel-policy-scan.png";
const templates = [
  {
    title: "Client onboarding checklist",
    description: "Record the client details, documents received and sign-off.",
    filename: "client-onboarding-checklist.txt",
    type: "text/plain",
    lines: [
      "CLIENT ONBOARDING CHECKLIST",
      "",
      "Client name:",
      "Primary contact:",
      "Engagement owner:",
      "",
      "[ ] Confirm engagement scope and review dates.",
      "[ ] Record the signed engagement letter.",
      "[ ] Record the identification documents received.",
      "[ ] List outstanding documents and who will follow up.",
      "[ ] Record reviewer sign-off and date.",
    ],
  },
  {
    title: "Document collection checklist",
    description: "Track requested records and follow-up dates for an engagement.",
    filename: "document-collection-checklist.csv",
    type: "text/csv",
    lines: [
      "Client,Engagement,Document requested,Period,Owner,Requested on,Due date,Received on,Status,Notes",
      ",,Sales register,,,,,,Pending,",
      ",,Purchase register,,,,,,Pending,",
      ",,Bank statements,,,,,,Pending,",
    ],
  },
  {
    title: "Filing review checklist",
    description: "Record review, approval and acknowledgement for a filing.",
    filename: "filing-review-checklist.txt",
    type: "text/plain",
    lines: [
      "FILING REVIEW CHECKLIST",
      "",
      "Client:",
      "Filing and period:",
      "Due date:",
      "Prepared by:",
      "Reviewed by:",
      "",
      "[ ] Check that supporting records are complete.",
      "[ ] Reconcile the draft against source records.",
      "[ ] Record any issues and their resolution.",
      "[ ] Record reviewer approval.",
      "[ ] Save the filing acknowledgement and submission date.",
    ],
  },
];
const seed = {
  rules: {
    "Firm policies": ["reimbursement", "policy", "receipts"],
    "People and HR": ["casual leave", "leave request", "leave days", "hybrid work", "new hire", "employee induction"],
    "Office operations": ["office hours", "office holiday", "year end break", "visitor pass", "office purchase"],
    "IT and equipment": ["laptop", "asset tag", "it operations", "equipment request"],
    "GST and tax": ["gst", "gstr-1", "tds", "challan"],
    "Client onboarding": ["onboarding", "kyc", "engagement letter"],
    "Invoices and billing": ["invoice", "billing", "payment terms"],
  },
  documents: [
    {
      id: sampleId, title: sampleTitle, category: "Firm policies", scope: "Internal operations",
      owner: "Mira Kulkarni", date: "2026-12-14",
      text: [
        "Travel and meal reimbursement policy",
        "Effective 1 January 2027.",
        "The new meal reimbursement limit is INR 750 per person per day.",
        "The previous meal limit was INR 500 per person per day.",
        "Keep itemized receipts and submit them within 7 days of travel.",
        "Update the expense checklist before the new policy takes effect.",
      ].join("\n"),
    },
    { id: "staff-leave-guide", title: "Staff leave guide", category: "People and HR", scope: "Company-wide", owner: "People Operations", date: "2026-12-14",
      text: "Employees get 8 casual leave days per calendar year. Submit a planned leave request at least two working days in advance. Your team lead approves the request." },
    { id: "hybrid-work-guide", title: "Hybrid work guidelines", category: "People and HR", scope: "Company-wide", owner: "People Operations", date: "2026-12-14",
      text: "The shared office days are Tuesday and Thursday. Staff can work remotely on the other weekdays. Any changes for a client visit should be agreed with the team lead." },
    { id: "office-hours-guide", title: "Pune office hours and visitor access", category: "Office operations", scope: "Pune office", owner: "Office Operations", date: "2026-12-14",
      text: "The Pune office opens at 9:00 am and closes at 6:30 pm, Monday to Friday. Visitors sign in at reception and collect a visitor pass. Staff should share the visitor’s name with reception one working day ahead." },
    { id: "equipment-help", title: "Laptop replacement and IT support", category: "IT and equipment", scope: "Company-wide", owner: "IT Operations", date: "2026-12-14",
      text: "IT Operations approves laptop replacement requests after checking the device. Include the laptop asset tag and a short description of the issue in your request. Loan laptops are available while a device is being repaired." },
    { id: "year-end-calendar", title: "Office holiday calendar", category: "Office operations", scope: "Pune office", owner: "Office Operations", date: "2026-12-14",
      text: "The office reopens on Monday, 4 January 2027 at 9:00 am after the year-end break. Reception is closed from 25 December to 3 January. Check with your team lead for any client coverage during the break." },
    { id: "new-hire-guide", title: "New hire first-week checklist", category: "People and HR", scope: "Company-wide", owner: "People Operations", date: "2026-12-14",
      text: "Bring photo identification to reception on day one. People Operations runs the employee induction at 10:30 am. Your team lead will arrange a buddy and a first-week check-in." },
    { id: "office-purchase-guide", title: "Office purchase approval guide", category: "Office operations", scope: "Company-wide", owner: "Office Operations", date: "2026-12-14",
      text: "Office purchases over INR 5,000 require approval from the operations lead before ordering. Include the item, supplier quote and business reason in your request. Attach the receipt when the purchase is complete." },
    { id: "gst-guide", title: "GST review checklist", category: "GST and tax", scope: "Firm reference", owner: "Mira Kulkarni", date: "2026-12-02", text: "Before filing GSTR-1, match outward supplies against the sales register. Mira reviews the reconciliation and records the filing acknowledgement." },
    { id: "cedarfield-gst", title: "Cedarfield Works · November GST review", category: "GST and tax", scope: "Cedarfield Works", owner: "Rohan Patil", date: "2026-12-11",
      text: "November outward supplies total INR 18,42,600 across 34 sales invoices. Invoice CW-118 is pending review because the sales register and reconciliation differ by INR 12,400. Rohan will send the revised reconciliation to Mira by 16 December." },
    { id: "maplebridge-tds", title: "Maplebridge Retail · TDS working papers", category: "GST and tax", scope: "Maplebridge Retail", owner: "Dev Mehta", date: "2026-12-10",
      text: "The TDS working papers include the vendor deduction register and six payment references. One challan acknowledgement is outstanding. Dev will request a copy from the client’s accounts team by 15 December." },
    { id: "onboarding-guide", title: "Client onboarding checklist", category: "Client onboarding", scope: "Firm reference", owner: "Asha Rao", date: "2026-12-11", text: "Collect the signed engagement letter and complete the KYC checklist before opening a client file." },
    { id: "fernline-intake", title: "Fernline Studio · Onboarding handover", category: "Client onboarding", scope: "Fernline Studio", owner: "Asha Rao", date: "2026-12-09",
      text: "The Fernline Studio onboarding pack contains the signed engagement letter and primary contact details. The November bank statements and signed document checklist are pending from Fernline Studio. Asha will follow up by 17 December." },
    { id: "ridgeway-intake", title: "Ridgeway Components · Engagement brief", category: "Client onboarding", scope: "Ridgeway Components", owner: "Mira Kulkarni", date: "2026-12-07",
      text: "The Ridgeway Components engagement covers monthly close support and a quarterly management review. The client sends the trial balance and bank statements before the monthly review. The firm receives the first pack on 5 January." },
    { id: "billing-guide", title: "December billing notes", category: "Invoices and billing", scope: "Firm reference", owner: "Dev Mehta", date: "2026-12-08", text: "Send approved invoices by the fifth working day. The sample payment terms are 15 days from the invoice date." },
    { id: "maplebridge-invoice", title: "Maplebridge Retail · Invoice FF-2612-014", category: "Invoices and billing", scope: "Maplebridge Retail", owner: "Dev Mehta", date: "2026-12-10",
      text: "Invoice FF-2612-014 covers the November accounts close. The engagement fee is INR 32,000 before applicable tax. The client approved the work on 9 December. Payment is due on 25 December." },
    { id: "northbank-fee", title: "Northbank Supply · Billing handoff", category: "Invoices and billing", scope: "Northbank Supply", owner: "Rohan Patil", date: "2026-12-04",
      text: "Northbank Supply approved the reconciliations on 3 December. The draft invoice includes 11 hours of review and is awaiting partner approval. The team will attach the approved time summary to the invoice." },
    { id: "handover-policy", title: "December office handover", category: "Firm policies", scope: "Internal operations", owner: "Mira Kulkarni", date: "2026-12-09",
      text: "Complete the December handover by 23 December at 4 pm. Put the client owner, status, next action and supporting document link in each handover note. Asha will consolidate exceptions for partner review." },
    { id: "document-naming", title: "Client file naming and review policy", category: "Firm policies", scope: "Internal operations", owner: "Asha Rao", date: "2026-12-03",
      text: "Name client files using the client name, document type and reporting period. Upload statements and receipts to the client workspace. Flag unclear scans for manual review before they enter the final client pack." },
  ],
  announcements: [
    { id: "checklist-update", title: "Updated client onboarding checklist", body: "Use the new checklist for all upcoming client engagements. Review the document and add any follow-up to My tasks.", source: "onboarding-guide", pinned: true, author: "Asha Rao", date: "2026-12-11" },
    { id: "december-handover", title: "December work handover due 23 December", body: "Add an owner and a next step to every active client engagement by 4 pm on 23 December. Asha will review anything waiting on a client response.", source: "handover-policy", pinned: false, author: "Mira Kulkarni", date: "2026-12-09" },
    { id: "december-billing-check", title: "Review drafts for the December billing run", body: "Confirm client sign-off and the approved fee before passing draft invoices to Dev. Add any missing approval as a follow-up.", source: "billing-guide", pinned: false, author: "Dev Mehta", date: "2026-12-08" },
    { id: "client-file-naming", title: "Use the new client file naming format", body: "Include the client name, document type and reporting period in each uploaded file. Review the linked examples before your next upload.", source: "document-naming", pinned: false, author: "Asha Rao", date: "2026-12-03" },
  ],
  tasks: [
    { id: "gst-task", title: "Review Cedarfield Works’ GST return", done: false, due: "2026-12-16", client: "Cedarfield Works" },
    { id: "tds-task", title: "Follow up on the missing TDS acknowledgement", done: false, due: "2026-12-15", client: "Maplebridge Retail" },
    { id: "fernline-task", title: "Request November bank statements", done: false, due: "2026-12-17", client: "Fernline Studio", source: "checklist-update" },
    { id: "ridgeway-task", title: "Confirm the first monthly close pack", done: false, due: "2026-12-18", client: "Ridgeway Components" },
    { id: "handover-task", title: "List active clients in the December handover", done: false, due: "2026-12-23", client: "Internal operations", source: "december-handover" },
    { id: "invoice-task", title: "Confirm Maplebridge’s agreed fee", done: true, due: "2026-12-09", client: "Maplebridge Retail", source: "december-billing-check" },
  ],
};
const dataVersion = 4;
let state;
let role = sessionStorage.getItem("firmflow-demo-role") === "admin" ? "admin" : "staff";
const database = new Promise((resolve, reject) => {
  const request = indexedDB.open("firmflow-offline", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("workspace");
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function load() {
  const db = await database;
  return new Promise((resolve, reject) => {
    const request = db.transaction("workspace").objectStore("workspace").get("demo");
    request.onsuccess = () => resolve(request.result || structuredClone(seed));
    request.onerror = () => reject(request.error);
  });
}

async function save() {
  const db = await database;
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("workspace", "readwrite");
    transaction.objectStore("workspace").put(state, "demo");
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error);
  }).catch(() => {
    $("#workspace-status").classList.remove("sr");
    $("#workspace-status").textContent = "Changes could not be saved to this browser. Keep this tab open to continue the walkthrough.";
  });
}

function node(tag, text = "", className = "") {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

const dayFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });

function formatDay(date) {
  return dayFormat.format(new Date(`${date}T00:00:00Z`));
}

function today() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function link(label, href, className) {
  const anchor = node("a", label, className);
  anchor.href = href;
  return anchor;
}

function button(label, action) {
  const control = node("button", label, "secondary");
  control.type = "button";
  control.addEventListener("click", action);
  return control;
}

function optionList(select, values, initial) {
  const previous = select.value;
  select.replaceChildren(...values.map(([id, label]) => new Option(label, id)));
  select.value = values.some(([id]) => id === previous) ? previous : initial;
}

function categories() {
  return [...Object.keys(state.rules), review];
}

function words(text) {
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
}

function classify(title, text) {
  const content = ` ${words(`${title} ${text}`).join(" ")} `;
  const ranked = Object.entries(state.rules).map(([category, keywords]) => [
    category,
    keywords.filter((keyword) => content.includes(` ${words(keyword).join(" ")} `)).length,
  ]).sort((a, b) => b[1] - a[1]);
  return ranked[0][1] > ranked[1][1] ? ranked[0][0] : review;
}

function isSample(record) {
  return record.id === sampleId || (record.title === sampleTitle && record.original?.name === sampleFilename);
}

async function fileDocument(title, text, original, existing) {
  const record = { ...(existing || { id: crypto.randomUUID() }), title, text, category: classify(title, text), original, date: today() };
  if (existing) state.documents[state.documents.indexOf(existing)] = record;
  else state.documents.unshift(record);
  await save();
  render();
  return record;
}

async function scan(file, title = file?.name.replace(/\.[^.]+$/, ""), existing) {
  if (!file) throw new Error("Choose a file first.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Choose a smaller file (up to 8 MB).");
  let text;
  if (/\.(txt|csv)$/i.test(file.name)) {
    text = await file.text();
  } else {
    if (!/\.(png|jpe?g|webp)$/i.test(file.name)) throw new Error("Choose a PNG, JPG, WebP, TXT or CSV file.");
    const image = await createImageBitmap(file).catch(() => { throw new Error("This image could not be opened."); });
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 2400 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    const png = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("This image could not be prepared for OCR.");
    const response = await fetch("/ocr", { method: "POST", headers: { "Content-Type": "image/png" }, body: png });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    text = result.text;
  }
  if (!text.trim()) throw new Error("No readable text was found. Try a clearer scan or use pasted text.");
  if (text.length > 40000) throw new Error("Choose a document with up to 40,000 characters.");
  return fileDocument(title, text.trim(), file, existing);
}

function showUpload(record) {
  const card = node("article", "", "card");
  const actions = node("div", "", "inline");
  actions.append(link("Open filed document", `#firmflow-templates/${record.id}`), draftButton(record));
  card.append(node("h2", record.title), node("p", `Filed under ${record.category}`), node("p", record.text, "record-body"), actions);
  ui.uploadResult.replaceChildren(card);
}

async function runUpload(control, action) {
  control.disabled = true;
  ui.uploadStatus.textContent = "Reading and classifying the document…";
  try {
    showUpload(await action());
    ui.uploadStatus.textContent = "Document filed.";
  } catch (error) {
    ui.uploadStatus.textContent = error.message;
  } finally {
    control.disabled = false;
  }
}

function draftButton(record) {
  const control = button("Draft announcement", () => draftAnnouncement(record));
  control.setAttribute("data-announcement-admin", "");
  control.hidden = role !== "admin";
  return control;
}

function draftAnnouncement(record) {
  if (role !== "admin") return;
  const form = ui.announcementForm;
  form.elements.title.value = record.title.slice(0, 90);
  const lines = record.text.split("\n").filter((line) => /^(Effective |The new |Keep )/i.test(line));
  form.elements.body.value = (lines.join(" ") || `Please review the update in ${record.title}.`).slice(0, 700);
  form.elements.source.value = record.id;
  form.elements.pinned.checked = true;
  $("#announcement-compose").open = true;
  location.hash = "announcements";
}

async function addTask(title, source) {
  state.tasks.unshift({ id: crypto.randomUUID(), title, source, done: false });
  await save();
  render();
}

function renderTasks() {
  $("#tasks").replaceChildren(...state.tasks.map((task) => {
    const row = node("div", "", `task${task.done ? " completed" : ""}`);
    const label = node("label", "", "check");
    const checkbox = node("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", async () => {
      task.done = checkbox.checked;
      await save();
      renderTasks();
      renderMetrics();
      document.getElementById(`task-${task.id}`)?.focus();
    });
    checkbox.id = `task-${task.id}`;
    const copy = node("span");
    copy.append(node("strong", task.title));
    const context = [task.client, task.due ? `Due ${formatDay(task.due)}` : ""].filter(Boolean);
    if (context.length) copy.append(node("small", context.join(" · "), "record-meta"));
    label.append(checkbox, copy);
    row.append(label);
    if (task.source) row.append(link("View announcement", `#announcements/${task.source}`));
    return row;
  }));
}

function renderMetrics() {
  const metrics = [
    ["Filed documents", state.documents.length, "#firmflow-templates"],
    ["Firm updates", state.announcements.length, "#announcements"],
    ["Open personal tasks", state.tasks.filter((task) => !task.done).length, null],
  ];
  $("#metrics").replaceChildren(...metrics.map(([label, value, href]) => {
    const card = node("div");
    card.append(node("strong", String(value)), href ? link(label, href) : node("span", label));
    return card;
  }));
}

function renderAnnouncements() {
  const pinned = state.announcements.find((item) => item.pinned);
  $("#banner").replaceChildren(node("span", pinned.title), link("View update", `#announcements/${pinned.id}`));
  const latest = state.announcements[0];
  $("#latest-update").replaceChildren(
    link(latest.title, `#announcements/${latest.id}`),
    node("p", latest.body),
  );
  optionList(ui.announcementForm.elements.source, [["", "Choose a document (optional)"], ...state.documents.map(({ id, title }) => [id, title])], "");
  ui.announcements.replaceChildren(...state.announcements.map((item) => {
    const card = node("article", "", "card announcement");
    card.id = `announcement-${item.id}`;
    card.append(node("h2", item.title));
    const attribution = [item.author, item.date ? formatDay(item.date) : ""].filter(Boolean);
    if (attribution.length) card.append(node("small", attribution.join(" · "), "record-meta"));
    card.append(node("p", item.body));
    if (item.source) card.append(link("Open source document", `#firmflow-templates/${item.source}`));
    const form = node("form", "", "inline");
    const input = node("input");
    input.placeholder = "Add a follow-up for yourself";
    input.setAttribute("aria-label", `Personal task for ${item.title}`);
    input.maxLength = 150;
    input.required = true;
    form.append(input, node("button", "Add to My tasks"));
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!input.value.trim()) return;
      await addTask(input.value.trim(), item.id);
      location.hash = "firmflow-dashboard";
    });
    card.append(form);
    return card;
  }));
}

function download(file) {
  const url = URL.createObjectURL(file);
  const anchor = link("Download", url);
  anchor.download = file.name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderDocuments(selected = location.hash.split("/")[1]) {
  const query = ui.documentFilter.value.trim().toLowerCase();
  const category = ui.categoryFilter.value;
  const records = state.documents.filter((document) =>
    document.id === selected || ((!category || category === document.category) &&
    `${document.title} ${document.scope || ""} ${document.original?.name || ""} ${document.text}`.toLowerCase().includes(query))
  ).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  $("#document-count").textContent = `${records.length} of ${state.documents.length} filed documents`;
  ui.documentList.replaceChildren(...records.map((record) => {
    const card = node("article", "", record.id === selected ? "card current" : "card");
    card.id = `document-${record.id}`;
    const head = node("div", "", "record-head");
    const description = node("div");
    description.append(node("h2", record.title));
    const context = [record.scope, record.owner, record.date ? formatDay(record.date) : ""].filter(Boolean);
    if (context.length) description.append(node("small", context.join(" · "), "record-meta"));
    head.append(description, node("span", record.category, "tag"));
    const details = node("details");
    details.open = record.id === selected;
    details.append(node("summary", "View document text"), node("p", record.text, "record-body"));
    const label = node("label", "Category");
    const select = node("select");
    select.append(...categories().map((name) => new Option(name, name, false, name === record.category)));
    select.addEventListener("change", async () => {
      record.category = select.value;
      await save();
      head.querySelector(".tag").textContent = record.category;
      if (ui.categoryFilter.value && ui.categoryFilter.value !== record.category) renderDocuments();
    });
    label.append(select);
    const actions = node("div", "", "record-head");
    actions.append(label, draftButton(record));
    if (record.original) {
      actions.append(button("Download original", () => download(record.original)));
    } else if (record.id === sampleId) {
      const original = link("Download original", "/sample.png", "button secondary");
      original.download = sampleFilename;
      actions.append(original);
    } else {
      actions.append(button("Download text", () => download(new File(
        [`${record.title}\r\n\r\n${record.text}\r\n`], `${record.id}.txt`, { type: "text/plain" },
      ))));
    }
    details.append(actions);
    card.append(head, details);
    return card;
  }));
  if (!records.length) ui.documentList.append(node("p", "No documents match these filters.", "card"));
}

function render() {
  renderMetrics();
  renderTasks();
  renderAnnouncements();
  optionList(ui.categoryFilter, [["", "All categories"], ...categories().map((category) => [category, category])], "");
  renderDocuments();
}

function route() {
  const [page, id] = location.hash.slice(1).split("/");
  const legacyRoutes = {
    overview: "firmflow-dashboard", documents: "firmflow-templates",
    upload: "firmflow-templates/upload", assistant: "firmflow-lookup",
  };
  if (Object.hasOwn(legacyRoutes, page)) {
    location.replace(`#${legacyRoutes[page]}${id ? `/${id}` : ""}`);
    return;
  }
  if (page === "firmflow-templates") {
    renderDocuments(id);
    if (id === "upload" || id === "templates") {
      const section = document.getElementById(`document-${id}`);
      section.open = true;
      section.scrollIntoView({ block: "nearest" });
    } else if (id) {
      document.getElementById(`document-${id}`)?.scrollIntoView({ block: "start" });
    }
  }
  if (page === "firmflow-lookup" && id === "documents") $("#assistant-examples").open = true;
  if (page === "announcements" && id) document.getElementById(`announcement-${id}`)?.scrollIntoView({ block: "start" });
}

const stopWords = new Set("a an and are about can did do does for how i in is it me of on the to us what when where which who with you s show find list file files document documents mention mentions".split(" "));

function answer(question) {
  const queryWords = words(question);
  const phrase = ` ${queryWords.join(" ")} `;
  const terms = [...new Set(queryWords.filter((word) => !stopWords.has(word)))];
  if (!terms.length) return message("Ask about a document by name, client, category or a phrase from the text.");
  const hits = (text) => {
    const tokens = new Set(words(text));
    return terms.filter((term) => tokens.has(term)).length;
  };
  const matches = state.documents.map((record) => {
    const metadata = [record.category, record.scope, record.owner, record.original?.name, record.id === sampleId ? sampleFilename : ""].filter(Boolean).join(" ");
    const titleWords = words(record.title);
    const titleMatch = titleWords.length > 0 && phrase.includes(` ${titleWords.join(" ")} `);
    const fragments = record.text.split(/\n|(?<=[.!?])\s+/).map((line) => line.trim()).filter(Boolean);
    const passage = fragments.reduce((best, line) => {
      const count = hits(line);
      const score = count ? 4 * count + (/\d/.test(line) ? 0.25 : 0) : 0;
      return score > best.score ? { line, score } : best;
    }, { line: "", score: 0 });
    return { record, line: passage.line, score: passage.score + 2 * hits(record.title) + hits(metadata) + (titleMatch ? 10 : 0) };
  }).filter((match) => match.score).sort((a, b) => b.score - a.score);
  const best = matches[0];
  if (!best) return message("I couldn’t find that in the filed documents. Try the client, file name or another phrase, or add the document in Documents.");
  const related = matches.slice(1, 4).filter((match) => match.score >= Math.max(2, best.score * 0.55));
  const excerpt = best.line.length > 550 ? `${best.line.slice(0, 550).trimEnd()}…` : best.line;
  message(excerpt || `I found ${best.record.title} in ${best.record.category}.`, false, [best.record, ...related.map((match) => match.record)]);
}

function message(text, mine = false, sources = []) {
  const bubble = node("div", "", `message${mine ? " mine" : ""}`);
  bubble.append(node("p", text));
  for (const source of sources) bubble.append(link(source.title, `#firmflow-templates/${source.id}`));
  ui.chatLog.append(bubble);
  ui.chatLog.scrollTop = ui.chatLog.scrollHeight;
}

function connect() {
  window.addEventListener("hashchange", route);
  const roleSelect = $("#demo-role");
  function showRole() {
    roleSelect.value = role;
    document.querySelectorAll("[data-announcement-admin]").forEach((element) => {
      element.hidden = role !== "admin";
    });
  }
  showRole();
  roleSelect.addEventListener("change", () => {
    role = roleSelect.value;
    sessionStorage.setItem("firmflow-demo-role", role);
    if (role !== "admin") {
      $("#announcement-compose").open = false;
      ui.announcementForm.reset();
    }
    showRole();
  });
  document.querySelectorAll(".document-actions a").forEach((anchor) => {
    anchor.addEventListener("click", () => { if (location.hash === anchor.hash) route(); });
  });
  $("#template-list").replaceChildren(...templates.map(({ title, description, filename, type, lines }) => {
    const row = node("div", "", "template-row");
    const copy = node("div");
    copy.append(node("strong", title), node("p", description));
    const format = filename.split(".").at(-1).toUpperCase();
    const control = button(`Download ${format}`, () => download(new File([`${lines.join("\r\n")}\r\n`], filename, { type })));
    control.setAttribute("aria-label", `Download ${title} (${format})`);
    row.append(copy, control);
    return row;
  }));
  $("#task-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const title = form.elements.title.value.trim();
    if (!title) return;
    await addTask(title);
    form.reset();
  });
  ui.documentFilter.addEventListener("input", () => renderDocuments(""));
  ui.categoryFilter.addEventListener("change", () => renderDocuments(""));
  $("#rules").replaceChildren(...Object.entries(state.rules).map(([category, keywords]) => {
    const label = node("label", category);
    const input = node("input");
    input.name = category;
    input.value = keywords.join(", ");
    label.append(input);
    return label;
  }));
  $("#rules-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    for (const [category, value] of new FormData(event.currentTarget)) {
      state.rules[category] = [...new Set(value.split(",").map((word) => words(word).join(" ")).filter(Boolean))];
    }
    await save();
    $("#rules-status").textContent = "Rules saved for new uploads.";
  });
  $("#upload-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    runUpload(event.submitter, () => scan(form.elements.file.files[0]));
  });
  $("#sample-button").addEventListener("click", (event) => runUpload(event.currentTarget, async () => {
    const response = await fetch("/sample.png");
    if (!response.ok) throw new Error("The sample image could not be loaded.");
    const file = new File([await response.blob()], sampleFilename, { type: "image/png" });
    return scan(file, sampleTitle, state.documents.find(isSample));
  }));
  $("#paste-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const title = form.elements.title.value.trim();
    const text = form.elements.text.value.trim();
    if (!title || !text) return;
    runUpload(event.submitter, () => fileDocument(title, text));
  });
  ui.announcementForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (role !== "admin") return;
    const form = event.currentTarget;
    const { title, body, source, pinned } = form.elements;
    if (!title.value.trim() || !body.value.trim()) return;
    state.announcements.unshift({
      id: crypto.randomUUID(), title: title.value.trim(), body: body.value.trim(),
      source: source.value, pinned: pinned.checked, author: "Mira Kulkarni", date: today(),
    });
    form.reset();
    await save();
    render();
  });
  document.querySelectorAll("[data-sample-question]").forEach((control) => {
    control.addEventListener("click", () => {
      message(control.textContent, true);
      answer(control.textContent);
    });
  });
  $("#chat-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const file = form.elements.file.files[0];
    const question = form.elements.question.value.trim();
    if (!file && !question) return;
    message([question, file?.name].filter(Boolean).join("\n"), true);
    form.reset();
    if (!file) {
      if (/^(please\s+)?(scan|ocr|upload)( and file)? (this|the attachment)[.!]?$/i.test(question)) message("Attach a scan below and I’ll read and file it.");
      else answer(question);
      return;
    }
    const send = event.submitter || form.querySelector("button");
    send.disabled = true;
    message("Reading the attachment on this laptop…");
    try {
      const record = await scan(file);
      message(`Filed under ${record.category}.`, false, [record]);
    } catch (error) {
      message(error.message);
    } finally {
      send.disabled = false;
    }
  });
}

load().then(async (workspace) => {
  state = workspace;
  if ((state.dataVersion || 0) < dataVersion) {
    state.rules = { ...seed.rules, ...state.rules };
    for (const collection of ["documents", "announcements", "tasks"]) {
      const defaults = new Map(seed[collection].map((record) => [record.id, record]));
      if (collection === "documents" && state.documents.some((record) => record.id !== sampleId && isSample(record))) {
        defaults.delete(sampleId);
      }
      state[collection] = state[collection].map((record) => {
        const initial = defaults.get(record.id);
        defaults.delete(record.id);
        return { ...initial, ...record };
      });
      state[collection].push(...defaults.values());
    }
    state.dataVersion = dataVersion;
    await save();
  }
  render();
  connect();
  route();
}).catch((error) => {
  console.error(error);
  $("#workspace-status").classList.remove("sr");
  $("#workspace-status").textContent = "The local workspace could not open. Open the demo in a browser with local storage enabled.";
});
