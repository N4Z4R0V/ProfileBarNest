import { load, save } from './storage.js';

const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const newPart = () => ({ id: id(), length: '', qty: '1', left: '', right: '' });
export const newOffcut = () => ({ id: id(), length: '', qty: '1' });

const text = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, 200) : '');

// Porządkuje dane z pamięci lub z pliku: tylko znane pola
export function clean(data = {}) {
  const rows = (list, make) => (Array.isArray(list) ? list : []).map((row) => {
    const out = make();
    for (const key of Object.keys(out)) if (row?.[key] !== undefined) out[key] = text(row[key]) || (key === 'id' ? out.id : '');
    return out;
  });
  return {
    name: text(data.name),
    // starsze projekty miały oznaczenie przy każdym elemencie: zbieramy je w jedno
    mark: text(data.mark ?? [...new Set((Array.isArray(data.parts) ? data.parts : []).map((p) => p?.label).filter(Boolean))].join(', ')),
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
