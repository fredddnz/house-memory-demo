// Both views use the same six sample records. The divider only changes the illustration.
const model = $('#model');
const slider = $('#slice');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stories = [
  { id:'water', x:20, y:45, side:'inside', label:'Hot water', reveal:88 },
  { id:'paint', x:55, y:51, side:'outside', label:'Veranda', reveal:16 },
  { id:'roof', x:60, y:26, side:'outside', label:'Roof', reveal:0 },
  { id:'fan', x:29, y:25, side:'inside', label:'Heat pump', reveal:100 },
  { id:'rain', x:33, y:35, side:'outside', label:'Gutters', reveal:0 },
  { id:'leaf', x:78, y:64, side:'both', label:'Garden', reveal:45 }
].map(point => ({ ...point, entry:entries.find(entry => entry.icon === point.id) }));

let chapter = -1;
let frame;
let split = Number(slider.value);
const defaultSplit = 45;
const tourLength = 3;

// A short sweep of fireflies settles into a static constellation.
const dust = el('div', '', 'stardust');
dust.setAttribute('aria-hidden', 'true');
for (let i = 0; i < 30; i++) {
  const point = el('i');
  const angle = i * 2.4;
  const radius = 52 + 17 * Math.sin(9 * i);
  point.style.left = (50 + Math.cos(angle) * radius) + '%';
  point.style.top = (48 + Math.sin(angle) * radius * .77) + '%';
  point.style.setProperty('--delay', (i % 10) * .09 + 's');
  dust.append(point);
}
model.before(dust);

function lightRoom() {
  const target = stories.find(({ spot }) => !spot.hidden &&
    (spot.matches(':focus-visible, .current') ||
      (matchMedia('(hover: hover)').matches && spot.matches(':hover'))));
  model.classList.toggle('lit', Boolean(target));
  if (target) {
    model.style.setProperty('--lit-x', target.x + '%');
    model.style.setProperty('--lit-y', target.y + '%');
  }
}
for (const story of stories) {
  const spot = el('button', '', 'spot');
  spot.setAttribute('aria-label', story.entry.title);
  spot.setAttribute('aria-haspopup', 'dialog');
  spot.style.left = story.x + '%';
  spot.style.top = story.y + '%';
  spot.append(el('span', story.label));
  for (const event of ['mouseenter', 'mouseleave', 'focus', 'blur']) {
    spot.addEventListener(event, lightRoom);
  }
  spot.onclick = () => inspect(story.entry);
  $('#spots').append(spot);
  story.spot = spot;
}

function renderSlice(value) {
  split = Math.min(100, Math.max(0, value));
  slider.value = Math.round(split);
  slider.setAttribute('aria-valuetext', slider.value + '% interior visible');
  model.style.setProperty('--slice', split + '%');
  $('.compare').style.setProperty('--slice', split + '%');
  for (const point of stories) {
    const visible = point.side === 'both' ||
      (point.side === 'inside' ? point.x < split : point.x > split);
    const selected = point === stories[chapter];
    point.spot.hidden = !visible || Math.abs(split - point.x) < 5 || (chapter !== -1 && !selected);
    point.spot.classList.toggle('current', selected);
  }
  lightRoom();
}

function reveal(value) {
  cancelAnimationFrame(frame);
  if (reduceMotion.matches || value === split) return renderSlice(value);
  const start = performance.now();
  const from = split;
  function step(now) {
    const progress = Math.min(1, Math.max(0, (now - start) / 680));
    renderSlice(from + (value - from) * (1 - (1 - progress) ** 3));
    if (progress < 1) frame = requestAnimationFrame(step);
  }
  frame = requestAnimationFrame(step);
}

slider.oninput = () => {
  cancelAnimationFrame(frame);
  renderSlice(Number(slider.value));
};
$('#interior').onclick = () => reveal(100);
$('#exterior').onclick = () => reveal(0);
$('#intro-help').onclick = () => $('#guide').showModal();

function drag(event) {
  const rect = model.getBoundingClientRect();
  renderSlice((event.clientX - rect.left) * 100 / rect.width);
}
model.onpointerdown = event => {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('button')) return;
  cancelAnimationFrame(frame);
  model.setPointerCapture(event.pointerId);
  if (event.pointerType !== 'touch') drag(event);
};
model.onpointerup = event => {
  if (model.hasPointerCapture(event.pointerId)) drag(event);
};
model.onpointermove = event => {
  if (model.hasPointerCapture(event.pointerId)) drag(event);
};

// The guided path covers a document, a recollection and an unresolved question.
function setChapter(index) {
  chapter = index;
  $('#tour').hidden = index < 0;
  $('#opening').hidden = index >= 0;
  if (index < 0) {
    reveal(defaultSplit);
    $('#tour-start').focus({ preventScroll:true });
    return;
  }
  const { entry, reveal: target } = stories[index];
  const kicker = el('p', (index + 1) + ' / ' + tourLength + '   ·   ' + labels[entry.kind], 'place');
  const heading = el('h2', entry.title);
  heading.tabIndex = -1;
  $('#chapter').replaceChildren(kicker, heading, el('p', entry.summary, 'lead'), sourceText(entry));
  $('#previous').disabled = index === 0;
  $('#next').textContent = index === tourLength - 1 ? 'View all records' : 'Next story';
  heading.focus({ preventScroll:true });
  reveal(target);
}

$('#tour-start').onclick = () => setChapter(0);
$('#tour-end').onclick = () => setChapter(-1);
$('#previous').onclick = () => setChapter(chapter - 1);
$('#next').onclick = () => {
  if (chapter < tourLength - 1) return setChapter(chapter + 1);
  setChapter(-1);
  location.hash = 'records-view';
};
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && chapter >= 0 && !$('#home').hidden && !$('dialog[open]')) setChapter(-1);
});
renderSlice(defaultSplit);
if (!$('#home').hidden && !reduceMotion.matches) {
  renderSlice(0);
  reveal(defaultSplit);
}
window.addEventListener('hashchange', () => {
  if ($('#home').hidden && chapter !== -1) setChapter(-1);
});
