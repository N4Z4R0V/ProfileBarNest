import { icon } from './icons.js';
import { t, locale, toggleLang, translate } from './i18n.js';
import { load, save } from './storage.js';
import { applyTheme, nextTheme, themeMode } from './theme.js';
import { registerServiceWorker } from './pwa.js';
import { optimize } from './optimizer.js';
import * as store from './projects.js';
import { num, el, ask, partRow, offcutRow, renderResult } from './ui.js';

const $ = (s) => document.querySelector(s);
const settings = ['mark', 'stockLength', 'kerf', 'strategy'];
let angles = load('angles', ['90', '45']);

if (!store.current()) store.add({ name: t('untitled') });

// nazwa, powłoka i oznaczenie nad mapą i na wydruku
function showTitle() {
  const p = store.current();
  $('#printName').textContent = [p.name, p.coating && t(p.coating), p.mark].filter(Boolean).join(' · ');
}

function renderMap() {
  const p = store.current();
  const stockLength = num(p.stockLength);
  const settingsOk = stockLength > 0;
  const parts = p.parts.map((x) => ({ ...x, length: num(x.length) || 0, qty: num(x.qty) || 0 }));
  const offcuts = p.offcuts.map((x) => ({ length: num(x.length) || 0, qty: num(x.qty) || 0 }));
  const result = optimize({
    stockLength: settingsOk ? stockLength : 0, kerf: num(p.kerf) || 0, strategy: p.strategy,
    parts: settingsOk ? parts : [], offcuts,
  });

  renderResult(result, p, (key) => {
    p.done = p.done.includes(key) ? p.done.filter((k) => k !== key) : [...p.done, key];
    store.persist();
    renderMap();
  });

  const tooLong = [...new Set(result.unplaced.map((x) => `${(x.size / 1000).toLocaleString(locale(), { useGrouping: false })} mm`))];
  const warnings = $('#warnings');
  warnings.hidden = settingsOk && !tooLong.length;
  warnings.textContent = !settingsOk ? t('badSettings') : t('tooLong') + tooLong.join(', ');
  const bad = new Set(result.unplaced.map((x) => x.id));
  document.querySelectorAll('#parts > [data-id]').forEach((row) => row.classList.toggle('border-danger', bad.has(row.dataset.id)));
  $('#empty').hidden = result.bars.length > 0 || !warnings.hidden;
  $('#stats').hidden = !result.bars.length;
  showTitle();
}

function renderAll() {
  const p = store.current();
  translate();
  document.title = `ProfileBarNest — ${p.name}`;
  $('#lang').textContent = locale().toUpperCase();
  $('#theme').innerHTML = icon(themeMode());
  $('#theme').title = t(themeMode());
  $('#theme').setAttribute('aria-label', t(themeMode()));
  $('#date').textContent = new Date().toLocaleDateString(locale());
  $('#projects').replaceChildren(...Object.entries(store.projects).map(([key, x]) =>
    new Option(x.name || t('untitled'), key, false, key === store.currentId)));
  $('#projectName').value = p.name;
  $('#projectTitle').textContent = p.name || t('untitled');
  for (const key of settings) $(`#${key}`).value = p[key];
  showCoating();
  renderRows();
  renderMap();
}

function renderRows() {
  const p = store.current();
  const remover = (list, item) => () => {
    p[list] = p[list].filter((x) => x !== item);
    if (list === 'parts') {
      p.done = p.done.filter((k) => !k.startsWith(`${item.id}#`));
      if (!p.parts.length) p.parts.push(store.newPart());
    }
    store.persist();
    renderRows();
    renderMap();
  };
  $('#parts').replaceChildren(...p.parts.map((x) => partRow(x, remover('parts', x))));
  $('#offcuts').replaceChildren(...p.offcuts.map((x) => offcutRow(x, remover('offcuts', x))));
}

function bindRows(selector, list) {
  $(selector).addEventListener('input', (e) => {
    const p = store.current();
    const item = p[list].find((x) => x.id === e.target.closest('[data-id]').dataset.id);
    const { key } = e.target.dataset;
    item[key] = e.target.value;
    // inny wymiar lub kąt to inny element: zdejmij oznaczenia "wycięte"
    if (list === 'parts' && ['length', 'left', 'right'].includes(key)) p.done = p.done.filter((k) => !k.startsWith(`${item.id}#`));
    store.persist();
    renderMap();
  });
}
bindRows('#parts', 'parts');
bindRows('#offcuts', 'offcuts');

// Historia kątów: własne menu pod polem (systemowej listy datalist nie da się ostylować)
const angleMenu = el('div', 'menu');
angleMenu.hidden = true;
document.body.append(angleMenu);
// mousedown nie może zabrać kursora z pola, zanim kliknięcie dojdzie do menu
angleMenu.addEventListener('mousedown', (e) => e.preventDefault());

