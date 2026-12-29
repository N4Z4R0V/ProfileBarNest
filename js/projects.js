import { load, save } from './storage.js';

const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const newPart = () => ({ id: id(), length: '', qty: '1', left: '', right: '' });
export const newOffcut = () => ({ id: id(), length: '', qty: '1' });

const text = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, 200) : '');

// Powłoka to wybór: anodized, raw albo brak. Starsze wersje trzymały tu dowolny tekst,
// a oznaczenie przy każdym elemencie: nic z tego nie ginie, trafia do oznaczenia projektu.
function coatingAndMark(data) {
  const code = (v) => (/^anod/i.test(v) ? 'anodized' : /^(surow|raw)/i.test(v) ? 'raw' : '');
  const old = text(data.coating ?? data.mark);
  const coating = code(old);
  const labels = (Array.isArray(data.parts) ? data.parts : []).map((p) => text(p?.label));
  const extra = [data.coating === undefined && coating ? '' : text(data.mark), coating ? '' : old, ...labels];
  return { coating, mark: [...new Set(extra.filter(Boolean))].join(', ') };
}

// Porządkuje dane z pamięci lub z pliku: tylko znane pola
export function clean(data = {}) {
  const rows = (list, make) => (Array.isArray(list) ? list : []).map((row) => {
    const out = make();
    for (const key of Object.keys(out)) if (row?.[key] !== undefined) out[key] = text(row[key]) || (key === 'id' ? out.id : '');
    return out;
  });
  return {
    name: text(data.name),
    ...coatingAndMark(data),
    stockLength: text(data.stockLength ?? '7040'),
    kerf: text(data.kerf ?? '4'),
    trim: text(data.trim ?? '0'),
    strategy: data.strategy === 'bfd' ? 'bfd' : 'ffd',
    parts: rows(data.parts, newPart),
    offcuts: rows(data.offcuts, newOffcut),
    done: Array.isArray(data.done) ? data.done.filter((k) => typeof k === 'string') : [],
  };
}

const store = load('projects', {});
export const projects = Object.fromEntries(Object.entries(store.list ?? {}).map(([k, v]) => [k, clean(v)]));
export let currentId = projects[store.current] ? store.current : Object.keys(projects)[0];

export const current = () => projects[currentId];
export const persist = () => save('projects', { current: currentId, list: projects });

export function open(key) {
  if (projects[key]) currentId = key;
  persist();
}

export function add(data) {
  const key = id();
  projects[key] = clean(data);
  if (!projects[key].parts.length) projects[key].parts.push(newPart());
  open(key);
}

export function removeCurrent(fallbackName) {
  delete projects[currentId];
  currentId = Object.keys(projects)[0];
  if (!currentId) add({ name: fallbackName });
  persist();
}
