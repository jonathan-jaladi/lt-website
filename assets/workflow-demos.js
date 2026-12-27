const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const option = (label, options) => ({ label, options });
const record = (title, detail) => ({ title, detail });
const report = (summary, rows, note = "") => ({ summary, rows, note });

const missingDocuments = "https://www.reddit.com/r/Accounting/comments/1vi9i74/solutions_for_monthly_client_document_and_task/";
const scannedDocuments = "https://www.reddit.com/r/Accounting/comments/1pjz6am/";
const manualReporting = "https://www.linkedin.com/posts/christienlouviere_asked-a-finance-manager-at-a-4-person-operations-activity-7470145117170061313-Cb4V";
const payoutDiscussion = "https://community.shopify.com/t/how-do-you-reconcile-shopify-payouts-to-bank-deposits-when-refunds-land-in-the-next-payout/738068";
const propertyDiscussion = "https://www.reddit.com/r/RealEstateTechnology/comments/1vqf3ld/replacing_manual_real_estate_lead_followup_with_al/";

const workflows = [
  {
    id: "match-payments", category: "Payments & logistics", menu: "Match payouts",
    title: "Explain the gap between sales and deposits.",
    problem: "A bank deposit can include fees and refunds from earlier sales. Comparing it to one day's sales can make a correct deposit look wrong.",
    insight: "Match by payout reference and explain deductions before flagging a difference.",
    source: ["Merchant discussion", payoutDiscussion],
    inputs: {
      deposit: option("Bank entry for payout P-104", { match: "₹9,550 deposited", short: "₹9,350 deposited", pending: "Deposit not received" }),
      refund: option("Earlier refund", { included: "Settled in P-104", next: "Settles in next payout" }),
    },
    run: "Match payout",
    evaluate({ deposit, refund }) {
      const gross = 10500, fee = 350, deducted = refund === "included" ? 600 : 0;
      const expected = gross - fee - deducted;
      const actual = { match: 9550, short: 9350, pending: null }[deposit];
      const variance = actual === null ? null : actual - expected;
      const summary = actual === null ? "Deposit pending" : variance === 0 ? "Payout matched" : `${money.format(Math.abs(variance))} difference to review`;
      return report(summary, [
        record("Payout P-104", `${money.format(gross)} in sales less ${money.format(fee)} in fees and ${money.format(deducted)} in refunds.`),
        record("Expected net deposit", money.format(expected)),
        record("Bank entry", actual === null ? "No bank entry available." : money.format(actual)),
      ], refund === "next" ? "The ₹600 refund stays with the next payout." : "The ₹600 refund came from an earlier order.");
    },
  },
  {
    id: "sync-records", category: "Integrations", menu: "Sync records",
    title: "Update two tools without overwriting good data.",
    problem: "A shared spreadsheet and a company record can disagree. The newest edit is not always from the right team.",
    insight: "Assign ownership by field and hold unverified overrides for review.",
    source: ["Operations discussion", "https://www.linkedin.com/posts/miketrampetti_operations-smallbusiness-processimprovement-activity-7481346564335030272-6VyY"],
    inputs: {
      change: option("Incoming spreadsheet change", { phone: "New contact number", terms: "Billing terms changed to 60 days" }),
      verified: option("Checked by Finance?", { no: "No", yes: "Yes" }),
    },
    run: "Compare records",
    evaluate({ change, verified }) {
      const billing = change === "terms";
      const hold = billing && verified === "no";
      return report(hold ? "Change held for review" : "Update ready to apply", [
        record("Record", "Juniper Studio · J-017"),
        record(billing ? "Billing terms · Finance owns this field" : "Contact number · Operations owns this field",
          billing ? "Company record: 30 days. Spreadsheet: 60 days." : "Company record: ending 0140. Spreadsheet: ending 0176."),
        record("Resulting value", billing ? (hold ? "30 days, unchanged" : "60 days") : "Number ending 0176"),
      ]);
    },
  },
  {
    id: "reports", category: "Reporting", menu: "Build a weekly report",
    title: "Build the Monday report and show gaps.",
    problem: "The same report has to be rebuilt from several tools every week. A missing export can make a blank figure look like zero.",
    insight: "Show the input period and hold the report when a required source is missing.",
    source: ["Weekly reporting discussion", manualReporting],
    inputs: {
      week: option("Period", { current: "This week", previous: "Last week" }),
      shipment: option("Warehouse export", { available: "Available", missing: "Missing" }),
    },
    run: "Generate report",
    evaluate({ week, shipment }) {
      const [orders, shipped, returns] = week === "current" ? [126, 110, 8] : [118, 102, 6];
      return report(shipment === "missing" ? "Partial report · save as draft" : "Weekly report ready to review", [
        record("Orders received", `${orders} · Orders export`),
        record("Orders shipped", shipment === "missing" ? "Unavailable · Warehouse export missing" : `${shipped} · Warehouse export`),
        record("Returns logged", `${returns} · Returns register`),
        record("Share with", shipment === "missing" ? "Hold the team email until the warehouse file arrives." : "Operations team · preview only"),
      ]);
    },
  },
  {
    id: "site-visits", category: "Property & appointments", menu: "Route inquiries",
    title: "Spot a duplicate before an agent follows up.",
    problem: "The same person can inquire through a listing site and a website form. Two separate records can lead to two calls for one visit.",
    insight: "Check identity and property together. Keep different property inquiries separate.",
    source: ["Property workflow discussion", propertyDiscussion],
    additionalSource: ["Meta lead intake guidance", "https://secure.facebook.com/business/ads/ad-objectives/lead-generation/lead-ads-with-messaging"],
    inputs: {
      phone: option("Contact number", { same: "Matches existing lead", new: "New number" }),
      property: option("Property", { same: "Cedar Court", new: "Maple Square" }),
      time: option("Requested visit", { morning: "Saturday, 10 am", afternoon: "Saturday, 3 pm" }),
    },
    run: "Route inquiry",
    evaluate({ phone, property, time }) {
      const duplicate = phone === "same" && property === "same";
      return report(duplicate ? "Merge with existing inquiry" : "Create a new property inquiry", [
        record("Assignment", property === "same" ? "Anaya · Cedar Court" : "Ravi · Maple Square"),
        record("Requested time", time === "morning" ? "Saturday, 10 am" : "Saturday, 3 pm"),
        record("Next step", duplicate ? "Add the new request to the existing thread and draft one reply." : "Check agent availability and draft a confirmation."),
      ]);
    },
  },
  {
    id: "document-intake", category: "Accounting & compliance", menu: "Check client documents",
    title: "Find the missing file before review starts.",
    problem: "A client sends three attachments, but two are copies. The accountant still needs the right statement before closing the month.",
    insight: "Check which documents were expected and keep reminders specific to what is missing.",
    source: ["Accounting practice discussion", missingDocuments],
    inputs: {
      bank: option("Bank statement attachment", { current: "November statement", old: "October statement" }),
      receipts: option("Expense receipts", { yes: "Attached", no: "Missing" }),
    },
    run: "Check checklist",
    evaluate({ bank, receipts }) {
      const missing = [bank === "old" && "November statement", receipts === "no" && "expense receipts"].filter(Boolean);
      return report(missing.length ? `${missing.length} item${missing.length === 1 ? "" : "s"} still needed` : "Checklist complete · ready for review", [
        record("Sales register", "Received · duplicate attachment skipped"),
        record("November bank statement", bank === "old" ? "Waiting · October file received instead" : "Received"),
        record("Expense receipts", receipts === "yes" ? "Received" : "Waiting"),
      ], missing.length ? `Reminder draft: Please send ${missing.join(" and ")} for the November close.` : "Ready to hand off to the reviewer.");
    },
  },
  {
    id: "document-search", category: "Document search", menu: "Find an answer",
    title: "Get the answer and the page it came from.",
    problem: "A scanned file can be searchable and still leave doubts about what the original page actually says.",
    insight: "Show the page evidence and leave unsupported questions open for review.",
    source: ["Scanned document discussion", scannedDocuments],
    inputs: {
      question: option("Sample question", { renewal: "When does the lease renew?", notice: "What is the notice period?", owner: "Who signed for the tenant?" }),
    },
    run: "Look up answer",
    evaluate({ question }) {
      const evidence = {
        renewal: ["1 July 2027", "Lease agreement · page 2", "The initial term ends on 30 June 2027 and renews on 1 July 2027."],
        notice: ["60 days", "Lease agreement · page 4", "Either party must give at least 60 days' written notice before the end of the term."],
      }[question];
      if (!evidence) return report("No supported answer", [record("Signature page missing", "The sample set contains pages 1–4. Ask for the signed copy.")]);
      return report(evidence[0], [record("Source", evidence[1]), record("Passage from sample file", evidence[2])]);
    },
  },
  {
    id: "review-scans", category: "Scan & image review", menu: "Review a scan",
    title: "Catch a bad read before it reaches the ledger.",
    problem: "Amounts read from scanned statements can look plausible even when a digit was missed.",
    insight: "Combine readability checks with a balance check. Hold rows that fail either check.",
    source: ["Scanner and reconciliation discussion", scannedDocuments],
    inputs: {
      scan: option("Sample extraction", { clear: "Clear scan · debit read as ₹1,250", blurred: "Blurred scan · debit read as ₹1,250", mismatch: "Clear scan · debit read as ₹12,500" }),
    },
    run: "Validate extraction",
    evaluate({ scan }) {
      const debit = scan === "mismatch" ? 12500 : 1250;
      const expected = 20000 - debit;
      const printed = 18750;
      const hold = scan === "blurred" || expected !== printed;
      return report(hold ? "Hold for manual verification" : "Checks passed · confirm before posting", [
        record("Readability", scan === "blurred" ? "Debit digits are hard to read." : "Debit digits are clear."),
        record("Expected closing amount", money.format(expected)),
        record("Closing amount printed on page", money.format(printed)),
      ], hold ? "Open statement page 3 and verify the debit. Keep this row out of the draft ledger." : "The sample row can be added after approval.");
    },
  },
  {
    id: "handoff", category: "Internal tools", menu: "Hand off work",
    title: "Send a job to the right reviewer.",
    problem: "Work can look finished in the task list while review or supporting evidence is still missing.",
    insight: "Make the next owner and any blocker visible before the job moves forward.",
    source: ["Bookkeeping practice discussion", "https://www.reddit.com/r/Bookkeeping/comments/1vi9jzd/solutions_for_monthly_client_document_and_task/"],
    inputs: {
      evidence: option("Supporting files", { complete: "All attached", missing: "Statement missing" }),
      review: option("Reviewer decision", { pending: "Waiting for review", changes: "Request changes", approved: "Approved" }),
    },
    run: "Check next step",
    evaluate({ evidence, review }) {
      const next = {
        pending: ["Ready for review", "Mira · reviewer", "Check the reconciled totals and approve or request changes."],
        changes: ["Changes requested", "Dev · preparer", "Address the review notes and submit again."],
        approved: ["Ready for billing", "Asha · billing", "Prepare a draft invoice against the agreed fee."],
      };
      const [summary, owner, action] = evidence === "missing"
        ? ["Blocked · statement missing", "Dev · preparer", "Attach the statement before sending for review."]
        : next[review];
      return report(summary, [record("Job", "FirmFlow sample · November close"), record("Next owner", owner), record("Action", action)]);
    },
  },
];

