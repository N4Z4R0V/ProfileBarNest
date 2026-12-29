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

// Zainstalowana aplikacja zachowuje się jak program: bez powiększania dwoma palcami.
// W zwykłej karcie przeglądarki powiększanie zostaje.
export function lockZoom() {
  document.querySelector('meta[name="viewport"]').content += ', maximum-scale=1, user-scalable=no';
  document.documentElement.style.touchAction = 'pan-x pan-y';
  // iOS ignoruje meta viewport
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  // gładzik na komputerze zgłasza uszczypnięcie jako kółko z Ctrl
  window.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
}

if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) lockZoom();
