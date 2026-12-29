// Zmień prefiks w każdym programie (także w index.html), żeby dane się nie mieszały
const PREFIX = 'pbn.';

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    // motyw i język leżą jako zwykły tekst
    return typeof fallback === 'string' ? raw : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch {}
}
