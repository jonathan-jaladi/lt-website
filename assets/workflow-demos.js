const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const option = (label, options) => ({ label, options });
const number = (label, value, max) => ({ label, value, max });
const record = (title, detail) => ({ title, detail });
const report = (summary, rows, note = "") => ({ summary, rows, note });

const missingDocuments = "https://www.reddit.com/r/Accounting/comments/1vi9i74/solutions_for_monthly_client_document_and_task/";
const scannedDocuments = "https://www.reddit.com/r/Accounting/comments/1pjz6am/";
const manualReporting = "https://www.linkedin.com/posts/christienlouviere_asked-a-finance-manager-at-a-4-person-operations-activity-7470145117170061313-Cb4V";
const payoutDiscussion = "https://community.shopify.com/t/how-do-you-reconcile-shopify-payouts-to-bank-deposits-when-refunds-land-in-the-next-payout/738068";
const propertyDiscussion = "https://www.reddit.com/r/RealEstateTechnology/comments/1vqf3ld/replacing_manual_real_estate_lead_followup_with_al/";

const assistantRecords = [
  {
    prompts: /\b(renew|renews|renewal)\b/i,
    answer: "The Cedar Court lease renews on 1 July 2027.",
    source: "Cedar Court lease, p. 2",
    evidence: "The initial term ends on 30 June 2027 and renews on 1 July 2027.",
  },
  {
    prompts: /\b(notice|termination)\b/i,
    answer: "Either party must give at least 60 days' written notice.",
    source: "Cedar Court lease, p. 4",
    evidence: "Either party must give at least 60 days' written notice before the end of the term.",
  },
  {
    prompts: /\b(payout|deposit|p-104|settlement)\b/i,
    answer: "Payout P-104 matched the sample bank deposit of ₹9,550 after fees and a refund.",
    source: "Payout P-104 and bank ledger",
    evidence: "Sales ₹10,500; fees ₹350; prior-order refund ₹600; bank deposit ₹9,550.",
  },
  {
    prompts: /\b(missing|statement|documents|november|close)\b/i,
    answer: "The November close is waiting for Juniper Studio's November bank statement.",
    source: "Juniper Studio, November close checklist",
    evidence: "Sales register: received. Expense receipts: received. November bank statement: waiting.",
  },
  {
    prompts: /\b(visit|showing|appointment)\b/i,
    answer: "Anaya is assigned to the Cedar Court visit request for Saturday at 10 am. The slot is awaiting confirmation.",
    source: "Cedar Court inquiry CC-024",
    evidence: "Assigned to Anaya. Requested slot Saturday, 10 am. Booking status: pending.",
  },
];

