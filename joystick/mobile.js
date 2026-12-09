/**
 * Mejoras para móvil:
 * - Ajusta el tamaño del juego para llenar el espacio libre (CSS zoom, nítido con SVG).
 * - Pantalla completa al pulsar PLAY (Android).
 * - Mantiene la pantalla encendida mientras se juega (Wake Lock).
 * - Pausa automáticamente si se sale de la app o se bloquea el móvil.
 */
(function () {
  const root = document.documentElement;
  const forced = /[?&]joystick=1/.test(location.search);
  const isTouch = () => root.classList.contains('vjoy-touch') || forced;

  const TOP_BAR = 52;   // franja para los botones de pausa / sonido
  const GAP = 12;

  // Mismo tamaño que en joystick.css (base + 22px de margen táctil por lado)
  function joySize() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const base = vh >= vw ? Math.min(vw * 0.46, 210) : Math.min(vh * 0.34, 170);
    return { w: base + 44, h: base + 44 };
  }

  function fit() {
    const ui = document.getElementById('game-ui');
    const maze = document.getElementById('maze');
    const top = document.getElementById('row-top');
    const bottom = document.getElementById('bottom-row');
    if (!ui || !maze || !maze.offsetWidth) return;

    if (!isTouch()) {
      ui.style.zoom = '';
      ui.style.paddingTop = '';
      return;
    }

    const natW = maze.offsetWidth;
    const natH = top.offsetHeight + maze.offsetHeight + bottom.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const joy = joySize();
    let availW;
    let availH;
    let padTop;

    if (vh >= vw) {
      // Vertical: juego arriba, joystick abajo
      availW = vw - 8;
      availH = vh - TOP_BAR - joy.h - 18 - GAP;
      padTop = TOP_BAR;
    } else {
      // Horizontal: joystick a la izquierda, juego centrado en el resto
      availW = vw - 2 * (joy.w + 24);
      availH = (vh - 12) * 0.96;
      padTop = 4;
    }

    const z = Math.max(0.5, Math.min(availW / natW, availH / natH));
    ui.style.zoom = z.toFixed(3);
    // El padding también se escala con zoom: compensarlo
    ui.style.paddingTop = `${padTop / z}px`;
    if (window.vjoyLayoutFloat) window.vjoyLayoutFloat();
  }

  // --- Pantalla encendida ---
  let wakeLock = null;
  async function keepAwake() {
    try {
      if ('wakeLock' in navigator && document.visibilityState === 'visible') {
        wakeLock = await navigator.wakeLock.request('screen');
      }
    } catch (e) { /* no soportado o denegado */ }
  }

  // --- Pausa automática ---
  let started = false;
  function isPaused() {
    const b = document.getElementById('pause-button');
    return b && b.textContent.trim() === 'play_arrow';
  }
  function pressEsc() {
    const e = new Event('keydown');
    e.keyCode = 27;
    window.dispatchEvent(e);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (started && !isPaused()) pressEsc();
    } else if (started) {
      keepAwake();
    }
  });

  function onPlay() {
    started = true;
    if (isTouch()) {
      const fs = root.requestFullscreen || root.webkitRequestFullscreen;
      if (fs && !document.fullscreenElement) {
        try {
          const p = fs.call(root, { navigationUI: 'hide' });
          if (p && p.catch) p.catch(() => {});
        } catch (e) { /* iPhone no lo permite */ }
      }
    }
    keepAwake();
    // El joystick aparece ahora: recalcular
    requestAnimationFrame(fit);
    setTimeout(fit, 400);
  }

  function init() {
    const btn = document.getElementById('game-start');
    if (btn) btn.addEventListener('click', onPlay);
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', () => setTimeout(fit, 300));
    document.addEventListener('fullscreenchange', () => setTimeout(fit, 150));
    // El juego crea el laberinto en window.onload
    window.addEventListener('load', () => setTimeout(fit, 0));
    fit();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());

// Modo sin conexión (solo en https o localhost)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
