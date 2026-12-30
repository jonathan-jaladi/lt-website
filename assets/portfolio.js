const filters = document.querySelector('.project-filters');
const cards = document.querySelectorAll('.engineering article');
const count = document.querySelector('#project-count');

filters.hidden = false;
for (const button of filters.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    for (const active of filters.querySelectorAll('[aria-pressed="true"]')) {
      active.setAttribute('aria-pressed', 'false');
    }
    button.setAttribute('aria-pressed', 'true');
    const domain = button.dataset.filter;
    let visible = 0;
    for (const card of cards) {
      const matches = domain === 'all' || card.dataset.domain.split(' ').includes(domain);
      card.hidden = !matches;
      visible += Number(matches);
    }
    count.textContent = `${visible} projects shown`;
  });
}
