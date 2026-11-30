const filters = document.querySelectorAll('[data-filter]');
const entries = document.querySelectorAll('[data-evidence]');
const count = document.querySelector('#entry-count');

for (const filter of filters) {
  filter.addEventListener('click', () => {
    const value = filter.dataset.filter;
    let visible = 0;
    for (const entry of entries) {
      entry.hidden = value !== 'all' && entry.dataset.evidence !== value;
      if (!entry.hidden) visible += 1;
    }
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button === filter));
    }
    count.textContent = visible === 1 ? '1 entry' : visible + ' entries';
  });
}