const list = document.querySelector("#workflow-list");
const form = document.querySelector("#workflow-form");
const elements = Object.fromEntries(
  ["workflow-category", "workflow-title", "workflow-problem", "workflow-inputs", "workflow-run", "workflow-insight", "result-summary", "workflow-output"]
    .map((id) => [id, document.getElementById(id)]),
);

function node(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

const links = workflows.map((workflow) => {
  const link = node("a", workflow.menu);
  link.href = `#${workflow.id}`;
  return link;
});
list.append(...links);

let active;
function showWorkflow() {
  const workflow = workflows.find(({ id }) => location.hash.slice(1) === id) || workflows[0];
  if (workflow === active) return;
  const moveFocus = Boolean(active);
  active = workflow;
  links.forEach((link, index) => {
    if (workflows[index] === workflow) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });

  elements["workflow-category"].textContent = workflow.category;
  elements["workflow-title"].textContent = workflow.title;
  elements["workflow-problem"].textContent = workflow.problem;
  elements["workflow-run"].textContent = workflow.run;
  const fields = Object.entries(workflow.inputs).map(([name, { label, options }]) => {
    const labelElement = node("label", label);
    labelElement.className = "field";
    const select = document.createElement("select");
    select.name = name;
    select.append(...Object.entries(options).map(([value, text]) => new Option(text, value)));
    labelElement.append(select);
    return labelElement;
  });
  elements["workflow-inputs"].replaceChildren(...fields);

  const [label, url] = workflow.source;
  const source = node("a", label);
  source.href = url;
  elements["workflow-insight"].replaceChildren(`${workflow.insight} `, source);
  if (workflow.additionalSource) {
    const [otherLabel, otherUrl] = workflow.additionalSource;
    const otherSource = node("a", otherLabel);
    otherSource.href = otherUrl;
    elements["workflow-insight"].append(" · ", otherSource);
  }
  resetOutput();
  if (moveFocus) elements["workflow-title"].focus();
}

function resetOutput() {
  elements["result-summary"].textContent = "Run the workflow to see what it would do.";
  elements["workflow-output"].replaceChildren();
}

form.addEventListener("change", resetOutput);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const { summary, rows, note } = active.evaluate(Object.fromEntries(new FormData(form)));
  const details = document.createElement("ul");
  details.className = "output-list";
  details.append(...rows.map(({ title, detail }) => {
    const row = document.createElement("li");
    row.append(node("strong", title), node("span", detail));
    return row;
  }));
  elements["workflow-output"].replaceChildren(details);
  if (note) {
    const paragraph = node("p", note);
    paragraph.className = "output-note";
    elements["workflow-output"].append(paragraph);
  }
  elements["result-summary"].textContent = summary;
});
window.addEventListener("hashchange", showWorkflow);
showWorkflow();
