(() => {
  const chat = document.getElementById("firmflow-chat");
  const composer = chat.querySelector(".demo-chat-compose");
  const input = composer.elements.message;
  const send = composer.querySelector("button");
  const log = chat.querySelector(".demo-chat-log");
  const title = chat.querySelector("#demo-chat-thread");
  const description = chat.querySelector("[data-chat-description]");
  const totalUnread = document.querySelector("[data-chat-total]");
  const dialog = chat.querySelector("dialog");
  const dialogForm = dialog.querySelector("form");
  const channelInput = dialogForm.elements.channel;
  const personSelect = dialogForm.elements.person;
  const clock = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  const departments = {
    Accounts: { description: "Month-end close, ledgers and reconciliations", members: [["asha", "Asha R."], ["neha", "Neha S."]] },
    Audit: { description: "Audit planning, evidence requests and review", members: [["mira", "Mira K."], ["dev", "Dev M."]] },
    Compliance: { description: "Company filings, registers and compliance deadlines", members: [["kenil", "Kenil Thakkar"], ["janvi", "Janvi Sabhaya"]] },
    Payroll: { description: "Payroll runs, approvals and employee filings", members: [["priya", "Priya N."], ["arjun", "Arjun B."]] },
    Tax: { description: "GST, TDS and income-tax coordination", members: [["rohan", "Rohan P."], ["saunak", "Saunak Santoki"], ["hitesh", "Hitesh Chaudhary"]] }
  };
  const people = new Map(Object.values(departments).flatMap(({ members }) => members));
  const threads = new Map([
    ["chat-audit", { name: "audit-season", type: "channel", description: "Audit planning, document requests and review updates" }],
    ["chat-team", { name: "general", type: "channel", description: "Firm-wide announcements and anything that doesn’t fit elsewhere" }],
    ["chat-gst", { name: "gst-desk", type: "channel", description: "GST returns, reconciliations and filing deadlines" }]
  ]);
  for (const [department, { description }] of Object.entries(departments)) {
    const name = department.toLowerCase();
    threads.set(`chat-dept-${name}`, { name, type: "channel", group: "department", description });
  }
  const examples = {
    "chat-team": [
      { divider: "Earlier" },
      { person: "asha", time: "3:40 pm", text: "The new document collection checklist is ready in Templates." },
      { person: "dev", time: "4:05 pm", text: "Thanks. I’ll use it for Fernline’s next document request." },
      { person: "asha", time: "4:19 pm", text: "Please use the shared checklist for any new engagement this week. If you already started a checklist, keep working from that one." },
      { divider: "Yesterday" },
      { person: "kenil", time: "9:43 am", text: "Reminder: office closes at 4 pm on Friday. Anything due Monday, finish and submit by Thursday please." },
      { person: "saunak", time: "10:43 am", text: "Noted. @Hitesh Chaudhary @Janvi Sabhaya please update your filing stages on the Work tab before you leave today.", highlight: true },
      { person: "hitesh", time: "11:13 am", text: "Will do 👍" }
    ],
    "chat-audit": [
      { divider: "Yesterday" },
      { person: "asha", time: "9:15 am", text: "Cedarfield’s audit request list is ready for review." },
      { person: "mira", time: "9:24 am", text: "Thanks. @Asha R. please flag any documents we still need before we send the list." }
    ],
    "chat-gst": [
      { divider: "Yesterday" },
      { person: "rohan", time: "10:05 am", text: "Cedarfield’s GSTR-1 is ready for manager review. Please check T-0007." },
      { person: "mira", time: "10:18 am", text: "I’ll match outward supplies to the sales register this afternoon." },
      { person: "asha", time: "10:26 am", text: "The reconciliation is ready in the filing pack." }
    ],
    "chat-dept-accounts": [
      { person: "asha", time: "9:20 am", text: "Fernline’s ledger reconciliation is ready for review in T-0004." },
      { person: "neha", time: "9:38 am", text: "Thanks. I’ll check the open balances before the close." }
    ],
    "chat-dept-audit": [
      { person: "mira", time: "9:35 am", text: "Please flag any missing evidence before tomorrow’s Cedarfield review." },
      { person: "dev", time: "9:49 am", text: "I’ve updated the request list with what’s still outstanding." }
    ],
    "chat-dept-compliance": [
      { person: "janvi", time: "10:10 am", text: "I’ve checked the annual return pack against the client register." }
    ],
    "chat-dept-payroll": [
      { person: "priya", time: "10:16 am", text: "The sample payroll run is ready for a second review." },
      { person: "arjun", time: "10:23 am", text: "I’ll verify the adjustments and confirm here." }
    ],
    "chat-dept-tax": [
      { person: "rohan", time: "11:02 am", text: "The next TDS checklist is assigned in T-0008. Please flag anything that could delay review." }
    ],
    "chat-vendors": [
      { divider: "Yesterday" },
      { person: "dev", time: "11:02 am", text: "I’ve followed up with Fernline about the missing vendor statements for T-0006." }
    ]
  };
  const drafts = new Map();
  const historyKey = "firmflow-demo-chat";
  const preferencesKey = "firmflow-demo-chat-threads";
  const history = readStorage(historyKey);
  const preferences = readStorage(preferencesKey);
  const tickets = new Set(Array.from(document.querySelectorAll('a[href^="#firmflow-work/T-"]'), (link) => link.hash.split("/")[1]));
  let active = "chat-team";

  function readStorage(key) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    } catch {
      return {};
    }
  }

  function save(key, value) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Keep the current conversation usable when session storage is unavailable.
    }
  }

  function directId(person) {
    return person === "dev" ? "chat-vendors" : `chat-direct-${person}`;
  }

  function openDirect(person) {
    const id = directId(person);
    const department = Object.keys(departments).find((name) => departments[name].members.some(([member]) => member === person));
    threads.set(id, { name: people.get(person), type: "direct", description: department });
    return id;
  }

  for (const name of preferences.channels ?? []) {
    threads.set(`chat-channel-${name}`, { name, type: "channel", description: "Team channel" });
  }
  for (const [department, { members }] of Object.entries(departments)) {
    const group = document.createElement("optgroup");
    group.label = department;
    for (const [person, name] of members) {
      group.append(new Option(name, person));
      if (preferences.contacts?.includes(person) || history[directId(person)]?.length) openDirect(person);
    }
    personSelect.append(group);
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  const personNames = new Set(people.values());
  const mentionNames = [...personNames].map((name) => name.replaceAll(".", "\\.")).join("|");
  const tokens = new RegExp(`(@(?:${mentionNames})|\\bT-\\d{4}\\b)`, "g");

  function appendMessage(message) {
    if (message.divider) {
      log.append(element("p", "demo-chat-divider", message.divider));
      return;
    }
    const name = people.get(message.person) ?? "You";
    const initials = name.split(" ").map((part) => part[0]).join("");
    const entry = element("article", message.highlight ? "demo-chat-highlight" : "");
    const avatar = element("span", "demo-chat-avatar", initials);
    avatar.dataset.person = message.person ?? "you";
    avatar.setAttribute("aria-hidden", "true");
    const content = element("div");
    const byline = element("p", "demo-chat-byline");
    byline.append(element("strong", "", name), element("span", "", message.time ?? clock.format(message.sentAt)));
    const body = element("p", "demo-chat-text");
    for (const part of message.text.split(tokens)) {
      if (part.startsWith("@") && personNames.has(part.slice(1))) {
        body.append(element("span", "demo-chat-mention", part));
      } else if (tickets.has(part)) {
        const link = element("a", "demo-chat-mention", part);
        link.href = `#firmflow-work/${part}`;
        body.append(link);
      } else {
        body.append(part);
      }
    }
    content.append(byline, body);
    entry.append(avatar, content);
    log.append(entry);
  }

  function markRead() {
    preferences.gstRead = true;
    save(preferencesKey, preferences);
    chat.querySelector("[data-chat-count]")?.remove();
    totalUnread.hidden = true;
  }

  function refreshThreads() {
    for (const list of chat.querySelectorAll("[data-chat-list]")) {
      list.replaceChildren();
      const type = list.dataset.chatList;
      const entries = [...threads].filter(([, thread]) => (thread.group ?? thread.type) === type);
      entries.sort(([, first], [, second]) => first.name.localeCompare(second.name));
      for (const [id, thread] of entries) {
        const button = element("button", "demo-chat-conversation");
        button.type = "button";
        button.dataset.chatThread = id;
        button.setAttribute("aria-pressed", String(id === active));
        const symbol = element("span", "demo-chat-symbol", thread.type === "channel" ? "#" : "●");
        symbol.setAttribute("aria-hidden", "true");
        button.append(symbol, element("span", "", thread.name));
        if (id === "chat-gst" && !preferences.gstRead) {
          const count = element("span", "demo-chat-count", "3");
          count.dataset.chatCount = "";
          count.setAttribute("aria-label", "3 unread messages");
          button.append(count);
        }
        list.append(button);
      }
      if (type === "direct") chat.querySelector("[data-chat-empty]").hidden = entries.length > 0;
    }
    totalUnread.hidden = Boolean(preferences.gstRead);
  }

  function showThread(id) {
    active = id;
    const thread = threads.get(active);
    const name = thread.type === "channel" ? `# ${thread.name}` : thread.name;
    title.textContent = name;
    description.textContent = thread.description;
    input.value = drafts.get(active) ?? "";
    input.placeholder = `Message ${name} (Enter to send, Shift+Enter for a new line; @Name to mention, T-0007 to link a ticket)`;
    send.disabled = !input.value.trim();
    log.replaceChildren();
    const sampleMessages = examples[active] ?? [];
    for (const message of sampleMessages) appendMessage(message);
    const saved = Array.isArray(history[active]) ? history[active].filter(
      (message) => typeof message?.text === "string" && Number.isFinite(new Date(message.sentAt).getTime())
    ) : [];
    if (saved.length) appendMessage({ divider: "This session" });
    for (const message of saved) appendMessage(message);
    if (!sampleMessages.length && !saved.length) log.append(element("p", "demo-chat-empty-thread", "No messages yet."));
    log.scrollTop = log.scrollHeight;
    for (const button of chat.querySelectorAll("[data-chat-thread]")) {
      button.setAttribute("aria-pressed", String(button.dataset.chatThread === active));
    }
    if (active === "chat-gst") markRead();
  }

  chat.querySelector(".demo-chat-threads").addEventListener("click", (event) => {
    const conversation = event.target.closest("[data-chat-thread]");
    if (conversation) showThread(conversation.dataset.chatThread);
    const add = event.target.closest("[data-chat-new]");
    if (!add) return;
    const channel = add.dataset.chatNew === "channel";
    dialogForm.reset();
    channelInput.setCustomValidity("");
    dialog.querySelector("#demo-chat-dialog-title").textContent = channel ? "Add channel" : "New direct message";
    dialog.querySelector("[data-chat-confirm]").textContent = channel ? "Create channel" : "Open conversation";
    channelInput.closest("label").hidden = channelInput.disabled = !channel;
    channelInput.required = channel;
    personSelect.closest("label").hidden = personSelect.disabled = channel;
    dialog.showModal();
  });

  dialog.querySelector("[data-chat-cancel]").addEventListener("click", () => dialog.close());
  channelInput.addEventListener("input", () => channelInput.setCustomValidity(""));
  dialogForm.addEventListener("submit", (event) => {
    event.preventDefault();
    let id;
    if (channelInput.disabled) {
      const person = personSelect.value;
      id = openDirect(person);
      preferences.contacts = [...new Set([...(preferences.contacts ?? []), person])];
    } else {
      const name = channelInput.value.toLowerCase();
      if ([...threads.values()].some((thread) => thread.type === "channel" && thread.name === name)) {
        channelInput.setCustomValidity("A channel with that name already exists.");
        channelInput.reportValidity();
        return;
      }
      id = `chat-channel-${name}`;
      threads.set(id, { name, type: "channel", description: "Team channel" });
      preferences.channels = [...(preferences.channels ?? []), name];
    }
    save(preferencesKey, preferences);
    dialog.close();
    refreshThreads();
    showThread(id);
    input.focus();
  });

  input.addEventListener("input", () => {
    drafts.set(active, input.value);
    send.disabled = !input.value.trim();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    if (!send.disabled) composer.requestSubmit();
  });
  composer.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    if (!Array.isArray(history[active])) history[active] = [];
    const messages = history[active];
    const message = { text, sentAt: Date.now() };
    if (!messages.length) {
      log.querySelector(".demo-chat-empty-thread")?.remove();
      appendMessage({ divider: "This session" });
    }
    messages.push(message);
    appendMessage(message);
    save(historyKey, history);
    log.scrollTop = log.scrollHeight;
    drafts.delete(active);
    composer.reset();
    send.disabled = true;
    input.focus();
  });

  refreshThreads();
  showThread(active);
  new MutationObserver(() => {
    if (!chat.hidden) log.scrollTop = log.scrollHeight;
  }).observe(chat, { attributes: true, attributeFilter: ["hidden"] });
})();