function showAngles(input) {
  angleMenu.replaceChildren(...[...angles].sort((a, b) => num(b) - num(a)).map((a) => {
    const b = el('button', 'btn', `${a}°`);
    b.type = 'button';
    b.tabIndex = -1;
    b.onclick = () => {
      input.value = a;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.blur();
    };
    return b;
  }));
  const box = input.getBoundingClientRect();
  angleMenu.style.left = `${box.left + scrollX}px`;
  angleMenu.style.top = `${box.bottom + scrollY + 4}px`;
  angleMenu.style.minWidth = `${box.width}px`;
  angleMenu.hidden = false;
}

$('#parts').addEventListener('focusin', (e) => {
  if (!('angle' in e.target.dataset)) return;
  e.target.select();
  showAngles(e.target);
});
$('#parts').addEventListener('focusout', (e) => {
  if (!('angle' in e.target.dataset)) return;
  angleMenu.hidden = true;
  const value = e.target.value.trim();
  if (num(value) > 0 && num(value) < 180 && !angles.includes(value)) {
    angles.push(value);
    save('angles', angles);
  }
});

for (const key of settings) {
  $(`#${key}`).addEventListener('input', (e) => {
    store.current()[key] = e.target.value;
    store.persist();
    showTitle();
    renderMap();
  });
}

function showCoating() {
  document.querySelectorAll('[data-coating]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.coating === store.current().coating)));
}
document.querySelectorAll('[data-coating]').forEach((b) => (b.onclick = () => {
  store.current().coating = b.dataset.coating;
  store.persist();
  showCoating();
  showTitle();
}));

function addRow(list, make, selector) {
  store.current()[list].push(make());
  store.persist();
  renderRows();
  renderMap();
  $(`${selector} > :last-child input`).focus();
}
$('#addPart').onclick = () => addRow('parts', store.newPart, '#parts');
$('#addOffcut').onclick = () => addRow('offcuts', store.newOffcut, '#offcuts');
$('#parts').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); addRow('parts', store.newPart, '#parts'); }
});

$('#pasteAdd').onclick = () => {
  const rows = [];
  let skipped = 0;
  for (const line of $('#pasteText').value.split('\n').filter((l) => l.trim())) {
    const [length, qty = '1', left = '', right = ''] = line.split(/\t|;/).map((c) => c.trim());
    if (!(num(length) > 0)) { skipped++; continue; }
    rows.push({ ...store.newPart(), length, qty: qty || '1', left, right });
  }
  const p = store.current();
  p.parts = [...p.parts.filter((x) => x.length !== ''), ...rows];
  if (!p.parts.length) p.parts.push(store.newPart());
  store.persist();
  renderRows();
  renderMap();
  $('#pasteText').value = '';
  if (skipped) ask(t('pasteBad') + skipped);
};

$('#projects').onchange = (e) => { store.open(e.target.value); renderAll(); };
$('#projectName').addEventListener('input', (e) => {
  store.current().name = e.target.value;
  store.persist();
  $('#projects').selectedOptions[0].textContent = e.target.value || t('untitled');
  showTitle();
  $('#projectTitle').textContent = e.target.value || t('untitled');
});
$('#new').onclick = () => { store.add({ name: t('untitled') }); renderAll(); };
$('#duplicate').onclick = () => {
  const copy = structuredClone(store.current());
  store.add({ ...copy, name: `${copy.name} (${t('copy')})`, done: [] });
  renderAll();
};
$('#remove').onclick = async () => {
  if (!(await ask(t('confirmDelete'), t('remove'), t('cancel')))) return;
  store.removeCurrent(t('untitled'));
  renderAll();
};

$('#export').onclick = () => {
  const p = store.current();
  const link = el('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' }));
  link.download = `${p.name.replace(/[\\/:*?"<>|]/g, '_') || 'project'}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$('#import').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.parts)) throw new Error('format');
    store.add(data);
    renderAll();
  } catch {
    ask(t('badFile'));
  }
  e.target.value = '';
});

function showTab(tab) {
  $('#main').dataset.active = tab;
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === tab)));
  $('#addPart').classList.toggle('max-lg:hidden', tab !== 'input');
}
document.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));
document.querySelectorAll('[data-icon]').forEach((x) => (x.innerHTML = icon(x.dataset.icon)));
$('#lang').onclick = () => { toggleLang(); renderAll(); };
$('#theme').onclick = () => { nextTheme(); renderAll(); };
$('#print').onclick = () => print();

// zwinięte sekcje zostają zwinięte
const openBoxes = load('open', {});
for (const id of ['boxProject']) {
  const box = $(`#${id}`);
  box.open = openBoxes[id] !== false;
  box.addEventListener('toggle', () => {
    openBoxes[id] = box.open;
    save('open', openBoxes);
  });
}

applyTheme();
showTab('input');
renderAll();
registerServiceWorker($('#update'), $('#reload'));
