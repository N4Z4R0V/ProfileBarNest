export function registerServiceWorker(banner, button) {
  if (!('serviceWorker' in navigator)) return;
  let accepted = false;

  navigator.serviceWorker.register('./sw.js').then((reg) => {
    const offer = (worker) => {
      banner.hidden = false;
      button.onclick = () => {
        accepted = true;
        worker.postMessage('skipWaiting');
      };
    };
    if (reg.waiting) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) offer(worker);
      });
    });
  });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (accepted) location.reload();
  });
}
