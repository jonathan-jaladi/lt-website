const selection = document.querySelector('#brief-selection');
const options = document.querySelector('#brief-options');
const description = document.querySelector('.contact-form textarea[name="challenge"]');

if (selection && options && description) {
  const choice = new URLSearchParams(window.location.search).get('project');
  const option = Array.from(options.content.children).find(item => item.dataset.project === choice);

  if (option) {
    const kind = option.textContent;
    const projectType = document.querySelector('.contact-form select[name="projectType"]');
    if (projectType && !projectType.value) projectType.value = option.dataset.projectType;
    const prefix = `Project type: ${kind}`;
    selection.textContent = `Selected requirement: ${kind}`;
    selection.hidden = false;
    if (!description.value) description.value = `${prefix}\n\n`;

    const validateDescription = () => {
      const isOnlyProjectType = description.value.trim() === prefix;
      description.setCustomValidity(isOnlyProjectType ? 'Add a short description of what you want to build or solve.' : '');
    };
    validateDescription();
    description.addEventListener('input', validateDescription);
  }
}

for (const map of document.querySelectorAll('[data-capability-map]')) {
  const links = Array.from(map.querySelectorAll('[data-map-link]'));
  const panels = Array.from(map.querySelectorAll('[data-map-panel]'));

  const showDiscipline = active => {
    for (const link of links) {
      const current = link === active;
      link.classList.toggle('is-current', current);
      if (current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.mapPanel !== active.dataset.mapLink;
    }
    map.dispatchEvent(new CustomEvent("studio:discipline", { detail: active.dataset.mapLink }));
  };

  for (const link of links) {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') showDiscipline(link);
    });
    link.addEventListener('focus', () => showDiscipline(link));
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showDiscipline(link);
    });
  }
  if (links.length) showDiscipline(links[0]);
}
