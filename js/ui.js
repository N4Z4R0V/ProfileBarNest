import { icon } from './icons.js';
import { t, locale } from './i18n.js';

export const num = (v) => {
  const n = Number(String(v).trim().replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
};
const fmt = (n, digits = 1) => n.toLocaleString(locale(), { maximumFractionDigits: digits, useGrouping: false });
const angle = (v) => (v === '' || v === undefined ? '90' : v);

export function el(tag, className = '', ...children) {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
}

// Okienko w stylu aplikacji zamiast systemowych alert() i confirm()
export function ask(message, okLabel = 'OK', cancelLabel = '') {
  const button = (value, label, className) => Object.assign(el('button', className, label), { value });
  const actions = el('div', 'mt-4 flex justify-end gap-2');
  if (cancelLabel) actions.append(button('cancel', cancelLabel, 'btn'));
  actions.append(button('ok', okLabel, 'btn btn-main'));
  const form = el('form', '', el('p', '', message), actions);
  form.method = 'dialog';
  const dialog = el('dialog', 'dialog', form);
  document.body.append(dialog);
  dialog.showModal();
  return new Promise((resolve) => dialog.addEventListener('close', () => {
    dialog.remove();
    resolve(dialog.returnValue === 'ok');
  }));
}

function field(row, key, labelKey, extra = {}) {
  const input = el('input', 'input');
  Object.assign(input, { value: row[key], autocomplete: 'off' }, extra);
  input.dataset.key = key;
  return el('label', extra.wrap ?? '', el('span', 'text-sm text-muted', t(labelKey)), input);
}

function removeButton(onclick) {
  const b = el('button', 'btn self-end');
  b.type = 'button';
  b.innerHTML = icon('delete');
  b.title = t('remove');
  b.setAttribute('aria-label', t('remove'));
  b.onclick = onclick;
  return b;
}

export function partRow(part, onRemove) {
  // nazwy kolumn są raz, nad listą; pola dostają je jako aria-label
  const cell = (key, inputMode, extra = {}) => {
    const input = field(part, key, key, { inputMode, ...extra }).querySelector('input');
    input.setAttribute('aria-label', t(key));
    return input;
  };
  const angleCell = (key) => {
    const input = cell(key, 'decimal', { placeholder: '90' });
    input.dataset.angle = '';
    return input;
  };
  const row = el('div', 'part-row',
    cell('length', 'decimal'), cell('qty', 'numeric'), angleCell('left'), angleCell('right'), removeButton(onRemove));
  row.dataset.id = part.id;
  return row;
}

export function offcutRow(offcut, onRemove) {
  const row = el('div', 'flex gap-2',
    field(offcut, 'length', 'length', { inputMode: 'decimal', wrap: 'flex-1' }),
    field(offcut, 'qty', 'qty', { inputMode: 'numeric', wrap: 'w-20' }),
    removeButton(onRemove));
  row.dataset.id = offcut.id;
  return row;
}

const colors = ['bg-part-1', 'bg-part-2', 'bg-part-3', 'bg-part-4', 'bg-part-5', 'bg-part-6'];

// Ukośne końce: dłuższy wymiar u góry
const slant = (a) => Math.min(14, Math.abs(90 - num(angle(a))) / 3) || 0;
const shape = (left, right) => `polygon(0 0, 100% 0, calc(100% - ${slant(right)}px) 100%, ${slant(left)}px 100%)`;

// Linia cięcia leży dokładnie na krawędzi elementu, prosta lub ukośna
function cutLine(side, a) {
  const line = el('span', `absolute inset-y-0 bg-cut ${side === 'left' ? 'left-0' : 'right-0'}`);
  line.style.width = `${slant(a) + 2}px`;
  line.style.clipPath = side === 'left'
    ? 'polygon(0 0, 2px 0, 100% 100%, calc(100% - 2px) 100%)'
    : 'polygon(calc(100% - 2px) 0, 100% 0, 2px 100%, 0 100%)';
  return line;
}

export function renderResult(result, project, onToggle) {
  const done = new Set(project.done);
  const kerf = Math.max(0, num(project.kerf) || 0);
  const types = new Map();
  const typeOf = (p) => {
    const key = `${p.size}|${angle(p.left)}|${angle(p.right)}`;
    if (!types.has(key)) types.set(key, { piece: p, count: 0, color: colors[types.size % colors.length] });
    return types.get(key);
  };
  result.bars.forEach((b) => b.pieces.forEach((p) => typeOf(p).count++));

  const stats = [
    ['newBars', fmt(result.stats.newBars)],
    ['offcutBars', fmt(result.stats.offcutBars)],
    ['totalLength', `${fmt(result.stats.total)} mm`],
    ['usedLength', `${fmt(result.stats.used)} mm`],
    ['remnants', `${fmt(result.stats.remnants)} mm`],
    ['efficiency', `${fmt(result.stats.efficiency)}%`],
  ];
  document.querySelector('#stats').replaceChildren(...stats.map(([key, value]) =>
    el('div', 'card text-center', el('div', 'text-xl font-bold tabular-nums', value), el('div', 'text-sm text-muted', t(key)))));

  const table = el('table', 'w-full text-left tabular-nums');
  const line = (cells, tag) => el('tr', 'border-b border-border', ...cells.map((c) => el(tag, 'py-1 pr-2', c)));
  table.append(line([t('length'), t('left'), t('right'), t('qty')], 'th'));
  for (const { piece, count } of types.values()) {
    table.append(line([fmt(piece.size / 1000, 3), angle(piece.left), angle(piece.right), String(count)], 'td'));
  }
  document.querySelector('#summary').replaceChildren(table);

  document.querySelector('#bars').replaceChildren(...result.bars.map((bar, index) => {
    const percent = (mm) => `${(mm / bar.length) * 100}%`;
    const strip = el('div', 'flex h-12 overflow-hidden rounded-ui border border-border bg-bg');
    const chips = el('div', 'mt-2 flex flex-wrap gap-2');
    const block = (className, width) => {
      const b = el('div', `shrink-0 ${className}`);
      b.style.width = percent(width);
      return b;
    };
    bar.pieces.forEach((p, i) => {
      const isDone = done.has(p.key);
      const { color } = typeOf(p);
      const length = fmt(p.size / 1000, 3);
      const angles = `${angle(p.left)}° / ${angle(p.right)}°`;
      strip.append(block('', kerf));

      const segment = el('button', `@container relative shrink-0 overflow-hidden whitespace-nowrap text-center text-sm font-bold ${isDone ? 'bg-border text-muted line-through' : `${color} text-white`}`,
        el('span', 'block', length), el('span', 'block text-xs font-normal @max-[4.5rem]:hidden', angles));
      segment.style.width = percent(p.size / 1000);
      segment.style.clipPath = shape(p.left, p.right);
      segment.append(cutLine('left', p.left), cutLine('right', p.right));
      segment.title = `${length} mm, ${angles}`;
      segment.tabIndex = -1;

      const chip = el('button', `btn ${isDone ? 'text-muted line-through' : ''}`,
        el('span', `size-3 shrink-0 rounded-full ${color}`),
        el('span', 'tabular-nums', `${length} mm`), el('span', 'text-sm text-muted', angles));
      if (isDone) chip.append(el('span', 'text-sm text-success', `✓ ${t('cut')}`));
      chip.setAttribute('aria-pressed', String(isDone));

      for (const b of [segment, chip]) {
        b.type = 'button';
        b.onclick = () => onToggle(p.key);
      }
      strip.append(segment);
      chips.append(chip);
    });

    const title = `${t(bar.offcut ? 'offcut' : 'bar')} ${index + 1} · ${fmt(bar.length, 3)} mm`;
    return el('article', 'card break-inside-avoid',
      el('div', 'mb-2 flex flex-wrap justify-between gap-2 font-bold',
        el('span', '', title), el('span', 'tabular-nums', `${t('remnant')}: ${fmt(bar.remnant, 3)} mm`)),
      strip, chips);
  }));
}
