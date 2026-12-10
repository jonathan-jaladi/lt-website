(() => {
  const chat = document.getElementById("firmflow-chat");
  const form = chat.querySelector("[data-chat-compose]");
  const input = form.elements.message;
  const logs = chat.querySelectorAll(".demo-chat-log");
  const storageKey = "firmflow-demo-chat";
  const clock = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
  const drafts = new Map();
  const activeThread = () => chat.querySelector("[data-tab-panel]:not([hidden])");
  let history = {};

  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (saved && typeof saved === "object" && !Array.isArray(saved)) history = saved;
  } catch {
    // The composer still works when browser storage is unavailable.
  }

  function appendMessage(log, message) {
    const entry = document.createElement("article");
    entry.className = "demo-chat-sent";
    const byline = document.createElement("p");
    byline.className = "demo-chat-byline";
    const author = document.createElement("strong");
    author.textContent = "You";
    const timestamp = document.createElement("time");
    timestamp.dateTime = new Date(message.sentAt).toISOString();
    timestamp.textContent = clock.format(message.sentAt);
    byline.append(author, timestamp);
    const body = document.createElement("p");
    body.textContent = message.text;
    entry.append(byline, body);
    log.append(entry);
  }

  logs.forEach((log) => {
    const messages = history[log.parentElement.id];
    if (!Array.isArray(messages)) return;
    messages.forEach((message) => {
      if (typeof message?.text === "string" && Number.isFinite(message.sentAt) &&
          Number.isFinite(new Date(message.sentAt).getTime())) {
        appendMessage(log, message);
      }
    });
  });

  // The shared tab handler updates the active panel before these listeners run.
  function restoreDraft() {
    input.value = drafts.get(activeThread().id) ?? "";
    input.setCustomValidity("");
  }

  chat.querySelectorAll("[data-tablist] button").forEach((tab) => {
    tab.addEventListener("click", restoreDraft);
  });
  chat.querySelector("[data-tablist]").addEventListener("keydown", (event) => {
    if (event.defaultPrevented) restoreDraft();
  });
  input.addEventListener("input", () => {
    drafts.set(activeThread().id, input.value);
    input.setCustomValidity("");
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) {
      input.setCustomValidity("Enter a message.");
      input.reportValidity();
      return;
    }

    const thread = activeThread();
    const log = thread.querySelector(".demo-chat-log");
    const message = { text, sentAt: Date.now() };
    appendMessage(log, message);
    history[thread.id] = Array.isArray(history[thread.id]) ? [...history[thread.id], message] : [message];
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(history));
    } catch {
      // Keep the message visible even if browser storage is full or disabled.
    }
    log.scrollTop = log.scrollHeight;
    drafts.delete(thread.id);
    form.reset();
    input.focus();
  });
  form.hidden = false;
})();
