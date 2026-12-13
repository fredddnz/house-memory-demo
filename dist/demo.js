const $ = selector => document.querySelector(selector);
const labels = { document: 'Document', recollection: 'Owner recollection', unknown: 'Unknown' };
const paths = {
  drag:'m8 7-5 5 5 5m8-10 5 5-5 5',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
  play:'M8 5l11 7-11 7z',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.2q-2 1-2 3M12 17h.01',
  location:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  copy:'M8 7h12v15H8zM4 17V2h11',
  eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  down:'m6 9 6 6 6-6', more:'m9 6 6 6-6 6', close:'m6 6 12 12M18 6 6 18',
  print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v8H6z',
  fan:'M3 4h18v10H3zM3 10h18M7 17v2q0 2-2 2M12 17v4M17 17v2q0 2 2 2',
  rain:'M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 2 3 3 0 0 1 1 6M9 13l-2 5m7-5-3 8m7-4-1 3',
  roof:'M2 12 12 3l10 9M5 10v11h14V10M9 21v-7h6v7',
  water:'M12 2q-7 9-7 13a7 7 0 0 0 14 0q0-4-7-13M9 15q0 3 3 3',
  paint:'M3 3h14v6H3zM17 6h4v6h-9v3m-2 0h4v7h-4z',
  leaf:'M6 18Q0 5 21 3 22 24 6 18M3 21l12-12',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3'
};

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', paths[name]);
  svg.append(path);
  return svg;
}
for (const slot of document.querySelectorAll('[data-icon]')) slot.replaceWith(icon(slot.dataset.icon));

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function sourceText(entry) {
  const block = el('div', '', 'evidence');
  if (entry.quote) block.append(el('blockquote', '“' + entry.quote + '”'));
  block.append(el('p', entry.source));
  return block;
}

function inspect(entry) {
  const title = el('h2', entry.title);
  title.id = 'detail-title';
  const included = entry.audience === 'buyer';
  $('#evidence').replaceChildren(
    el('span', labels[entry.kind], 'kind ' + entry.kind), title, el('p', entry.summary),
    el('h3', { document: 'Document excerpt', recollection: 'Owner note', unknown: 'What to check' }[entry.kind]),
    sourceText(entry), el('p', included ? 'Included in buyer copy' : 'Owner only · Excluded from buyer copy', 'scope')
  );
  $('#detail').showModal();
}

$('#help').onclick = () => $('#guide').showModal();
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  };
}

// Positions are relative to the illustrated villa, independent of viewport cropping.
const markers = {
  roof: ['Roof', 28.5, 35], fan: ['Heat pump', 12.5, 59], rain: ['Gutters', 41, 44], paint: ['Veranda', 32, 56]
};
for (const entry of entries) {
  const point = markers[entry.icon];
  if (!point) continue;
  const [name, x, y] = point;
  const pin = el('button', name, 'pin ' + entry.icon);
  pin.style.left = x + '%';
  pin.style.top = y + '%';
  pin.onclick = () => inspect(entry);
  $('#pins').append(pin);
}

const search = $('.search input');
const select = $('select');
const rows = new Map();
for (const entry of entries) {
  const row = el('button', '', 'row');
  const thumb = el('span', '', 'thumb');
  thumb.append(icon(entry.icon));
  const text = el('span');
  text.append(el('strong', entry.title), el('span', labels[entry.kind], 'kind ' + entry.kind));
  row.append(thumb, text);
  if (entry.audience !== 'buyer') {
    const lock = el('span', '', 'lock');
    lock.append(icon('lock'), el('span', 'Owner only', 'sr'));
    row.append(lock);
  }
  row.append(icon('more'));
  row.onclick = () => inspect(entry);
  const pin = $('#pins .' + entry.icon);
  if (pin) {
    for (const [control, peer] of [[row, pin], [pin, row]]) {
      for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
        control.addEventListener(event, () => {
          peer.classList.toggle('related', control.matches(':hover, :focus-visible'));
        });
      }
    }
  }
  $('#rows').append(row);
  rows.set(entry, row);
}

function update() {
  const term = search.value.trim().toLowerCase();
  const matches = filterEntries(entries, select.value).filter(entry =>
    [entry.title, entry.summary, entry.source, entry.quote].join(' ').toLowerCase().includes(term));
  for (const [entry, row] of rows) row.hidden = !matches.includes(entry);
  $('#total').textContent = matches.length + ' of ' + entries.length;
  $('#empty').hidden = matches.length !== 0;
  for (const button of document.querySelectorAll('[data-kind]')) {
    button.setAttribute('aria-pressed', String(button.dataset.kind === select.value));
  }
}

function showGroup(kind) {
  search.value = '';
  select.value = kind;
  update();
  $('#sample').focus({ preventScroll: true });
  $('#sample').scrollIntoView({ block: 'nearest' });
}
$('#reset').onclick = $('#all').onclick = () => showGroup('all');
search.oninput = select.onchange = update;
let offset = 0;
const arcs = [];
for (const [kind, name] of Object.entries(labels)) {
  const count = filterEntries(entries, kind).length;
  const button = el('button', name, 'kind ' + kind);
  button.dataset.kind = kind;
  button.append(el('strong', String(count)));
  button.onclick = () => showGroup(select.value === kind ? 'all' : kind);
  $('#legend').append(button);
  const start = offset;
  offset += 360 * count / entries.length;
  arcs.push('var(--' + kind + ') ' + start + 'deg ' + (offset - 3) + 'deg, transparent 0 ' + offset + 'deg');
}
$('.donut strong').textContent = entries.length;
$('.donut').style.setProperty('--segments', 'conic-gradient(' + arcs.join(',') + ')');
update();

// The buyer view is independent of the current search, visible rows and open dialog.
const copy = buyerCopy(entries);
$('#visibility').textContent = copy.length + ' included   ·   ' + (entries.length - copy.length) + ' owner only';
for (let i = 0; i < entries.length; i++) {
  const segment = el('span', '', i < copy.length ? 'included' : '');
  segment.style.setProperty('--index', i);
  $('#segments').append(segment);
}
$('#included').textContent = copy.length + ' entries';
for (const entry of copy) {
  const section = el('section');
  section.append(el('h2', entry.title), el('strong', labels[entry.kind]), el('p', entry.summary), sourceText(entry));
  $('#published').append(section);
}

function route() {
  const preview = location.hash === '#buyer';
  const records = ['#records-view', '#sample'].includes(location.hash);
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  $('#home').hidden = preview || records;
  $('#workspace').hidden = !records;
  $('#buyer').hidden = !preview;
  document.title = (preview ? 'Buyer copy · ' : records ? 'Records · ' : '') + 'Kōwhai Villa · House Memory';
  window.scrollTo(0, 0);
  if (location.hash === '#sample') {
    $('#sample').focus({ preventScroll: true });
    $('#sample').scrollIntoView({ block: 'nearest' });
  } else if (location.hash) {
    const target = preview ? '#buyer h1' : records ? '#workspace .brand' : '#home h1';
    $(target).focus({ preventScroll: true });
  }
}
$('#print').onclick = () => window.print();
window.addEventListener('hashchange', route);
route();
