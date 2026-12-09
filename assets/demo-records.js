(() => {
  const billingPanel = document.querySelector("[data-demo-billing]");
  const invoices = new Map(Array.from(billingPanel.querySelectorAll("[data-invoice]"), (row) => [row.dataset.invoice, row]));
  const payouts = new Map(Array.from(billingPanel.querySelectorAll("[data-payout]"), (row) => [row.dataset.payout, row]));
  const clients = {
    "DEMO-01": { name: "Cedarfield Works", owner: "Mira K.", staff: "Rohan P.", director: "Anika S.", address: "12 Example Road, Pune", entity: "Company", gst: "Monthly", tax: "Tax audit case", leadTime: "10 days before due", forms: "GST review checklist", filings: ["GST", "TDS", "ROC"] },
    "DEMO-02": { name: "Fernline Studio", owner: "Dev M.", staff: "Asha R.", director: "Ishan T.", address: "24 Sample Lane, Pune", entity: "Company", gst: "Quarterly", tax: "Annual return", leadTime: "7 days before due", forms: "Vendor reconciliation checklist", filings: ["GST", "TDS"] },
    "DEMO-03": { name: "Maplebridge Retail", owner: "Mira K.", staff: "Dev M.", director: "Neel V.", address: "6 Sample Market Road, Pune", entity: "Partnership", gst: "Monthly", tax: "Annual return", leadTime: "10 days before due", forms: "Annual accounts engagement letter", filings: ["GST", "TDS", "Income tax"] },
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
  const filings = {
    "F-0001": { title: "TDS/TCS deposit (challan)", client: "DEMO-03", owner: "Dev M.", due: "2 days overdue", period: "Sample month", acknowledgement: "Pending", stage: 0 },
    "F-0002": { title: "GSTR-1 outward supplies", client: "DEMO-01", owner: "Rohan P.", due: "In 2 days", period: "Sample month", acknowledgement: "Pending", stage: 1 },
    "F-0003": { title: "Quarterly TDS statement", client: "DEMO-02", owner: "Asha R.", due: "Filed", period: "Sample quarter", acknowledgement: "DEMO-ACK-0003", stage: 3 },
    "F-0004": { title: "ROC annual return", client: "DEMO-01", owner: "Rohan P.", due: "In 7 days", period: "Sample year", acknowledgement: "Pending", stage: 0 },
  };
  const engagements = {
    "E-0001": { title: "Statutory audit support", client: "DEMO-01", owner: "Mira K.", partner: "Rohan P.", due: "Today", fee: 44000, stage: 0, instructions: "Vouch the sample expense ledger and review the fixed-asset schedule.", tasks: [["Check expense schedules", "Rohan P.", "In progress"], ["Review opening balances", "Mira K.", "Awaiting records"]] },
    "E-0002": { title: "Annual accounts and close", client: "DEMO-03", owner: "Mira K.", partner: "Rohan P.", due: "In 3 days", fee: 32000, stage: 2, instructions: "Review the sample closing checklist and approve the final reporting pack.", tasks: [["Reconcile closing balances", "Dev M.", "Approved"], ["Prepare final reporting pack", "Mira K.", "With partner"]] },
  };
  const formRecords = {
    "FORM-01": { title: "Onboarding / KYC", type: "Client onboarding and KYC", client: "DEMO-01", status: "Signed off" },
    "FORM-02": { title: "Engagement letter", type: "Scope and fee sheet", client: "DEMO-03", status: "Awaiting sign-off" },
    "FORM-03": { title: "Document checklist", type: "Document collection", client: "DEMO-02", status: "Draft" },
    "FORM-04": { title: "Filing review", type: "Filing and audit review checklist", client: "DEMO-02", status: "Signed off" },
  };
  const blueprints = {
    GST: { title: "Monthly / quarterly GST", stages: ["Reconcile books", "Manager review", "File return", "Record acknowledgement"], example: "F-0002" },
    TDS: { title: "Quarterly TDS / TCS statement", stages: ["Verify deductions", "Review challans", "File statement", "Record acknowledgement"], example: "F-0003" },
    ADVANCE: { title: "Advance tax instalment", stages: ["Prepare estimate", "Review instalment", "Record payment", "Check challan"] },
    AUDIT: { title: "ITR and tax audit", stages: ["Prepare working papers", "Manager review", "Partner sign-off", "Record filing"], example: "E-0001" },
    ROC: { title: "ROC / LLP filing", stages: ["Prepare filing pack", "Review forms", "File on portal", "Record acknowledgement"], example: "F-0004" },
  };
  const filingStages = ["Prepare", "Manager review", "File on portal", "Record acknowledgement"];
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

  function workflow(names, stage) {
    const timeline = element("ol", "", "record-timeline");
    names.forEach((name, index) => {
      const step = element("li");
      if (index === stage) step.setAttribute("aria-current", "step");
      const state = index < stage ? "Done" : index === stage ? "Current" : "Pending";
      step.append(element("small", state), element("strong", name));
      timeline.append(step);
    });
    return timeline;
  }

  function showClient(id, client) {
    const assigned = Object.entries(tickets).filter(([, ticket]) => ticket.client === id);
    const calendar = Object.entries(filings).filter(([, filing]) => filing.client === id);
    const clientEngagements = Object.entries(engagements).filter(([, engagement]) => engagement.client === id);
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
        [link("Onboarding and KYC", `#firmflow-templates/FORM-01/${id}`), "Sample client profile and document checklist", "Sample form"],
        [link(client.forms, `#firmflow-templates/${id === "DEMO-03" ? "FORM-02" : "FORM-03"}/${id}`), `Assigned to ${client.staff}`, "Sample form"],
      ])),
      card("Record an event", rows([[link("Preview an event-based filing", `#firmflow-clients/NEW-EVENT/${id}`), "See how a sample event becomes a filing", "Preview"]])),
      card("Compliance calendar", rows(calendar.map(([filingId, filing]) => [link(filing.title, `#firmflow-work/${filingId}`), filing.period, filing.due]))),
    );
    if (clientEngagements.length) view.append(card("Engagements", rows(clientEngagements.map(([engagementId, engagement]) => [link(engagement.title, `#firmflow-work/${engagementId}`), engagement.owner, engagement.due]))));
    view.append(card("Tickets (special work)", assigned.length
      ? rows(assigned.map(([ticketId, ticket]) => [link(ticket.title, `#firmflow-work/${ticketId}`), ticketId, stages[ticket.stage]]))
      : element("p", "No open tickets for this sample client.", "dashboard-body")));
  }

  function showTicket(id, ticket) {
    const client = clients[ticket.client];
    view.append(
      toolbar("All work", "#firmflow-work"),
      heading(ticket.title, `${id} · ${client.name}`),
      fields([["Raised by", ticket.raised], ["Assigned to", ticket.owner], ["Due", ticket.due], ["Time logged", ticket.time]]),
      workflow(stages, ticket.stage),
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

  function showFiling(id, filing) {
    const client = clients[filing.client];
    view.append(
      toolbar("Recurring filings", "#firmflow-work"),
      heading(filing.title, `${client.name} · ${filing.period}`),
      fields([["Due date", filing.due], ["Assigned to", filing.owner], ["Acknowledgement", filing.acknowledgement], ["Status", filing.stage === 3 ? "Filed" : filingStages[filing.stage]]]),
      card("What happens next", workflow(filingStages, filing.stage)),
      card("Filing and audit review checklist", rows([[link("Open review checklist", `#firmflow-templates/FORM-04/${filing.client}`), "Reconciliation, working papers and filing references", "Sample form"]])),
      card("History", rows([[element("strong", "Filing generated"), `Scheduled from ${client.name}’s compliance profile`, id], [element("strong", filing.stage === 3 ? "Acknowledgement recorded" : filingStages[filing.stage]), `Assigned to ${filing.owner}`, "Current"]])),
    );
  }

  function showEngagement(id, engagement) {
    const client = clients[engagement.client];
    const columns = element("div", "", "record-columns");
    const left = element("div", "", "demo-panel-stack");
    const right = element("div", "", "demo-panel-stack");
    left.append(
      card("Tasks", rows(engagement.tasks.map(([title, owner, status]) => [element("strong", title), owner, status]))),
      card("Documents", rows([[link("Sample records and sources", "#firmflow-lookup/documents"), "Open the preset document lookup", "Sample"]])),
    );
    right.append(
      card("Job notes", rows([[element("strong", engagement.owner), engagement.stage === 2 ? "The reporting pack is ready for partner review." : "The expense ledger has been checked. Opening balances are next.", "Latest update"]])),
      card("History", rows([[element("strong", "Engagement opened"), engagement.partner, id], [element("strong", "Scope and fee sheet"), client.name, "Sample form"]])),
    );
    columns.append(left, right);
    view.append(
      toolbar("All engagements", "#firmflow-work"),
      heading(engagement.title, client.name),
      fields([["Partner", engagement.partner], ["Manager", engagement.owner], ["Deadline", engagement.due], ["Fee", rupees.format(engagement.fee)]]),
      element("p", engagement.instructions, "record-instructions"),
      workflow(["Staff work", "Manager review", "Partner approval", "Ready to bill"], engagement.stage),
      columns,
    );
  }

  function showForm(id, record, requestedClient) {
    const clientId = Object.hasOwn(clients, requestedClient) ? requestedClient : record.client;
    const client = clients[clientId];
    const title = heading(`${record.title} · ${client.name}`, record.type);
    title.append(element("p", clientId === record.client ? record.status : "Sample preview", "billing-note"));
    const sections = {
      "FORM-01": [
        ["Entity profile", [["Legal name", client.name], ["Constitution", client.entity], ["Registered address", client.address], ["Director or representative", client.director]]],
        ["Registrations", [["Client reference", clientId], ["GST filing frequency", client.gst], ["Income tax profile", client.tax]]],
        ["Authorisations and intake", [["Assigned reviewer", client.owner], ["Identity records", "Sample records on file"], ["Conflict check", "Reviewed in this example"]]],
      ],
      "FORM-02": [
        ["Services and fees", [["Engagement", "Annual reporting and close"], ["Frequency", "Annual"], ["Sample fee", rupees.format(32000)]]],
        ["Billing and scope", [["Billing milestone", "On partner approval"], ["Included", "Closing balances and draft reports"], ["Additional work", "Separate scope review"]]],
        ["Client acceptance", [["Assigned partner", "Rohan P."], ["Status", "Awaiting sample sign-off"]]],
      ],
      "FORM-03": [
        ["Documents for the period", [["Period", "Sample month"], ["Bank statements", "Received"], ["Purchase register", "Received"], ["Vendor statements", "Pending"]]],
        ["Reminder to the client", [["Draft message", "Please share the remaining sample vendor statements for this period."], ["Owner", client.staff]]],
      ],
      "FORM-04": [
        ["Pre-filing reconciliation", [["Return figures match books", "Done"], ["Supporting schedule reviewed", "Done"], ["Challans match the return", "Done"]]],
        ["Working papers", [["Prepared by", client.staff], ["Reviewed by", client.owner]]],
        ["Filing references", [["Acknowledgement", "DEMO-ACK-0003"], ["Filing evidence", "Sample register entry"]]],
      ],
    };
    view.append(toolbar("Templates and forms", "#firmflow-templates"), title);
    sections[id].forEach(([label, values]) => view.append(card(label, fields(values, "record-fields record-related"))));
  }

  function showBlueprint(id) {
    const blueprint = blueprints[id];
    view.append(
      toolbar("Templates and forms", "#firmflow-templates"),
      heading(blueprint.title, "Recurring compliance workflow blueprint"),
      card("Stages", workflow(blueprint.stages, 0)),
    );
    if (blueprint.example) view.append(card("Example", rows([[link("Open related sample work", `#firmflow-work/${blueprint.example}`), "See how the workflow appears on a record", "Preview"]])));
  }

  function showSetup(panel, id, clientId) {
    const client = Object.hasOwn(clients, clientId) ? clients[clientId] : clients["DEMO-01"];
    const previews = {
      NEW: { title: "New client and compliance profile", panels: [["Client profile", [["Client name", "Maplebridge Retail"], ["Entity type", "Partnership"], ["Assigned manager", "Mira K."]]], ["Compliance coverage", [["GST", "Monthly"], ["Income tax and TDS", "Annual return and quarterly statement"], ["Audit and books", "Annual close"], ["Payroll", "Review applicability"]]]], href: "#firmflow-clients/DEMO-03" },
      "NEW-TICKET": { title: "Raise a ticket", panels: [["Ticket brief", [["Client", "Fernline Studio"], ["Work", "Request vendor statements"], ["Assigned to", "Dev M."], ["Priority", "Normal"]]], ["Billing", [["Charge to client", "Per hour"], ["Worker payout", "Per hour"]]]], href: "#firmflow-work/T-0006" },
      "NEW-ENGAGEMENT": { title: "Open a client engagement", panels: [["Engagement details", [["Client", "Cedarfield Works"], ["Engagement", "Statutory audit support"], ["Manager", "Mira K."], ["Partner", "Rohan P."], ["Deadline", "Today"], ["Fee", rupees.format(44000)]]]], href: "#firmflow-work/E-0001" },
      "NEW-EVENT": { title: "Record a compliance event", panels: [["Event filing example", [["Client", client.name], ["Event", "Director appointed"], ["Recorded on", "Sample event date"], ["Filing to track", "DIR-12"], ["Next step", "Review and confirm the filing deadline"]]]], href: `#firmflow-clients/${clientId}` },
    };
    const preview = previews[id];
    view.append(toolbar(panel === "firmflow-clients" ? "All clients" : "All work", `#${panel}`), heading(preview.title, "Pre-filled example"));
    preview.panels.forEach(([label, entries]) => view.append(card(label, fields(entries, "record-fields record-related"))));
    view.append(link("Open sample record", preview.href, "button"));
  }

  function showFromLocation() {
    const [panel, id, clientId] = window.location.hash.slice(1).split("/");
    currentPanel?.removeAttribute("data-demo-record-view");
    view.remove();
    view.replaceChildren();
    view.classList.remove("record-view-statement");
    currentPanel = null;
    currentRecord = null;

    if (panel === "firmflow-clients" && Object.hasOwn(clients, id)) showClient(id, clients[id]);
    else if (panel === "firmflow-work" && Object.hasOwn(tickets, id)) showTicket(id, tickets[id]);
    else if (panel === "firmflow-work" && Object.hasOwn(filings, id)) showFiling(id, filings[id]);
    else if (panel === "firmflow-work" && Object.hasOwn(engagements, id)) showEngagement(id, engagements[id]);
    else if (panel === "firmflow-templates" && Object.hasOwn(formRecords, id)) showForm(id, formRecords[id], clientId);
    else if (panel === "firmflow-templates" && Object.hasOwn(blueprints, id)) showBlueprint(id);
    else if (panel === "firmflow-clients" && (id === "NEW" || id === "NEW-EVENT" && Object.hasOwn(clients, clientId))) showSetup(panel, id, clientId);
    else if (panel === "firmflow-work" && (id === "NEW-TICKET" || id === "NEW-ENGAGEMENT")) showSetup(panel, id);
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