const workflows = [
  {
    id: "assistant", category: "AI assistant demo", menu: "Ask the demo assistant",
    title: "Get answers you can check.",
    problem: "Ask a question about the sample workspace. The assistant shows the record it used and says when it cannot find an answer.",
    insight: "This browser-only demo uses a fixed set of fictional records. Try a question it can answer, then one outside those records.",
    inputs: { question: { label: "Your question", text: true } },
    suggestions: ["What is the notice period?", "Did payout P-104 match?", "What’s missing for November?", "Is the Cedar Court visit confirmed?"],
    run: "Ask assistant",
    evaluate({ question }) {
      const matching = assistantRecords.filter(({ prompts }) => prompts.test(question));
      return matching.length
        ? report("Answer from sample records", matching.map(({ source, answer, evidence }) => ({ title: source, detail: answer, evidence })))
        : report("No matching sample record", [record("Assistant", "I can’t answer that from the records here. Try the lease, payout P-104, November documents, or the Cedar Court visit.")]);
    },
  },
  {
    id: "match-payments", category: "Payments & logistics", menu: "Match payouts",
    title: "Explain the gap between sales and deposits.",
    problem: "A bank deposit can include fees and refunds from earlier sales. Comparing it to one day's sales can make a correct deposit look wrong.",
    insight: "Match by payout reference and explain deductions before flagging a difference.",
    source: ["Merchant discussion", payoutDiscussion],
    inputs: {
      deposit: option("Bank entry for payout P-104", { received: "Deposit received", pending: "Deposit not received" }),
      amount: number("Bank deposit amount (₹)", 9550, 100000),
      refund: option("Earlier refund", { included: "Settled in P-104", next: "Settles in next payout" }),
    },
    run: "Match payout",
    evaluate({ deposit, amount, refund }) {
      const gross = 10500, fee = 350, deducted = refund === "included" ? 600 : 0;
      const expected = gross - fee - deducted;
      const actual = deposit === "pending" ? null : Number(amount);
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
      target: number("Weekly shipment target", 105, 10000),
    },
    run: "Generate report",
    evaluate({ week, shipment, target }) {
      const [orders, shipped, returns] = week === "current" ? [126, 110, 8] : [118, 102, 6];
      return report(shipment === "missing" ? "Partial report · save as draft" : "Weekly report ready to review", [
        record("Orders received", `${orders} · Orders export`),
        record("Orders shipped", shipment === "missing" ? "Unavailable · Warehouse export missing" : `${shipped} · Warehouse export`),
        record("Returns logged", `${returns} · Returns register`),
        record("Shipment target", shipment === "missing" ? "Waiting for warehouse data" : `${shipped} of ${target} · ${shipped >= Number(target) ? "Target met" : "Below target"}`),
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
      available: option("Agent availability", { yes: "Available", no: "Already booked" }),
    },
    run: "Route inquiry",
    evaluate({ phone, property, time, available }) {
      const duplicate = phone === "same" && property === "same";
      return report(duplicate ? "Merge with existing inquiry" : "Create a new property inquiry", [
        record("Assignment", property === "same" ? "Anaya · Cedar Court" : "Ravi · Maple Square"),
        record("Requested time", time === "morning" ? "Saturday, 10 am" : "Saturday, 3 pm"),
        record("Next step", available === "no" ? "Draft a reply offering another time." : duplicate ? "Update the existing thread and draft one confirmation." : "Draft a confirmation for the new inquiry."),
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
      deadline: option("Review deadline", { soon: "Due today", later: "Due later this week" }),
    },
    run: "Check checklist",
    evaluate({ bank, receipts, deadline }) {
      const missing = [bank === "old" && "November statement", receipts === "no" && "expense receipts"].filter(Boolean);
      return report(missing.length ? `${missing.length} item${missing.length === 1 ? "" : "s"} still needed` : "Checklist complete · ready for review", [
        record("Sales register", "Received · duplicate attachment skipped"),
        record("November bank statement", bank === "old" ? "Waiting · October file received instead" : "Received"),
        record("Expense receipts", receipts === "yes" ? "Received" : "Waiting"),
        record("Priority", missing.length && deadline === "soon" ? "Flag for the reviewer today." : "Keep in the normal review queue."),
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
const workspace = document.querySelector("#workflow");
const resultPanel = document.querySelector(".panel.result");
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
const groups = [
  ["Assistant", ["assistant"]],
  ["Business workflows", ["match-payments", "sync-records", "reports", "site-visits"]],
  ["Document workflows", ["document-intake", "document-search", "review-scans", "handoff"]],
];

for (const [title, ids] of groups) {
  const group = node("div", "");
  group.className = "scenario-group";
  group.append(node("p", title));
  group.append(...ids.map((id) => links[workflows.findIndex((workflow) => workflow.id === id)]));
  list.append(group);
}

let active;
function showWorkflow() {
  const workflow = workflows.find(({ id }) => location.hash.slice(1) === id) || workflows[1];
  if (workflow === active) return;
  const moveFocus = Boolean(active);
  active = workflow;
  workspace.classList.toggle("is-assistant", Boolean(workflow.suggestions));
  document.getElementById("input-heading").textContent = workflow.suggestions ? "Ask a question" : "Sample inputs";
  links.forEach((link, index) => {
    if (workflows[index] === workflow) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });

  elements["workflow-category"].textContent = workflow.category;
  elements["workflow-title"].textContent = workflow.title;
  elements["workflow-problem"].textContent = workflow.problem;
  elements["workflow-run"].textContent = workflow.run;
  const fields = Object.entries(workflow.inputs).map(([name, field]) => {
    const labelElement = node("label", field.label);
    labelElement.className = "field";
    const control = document.createElement(field.options ? "select" : "input");
    control.name = name;
    control.required = true;
    if (field.options) {
      control.append(...Object.entries(field.options).map(([value, text]) => new Option(text, value)));
    } else if (field.text) {
      control.type = "text";
      control.maxLength = 200;
      control.placeholder = "Ask about a sample record";
    } else {
      control.type = "number";
      control.min = 0;
      control.max = field.max;
      control.value = field.value;
    }
    labelElement.append(control);
    return labelElement;
  });
  elements["workflow-inputs"].replaceChildren(...fields);
  if (workflow.suggestions) {
    const shortcuts = node("div", "");
    shortcuts.className = "suggestions";
    shortcuts.append(node("p", "Try a sample question"));
    shortcuts.append(...workflow.suggestions.map((suggestion) => {
      const button = node("button", suggestion);
      button.type = "button";
      button.addEventListener("click", () => {
        form.elements.question.value = suggestion;
        form.elements.question.focus();
      });
      return button;
    }));
    elements["workflow-inputs"].append(shortcuts);
  }

  document.getElementById("result-heading").textContent = workflow.suggestions ? "Conversation" : "Workflow result";
  const output = elements["workflow-output"];
  if (workflow.suggestions) {
    output.setAttribute("role", "log");
    output.setAttribute("aria-label", "Demo assistant conversation");
  } else {
    output.removeAttribute("role");
    output.removeAttribute("aria-label");
  }
  elements["workflow-insight"].textContent = workflow.insight;
  for (const [label, url] of [workflow.source, workflow.additionalSource].filter(Boolean)) {
    const source = node("a", label);
    source.href = url;
    elements["workflow-insight"].append(" ", source);
  }
  resetOutput();
  if (moveFocus) elements["workflow-title"].focus();
}

function resetOutput() {
  resultPanel.classList.remove("has-output");
  elements["result-summary"].textContent = active.suggestions
    ? "Ask a question or choose one of the examples."
    : "Run the workflow to see what it would do.";
  elements["workflow-output"].replaceChildren();
}

form.addEventListener("input", () => {
  if (!active.suggestions) resetOutput();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const inputs = Object.fromEntries(new FormData(form));
  if (active.suggestions && !inputs.question.trim()) {
    elements["result-summary"].textContent = "Enter a question or choose an example.";
    return;
  }

  const { summary, rows, note } = active.evaluate(inputs);
  const details = document.createElement("ul");
  details.className = "output-list";
  details.append(...rows.map(({ title, detail, evidence }) => {
    const row = node("li", "");
    row.append(node("strong", title), node("span", detail));
    if (evidence) {
      const disclosure = node("details", "");
      const disclosureLabel = node("summary", "Read source excerpt");
      disclosureLabel.setAttribute("aria-label", `Read source excerpt from ${title}`);
      disclosure.append(disclosureLabel, node("p", evidence));
      row.append(disclosure);
    }
    return row;
  }));

  const output = elements["workflow-output"];
  resultPanel.classList.add("has-output");
  if (active.suggestions) {
    const exchange = node("div", "");
    exchange.className = "chat-exchange";
    const question = node("p", inputs.question.trim());
    question.className = "chat-question";
    exchange.append(question, details);
    output.append(exchange);
    if (output.childElementCount > 5) output.firstElementChild.remove();
    output.scrollTop = output.scrollHeight;
    form.elements.question.value = "";
  } else {
    output.replaceChildren(details);
  }

  if (note) {
    const paragraph = node("p", note);
    paragraph.className = "output-note";
    output.append(paragraph);
  }
  elements["result-summary"].textContent = summary;
});
window.addEventListener("hashchange", showWorkflow);
showWorkflow();
