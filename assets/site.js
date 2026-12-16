const menuButton = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");

if (menuButton && nav) {
  const setMenu = (open) => {
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.textContent = open ? "Close" : "Menu";
    nav.classList.toggle("is-collapsed", !open);
  };
  setMenu(false);
  menuButton.hidden = false;
  menuButton.addEventListener("click", () => {
    setMenu(menuButton.getAttribute("aria-expanded") !== "true");
  });
  menuButton.closest("nav").addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menuButton.focus();
    }
  });
}

document.querySelectorAll("[data-track]").forEach((element) => {
  element.addEventListener("click", () => {
    window.plausible?.("CTA Click", { props: { label: element.dataset.track } });
  });
});

document.querySelectorAll("[data-tabs]").forEach((group) => {
  const tablist = group.querySelector("[data-tablist]");
  const tabs = Array.from(tablist.querySelectorAll("button"));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const demoWorkspace = group.hasAttribute("data-demo-workspace");
  const lookupModes = group.hasAttribute("data-demo-lookup-modes");

  const select = (active) => {
    tabs.forEach((tab, index) => {
      const selected = index === active;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[index].hidden = !selected;
    });
  };

  tablist.setAttribute("role", "tablist");
  tabs.forEach((tab, index) => {
    tab.setAttribute("role", "tab");
    panels[index].setAttribute("role", "tabpanel");
    panels[index].setAttribute("aria-labelledby", tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener("click", () => {
      select(index);
      if (demoWorkspace) {
        window.location.hash = panels[index].id;
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      if (lookupModes) window.location.hash = index === 1 ? "firmflow-lookup/documents" : "firmflow-lookup";
    });
  });
  tablist.addEventListener("keydown", (event) => {
    const current = tabs.indexOf(event.target);
    const next = {
      ArrowLeft: (current + tabs.length - 1) % tabs.length,
      ArrowRight: (current + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    if (demoWorkspace || lookupModes) tabs[next].click();
    else select(next);
    tabs[next].focus();
  });
  if (demoWorkspace) {
    const selectFromLocation = () => {
      const panelId = window.location.hash.slice(1).split("/")[0];
      select(Math.max(0, panels.findIndex((panel) => panel.id === panelId)));
    };
    window.addEventListener("hashchange", selectFromLocation);
    selectFromLocation();
  } else if (lookupModes) {
    const selectFromLocation = () => select(window.location.hash === "#firmflow-lookup/documents" ? 1 : 0);
    window.addEventListener("hashchange", selectFromLocation);
    selectFromLocation();
  } else {
    select(0);
  }
  tablist.hidden = false;

  if (demoWorkspace) {
    group.querySelector(".skip-link").addEventListener("click", (event) => {
      event.preventDefault();
      panels.find((panel) => !panel.hidden).focus();
    });
    const questionsButton = group.querySelector("[data-demo-tab]");
    const lookupPanel = document.getElementById(questionsButton.dataset.demoTab);
    const lookupTab = tabs[panels.indexOf(lookupPanel)];
    questionsButton.hidden = false;
    questionsButton.addEventListener("click", () => {
      lookupTab.click();
      lookupPanel.focus({ preventScroll: true });
    });
  }
});

document.querySelectorAll("[data-archive-estimator]").forEach((tool) => {
  const controls = tool.querySelector("fieldset");
  const { archiveGb, staff, minutes } = controls.elements;
  const archiveLabel = archiveGb.parentElement.querySelector("[data-range-value]");
  const staffLabel = staff.parentElement.querySelector("[data-range-value]");
  const minutesLabel = minutes.parentElement.querySelector("[data-range-value]");
  const hoursOut = tool.querySelector("[data-estimator-hours]");
  const storageOut = tool.querySelector("[data-estimator-storage]");
  const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
  const formatStorage = (gb) => (gb >= 1000 ? `${number.format(gb / 1000)} TB` : `${number.format(gb)} GB`);

  const update = () => {
    const gb = archiveGb.valueAsNumber;
    const people = staff.valueAsNumber;
    const mins = minutes.valueAsNumber;
    archiveLabel.value = formatStorage(gb);
    staffLabel.value = number.format(people);
    minutesLabel.value = `${number.format(mins)} min`;
    hoursOut.textContent = number.format((people * mins * 22) / 60);
    storageOut.textContent = formatStorage(Math.round(gb * 0.2));
  };

  controls.addEventListener("input", update);
  controls.disabled = false;
  update();
});

document.querySelectorAll("[data-workload]").forEach((tool) => {
  const controls = tool.querySelector("fieldset");
  const { clients, tasks: tasksPerClient, minutes } = controls.elements;
  const fields = [clients, tasksPerClient, minutes].map((input) => ({
    input,
    label: input.parentElement.querySelector("[data-range-value]"),
  }));
  const hours = tool.querySelector("[data-workload-hours]");
  const tasks = tool.querySelector("[data-workload-tasks]");
  const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });

  const update = () => {
    fields.forEach(({ input, label }) => {
      label.value = number.format(input.valueAsNumber);
    });
    const monthlyTasks = clients.valueAsNumber * tasksPerClient.valueAsNumber;
    tasks.textContent = number.format(monthlyTasks);
    hours.textContent = number.format(monthlyTasks * minutes.valueAsNumber / 60);
  };

  controls.addEventListener("input", update);
  controls.disabled = false;
  update();
});

document.querySelectorAll("[data-dashboard]").forEach((dashboard) => {
  const rows = Array.from(dashboard.querySelectorAll("[data-task-status]"), (row) => ({
    row,
    statuses: row.dataset.taskStatus.split(" "),
  }));
  const count = dashboard.querySelector("[data-task-count]");
  const toolbar = dashboard.querySelector(".task-toolbar");
  const table = dashboard.querySelector(".tasks");

  dashboard.querySelectorAll("[data-stat]").forEach((stat) => {
    const control = document.createElement("button");
    control.type = "button";
    control.className = stat.className;
    control.dataset.taskFilter = stat.dataset.stat;
    control.setAttribute("aria-controls", table.id);
    control.setAttribute("aria-pressed", "false");
    control.append(...stat.childNodes);
    control.querySelector("strong").textContent = rows.filter(({ statuses }) => statuses.includes(stat.dataset.stat)).length;
    stat.replaceWith(control);
  });

  const controls = dashboard.querySelectorAll("[data-task-filter]");
  const showTasks = (filter) => {
    let shown = 0;
    rows.forEach(({ row, statuses }) => {
      const matches = filter === "all" || statuses.includes(filter);
      row.hidden = !matches;
      if (matches) shown += 1;
    });
    controls.forEach((control) => {
      control.setAttribute("aria-pressed", String(control.dataset.taskFilter === filter));
    });
    count.textContent = `${shown} of ${rows.length} example tasks`;
  };

  toolbar.hidden = false;
  showTasks("all");
  controls.forEach((control) => {
    control.addEventListener("click", () => showTasks(control.dataset.taskFilter));
  });
});

// Header shadow once the page scrolls.
const header = document.querySelector(".site-header");
if (header) {
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

// Fade sections in as they scroll into view.
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const items = document.querySelectorAll(".reveal");
  if (items.length) {
    document.documentElement.classList.add("reveal-ready");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  }
}
