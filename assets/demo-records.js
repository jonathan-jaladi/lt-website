(() => {
  const billingPanel = document.querySelector("[data-demo-billing]");
  const invoices = new Map(Array.from(billingPanel.querySelectorAll("[data-invoice]"), (row) => [row.dataset.invoice, row]));
  const payouts = new Map(Array.from(billingPanel.querySelectorAll("[data-payout]"), (row) => [row.dataset.payout, row]));
  const clients = {
    "DEMO-01": { name: "Cedarfield Works", owner: "Mira K.", staff: "Rohan P.", director: "Anika S.", address: "12 Example Road, Pune", entity: "Company", gst: "Monthly", tax: "Tax audit case", leadTime: "10 days before due", forms: "GST review checklist", filings: ["GST", "TDS", "ROC"] },
    "DEMO-02": { name: "Fernline Studio", owner: "Dev M.", staff: "Asha R.", director: "Ishan T.", address: "24 Sample Lane, Pune", entity: "Company", gst: "Quarterly", tax: "Annual return", leadTime: "7 days before due", forms: "Vendor reconciliation checklist", filings: ["GST", "TDS"] },
  };
  const tickets = {
    "T-0003": { title: "Vendor statement review", client: "DEMO-01", owner: "Rohan P.", raised: "Mira K.", due: "Completed", time: "3h 30m", stage: 3, brief: "Compare the sample vendor statements with the purchase ledger and list any differences.", result: "The sample statements were reconciled and the reviewed pack was handed off to billing." },
    "T-0004": { title: "Ledger reconciliation", client: "DEMO-02", owner: "Dev M.", raised: "Asha R.", due: "Completed", time: "1h 15m", stage: 3, brief: "Match the month-end balances in the sample ledger to the reconciliation schedule.", result: "The sample balances were matched and the reconciliation was accepted for billing." },
    "T-0005": { title: "Approve filing pack", client: "DEMO-01", owner: "Rohan P.", raised: "Mira K.", due: "Completed", time: "2h 30m", stage: 3, brief: "Review the sample filing pack against the checklist and confirm the supporting records are complete.", result: "The pack was approved. A draft invoice and a payout statement are available in Billing." },
    "T-0006": { title: "Request vendor statements", client: "DEMO-02", owner: "Dev M.", raised: "Asha R.", due: "1 day overdue", time: "30m", stage: 1, brief: "Collect the remaining vendor statements for Fernline Studio before reconciliation can finish.", result: "Waiting for the last two sample statements. Reconciliation is still open." },
    "T-0007": { title: "Review GST return", client: "DEMO-01", owner: "Mira K.", raised: "Rohan P.", due: "In 2 days", time: "1h 45m", stage: 2, brief: "Check the sample GST return against the filing tracker and the reconciliation summary.", result: "The first pass is complete. The sample return is waiting for final review." },
    "T-0008": { title: "Prepare TDS checklist", client: "DEMO-02", owner: "Asha R.", raised: "Dev M.", due: "In 4 days", time: "0m", stage: 0, brief: "Prepare the period checklist and identify which sample records are needed for the review.", result: "The task is assigned and ready to start." },
  };
  const stages = ["Raised", "In progress", "In review", "Resolved"];
  const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
  const view = document.createElement("div");
  view.className = "record-view";
  view.dataset.demoRecordPage = "";
  let currentPanel;
  let currentRecord;

  function element(tag, text = "", className = "") {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function link(text, href, className = "record-link") {
    const anchor = element("a", text, className);
    anchor.href = href;
    return anchor;
  }

  function button(text, action, className = "billing-button") {
    const control = element("button", text, className);
    control.type = "button";
    control.addEventListener("click", action);
    return control;
  }

  function fields(entries, className = "record-fields") {
    const list = element("dl", "", className);
    entries.forEach(([label, value]) => {
      const field = element("div");
      const description = element("dd");
      description.append(value);
      field.append(element("dt", label), description);
      list.append(field);
    });
    return list;
  }

  function card(title, content) {
    const section = element("section", "", "dashboard");
    const header = element("div", "", "dashboard-top");
    header.append(element("h2", title));
    section.append(header, content);
    return section;
  }

  function rows(entries) {
    const list = element("ul", "", "demo-rows record-activity");
    entries.forEach(([title, detail, status]) => {
      const row = element("li");
      const copy = element("div");
      copy.append(title, element("p", detail));
      row.append(copy, element("span", status, "demo-meta"));
      list.append(row);
    });
    return list;
  }

  function toolbar(text, href) {
    const bar = element("div", "", "record-toolbar");
    bar.append(link(`← ${text}`, href, "text-link"));
    return bar;
  }

  function heading(title, subtitle) {
    const header = element("div", "", "record-heading");
    const titleElement = element("h1", title);
    titleElement.tabIndex = -1;
    header.append(element("p", subtitle, "kicker"), titleElement);
    return header;
  }

  function showClient(id, client) {
    const assigned = Object.entries(tickets).filter(([, ticket]) => ticket.client === id);
    const calendar = assigned.filter(([, ticket]) => ticket.stage < 3);
    const profile = element("div", "", "record-profile");
    profile.append(fields([["Entity", client.entity], ["GST", client.gst], ["Income tax", client.tax], ["Work opens", client.leadTime]]));
    const coverage = element("ul", "", "record-chips");
    client.filings.forEach((filing) => coverage.append(element("li", filing, "chip complete")));
    profile.append(coverage, fields([["Manager", client.owner], ["Default staff", client.staff], ["Director", client.director], ["Registered address", client.address]]));

    view.append(
      toolbar("All clients", "#firmflow-clients"),
      heading(client.name, `${id} · Sample client`),
      card("Compliance profile", profile),
      card("Forms", rows([
        [element("strong", "Onboarding and KYC"), "Sample client profile and document checklist", "Signed off"],
        [element("strong", client.forms), `Assigned to ${client.staff}`, "In use"],
      ])),
      card("Compliance calendar", rows(calendar.map(([ticketId, ticket]) => [link(ticket.title, `#firmflow-work/${ticketId}`), ticket.owner, ticket.due]))),
      card("Tickets (special work)", rows(assigned.map(([ticketId, ticket]) => [link(ticket.title, `#firmflow-work/${ticketId}`), ticketId, stages[ticket.stage]]))),
    );
  }

  function showTicket(id, ticket) {
    const client = clients[ticket.client];
    const timeline = element("ol", "", "record-timeline");
    stages.forEach((stage, index) => {
      const step = element("li");
      if (index === ticket.stage) step.setAttribute("aria-current", "step");
      const state = index < ticket.stage ? "Done" : index === ticket.stage ? "Current" : "Pending";
      step.append(element("small", state), element("strong", stage));
      timeline.append(step);
    });
    view.append(
      toolbar("All work", "#firmflow-work"),
      heading(ticket.title, `${id} · ${client.name}`),
      fields([["Raised by", ticket.raised], ["Assigned to", ticket.owner], ["Due", ticket.due], ["Time logged", ticket.time]]),
      timeline,
    );
    const invoiceId = `INV-${id}`;
    const payoutId = `PAY-${id}`;
    if (invoices.has(invoiceId) && payouts.has(payoutId)) {
      view.append(card("Billing", fields([
        ["Client invoice", link(invoiceId, `#firmflow-billing/${invoiceId}`)],
        ["Worker payout", link(payoutId, `#firmflow-billing/${payoutId}`)],
      ], "record-fields record-related")));
    }
    const notes = element("div", "", "record-columns");
    const left = element("div", "", "demo-panel-stack");
    left.append(card("Brief", element("p", ticket.brief, "dashboard-body")), card("Result", element("p", ticket.result, "dashboard-body")));
    const right = element("div", "", "demo-panel-stack");
    right.append(
      card("Client records", rows([[link(client.name, `#firmflow-clients/${ticket.client}`), client.address, "Sample profile"]])),
      card("History", rows([
        [element("strong", "Ticket opened"), `Raised by ${ticket.raised}`, "Created"],
        [element("strong", stages[ticket.stage]), `Assigned to ${ticket.owner}`, "Current"],
      ])),
    );
    notes.append(left, right);
    view.append(notes);
  }

  function showStatement(id, row, isPayout) {
    const ticketId = id.slice(4);
    const ticket = tickets[ticketId];
    const client = clients[ticket.client];
    const bar = toolbar("Billing", "#firmflow-billing");
    const actions = element("div", "", "billing-row-actions");
    if (isPayout) {
      row.querySelectorAll("[data-payout-secondary], [data-payout-primary]").forEach((control) => {
        if (!control.hidden) actions.append(button(control.textContent, () => control.click()));
      });
    }
    actions.append(button("Print / save as PDF", () => window.print(), "button record-print"));
    bar.append(actions);

    const statement = element("article", "", "record-statement");
    const title = heading(id, isPayout ? "Sample payout statement" : "Sample invoice draft");
    const badge = isPayout ? row.querySelector("[data-payout-badge]").cloneNode(true) : element("span", "Draft", "record-stamp");
    title.append(badge);
    const party = isPayout ? row.querySelector(".record-link").textContent.split(" · ")[1] : link(client.name, `#firmflow-clients/${ticket.client}`);
    statement.append(title, fields([
      [isPayout ? "Paid to" : "Bill to", party],
      [isPayout ? "For work on" : "For", link(ticket.title, `#firmflow-work/${ticketId}`)],
    ], "statement-parties"));

    const lines = element("dl", "", "statement-lines");
    function line(label, value, className = "") {
      const entry = element("div", "", className);
      entry.append(element("dt", label), element("dd", value));
      lines.append(entry);
    }
    if (isPayout) {
      const { minutes, rate, reference } = row.dataset;
      line("Basis", "Per hour");
      line("Time logged on the ticket", `${Math.floor(Number(minutes) / 60)}h ${Number(minutes) % 60}m`);
      line("Hourly rate", rupees.format(Number(rate)));
      if (reference) line("Sample payment reference", reference);
      line("Amount payable", row.querySelector("[data-payout-amount]").textContent, "statement-total");
    } else {
      const subtotal = Number(row.dataset.subtotal);
      const tax = Number(row.dataset.tax);
      line(row.querySelector("small").textContent, rupees.format(subtotal));
      line("Sample GST at 18%", rupees.format(tax));
      line("Total", rupees.format(subtotal + tax), "statement-total");
    }
    const note = isPayout ? "Fictional payout. Payment status and references are simulated." : "Fictional invoice draft for demonstration only.";
    statement.append(lines, element("p", note, "billing-note"));
    view.append(bar, statement);
  }

  function showFromLocation() {
    const [panel, id] = window.location.hash.slice(1).split("/");
    currentPanel?.removeAttribute("data-demo-record-view");
    view.remove();
    view.replaceChildren();
    view.classList.remove("record-view-statement");
    currentPanel = null;
    currentRecord = null;

    if (panel === "firmflow-clients" && Object.hasOwn(clients, id)) showClient(id, clients[id]);
    else if (panel === "firmflow-work" && Object.hasOwn(tickets, id)) showTicket(id, tickets[id]);
    else if (panel === "firmflow-billing" && (invoices.has(id) || payouts.has(id))) {
      view.classList.add("record-view-statement");
      showStatement(id, invoices.get(id) ?? payouts.get(id), payouts.has(id));
    } else return;

    currentPanel = document.getElementById(panel);
    currentRecord = id;
    currentPanel.append(view);
    currentPanel.dataset.demoRecordView = "";
    window.scrollTo({ top: 0, behavior: "instant" });
    view.querySelector("h1").focus({ preventScroll: true });
  }

  billingPanel.addEventListener("firmflow:payoutchange", () => {
    if (currentPanel === billingPanel && payouts.has(currentRecord)) showFromLocation();
  });
  window.addEventListener("hashchange", showFromLocation);
  showFromLocation();
})();
