const billing = document.querySelector("[data-demo-billing]");
const payouts = Array.from(billing.querySelectorAll("[data-payout]"), (row) => ({
  row,
  amount: row.querySelector("[data-payout-amount]"),
  note: row.querySelector("[data-payout-note]"),
  badge: row.querySelector("[data-payout-badge]"),
  primary: row.querySelector("[data-payout-primary]"),
  secondary: row.querySelector("[data-payout-secondary]"),
}));
const filters = Array.from(billing.querySelectorAll("[data-payout-filter]"));
const empty = billing.querySelector("[data-payout-empty]");
const feedback = billing.querySelector("[data-payout-feedback]");
const dialog = billing.querySelector("[data-payout-dialog]");
const rateInput = dialog.querySelector('input[name="rate"]');
const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const labels = {
  draft: { title: "To approve", badge: "upcoming", action: "Adjust" },
  approved: { title: "Approved, to pay", badge: "review", action: "Back to draft" },
  paid: { title: "Paid", badge: "complete" },
};
let activeFilter = "all";
let editing;

function renderPayouts() {
  const totals = { draft: 0, approved: 0, paid: 0 };
  payouts.forEach(({ row, amount, note, badge, primary, secondary }) => {
    const { status, minutes, rate, reference } = row.dataset;
    const total = Math.round(Number(minutes) * Number(rate) / 60);
    totals[status] += total;

    row.hidden = activeFilter !== "all" && activeFilter !== status;
    amount.textContent = rupees.format(total);
    note.textContent = `${Math.floor(Number(minutes) / 60)}h ${Number(minutes) % 60}m at ${rupees.format(Number(rate))}/h`;
    if (reference) note.textContent += ` · ${reference}`;
    badge.className = `chip ${labels[status].badge}`;
    badge.textContent = labels[status].title;
    primary.hidden = status === "paid";
    secondary.hidden = status === "paid";
    primary.textContent = status === "draft" ? `Approve ${rupees.format(total)}` : "Mark paid";
    secondary.textContent = labels[status].action ?? "";
  });
  empty.hidden = payouts.some(({ row }) => !row.hidden);
  billing.querySelectorAll("[data-payout-total]").forEach((total) => {
    total.textContent = rupees.format(totals[total.dataset.payoutTotal]);
  });
  billing.dispatchEvent(new Event("firmflow:payoutchange"));
}

function setPayoutStatus(payout, status) {
  const { row, badge } = payout;
  const focused = document.activeElement;
  row.dataset.status = status;
  if (status === "paid") row.dataset.reference = `DEMO-NEFT-${row.dataset.payout.split("-").at(-1)}`;
  renderPayouts();
  if (row.hidden) {
    filters.find((filter) => filter.dataset.payoutFilter === activeFilter).focus();
  } else if (focused.hidden) {
    badge.tabIndex = -1;
    badge.focus();
  }
  feedback.hidden = false;
  feedback.textContent = status === "paid"
    ? `Sample payout ${row.dataset.payout} marked paid with reference ${row.dataset.reference}.`
    : `${row.dataset.payout} moved to ${labels[status].title.toLowerCase()}.`;
}

filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    activeFilter = filter.dataset.payoutFilter;
    filters.forEach((option) => option.setAttribute("aria-pressed", String(option === filter)));
    feedback.hidden = true;
    renderPayouts();
  });
});

payouts.forEach((payout) => {
  const { row, primary, secondary } = payout;
  primary.addEventListener("click", () => setPayoutStatus(payout, row.dataset.status === "draft" ? "approved" : "paid"));
  secondary.addEventListener("click", () => {
    if (row.dataset.status === "approved") {
      setPayoutStatus(payout, "draft");
      return;
    }
    editing = row;
    rateInput.value = row.dataset.rate;
    dialog.returnValue = "";
    dialog.showModal();
  });
});

dialog.addEventListener("close", () => {
  if (dialog.returnValue !== "save") return;
  editing.dataset.rate = rateInput.value;
  renderPayouts();
  feedback.hidden = false;
  feedback.textContent = `Sample hourly rate updated to ${rupees.format(rateInput.valueAsNumber)}.`;
});

billing.querySelector("[data-payout-controls]").hidden = false;
renderPayouts();
