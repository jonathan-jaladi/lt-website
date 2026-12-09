document.querySelectorAll("[data-demo-collection]").forEach((collection) => {
  const filters = Array.from(collection.querySelectorAll("[data-demo-filter]"));
  const items = Array.from(collection.querySelectorAll("[data-demo-item]"));
  const empty = collection.querySelector("[data-demo-empty]");
  const form = collection.querySelector("[data-demo-search]");
  let active = "all";
  let term = "";

  function refresh() {
    items.forEach((item) => {
      const matchesFilter = active === "all" || item.dataset.demoItem === active;
      item.hidden = !matchesFilter || !item.textContent.toLowerCase().includes(term);
    });
    empty.hidden = items.some((item) => !item.hidden);
  }

  filters.forEach((filter) => {
    filter.addEventListener("click", () => {
      active = filter.dataset.demoFilter;
      filters.forEach((option) => option.setAttribute("aria-pressed", String(option === filter)));
      refresh();
    });
  });
  collection.querySelector(".workspace-filters").hidden = false;
  if (form) {
    const search = form.elements.namedItem("search");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      term = search.value.trim().toLowerCase();
      refresh();
    });
    search.addEventListener("input", () => {
      if (!search.value && term) {
        term = "";
        refresh();
      }
    });
    form.hidden = false;
  }
});

const formPreview = document.querySelector("[data-demo-form-preview]");
formPreview.addEventListener("submit", (event) => {
  event.preventDefault();
  const selection = new FormData(formPreview);
  window.location.hash = `firmflow-templates/${selection.get("template")}/${selection.get("client")}`;
});
formPreview.hidden = false;
