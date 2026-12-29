import { load, save } from './storage.js';

const modes = ['system', 'light', 'dark'];
const media = matchMedia('(prefers-color-scheme: dark)');
let mode = load('theme', 'system');
if (!modes.includes(mode)) mode = 'system';

export const themeMode = () => mode;

export function applyTheme() {
  const dark = mode === 'dark' || (mode === 'system' && media.matches);
  document.documentElement.classList.toggle('dark', dark);
}

export function nextTheme() {
  mode = modes[(modes.indexOf(mode) + 1) % modes.length];
  save('theme', mode);
  applyTheme();
}

media.addEventListener('change', applyTheme);
