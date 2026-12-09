/**
 * Joystick analógico virtual para pacman-js.
 * - Aparece en dispositivos táctiles al pulsar PLAY.
 * - Convierte el ángulo del stick en up/down/left/right y lo envía al juego
 *   mediante el evento 'swipe' que ya escucha GameCoordinator.
 * - Mientras el dedo está fuera de la zona muerta, repite la dirección para
 *   que el giro "en espera" se aplique en cuanto haya hueco en el laberinto.
 */
(function () {
  const DEADZONE = 0.18;      // fracción del radio sin respuesta
  const REPEAT_MS = 90;       // reenvío de la dirección mientras se mantiene
  const HYSTERESIS = 0.08;    // evita parpadeo en las diagonales

  function isTouchDevice() {
    return ('ontouchstart' in window) || navigator.maxTouchPoints > 0
      || window.matchMedia('(pointer: coarse)').matches;
  }

  function init() {
    const zone = document.createElement('div');
    zone.id = 'vjoy-zone';
    zone.innerHTML = '<div id="vjoy-base"><div class="vjoy-arrow up"></div>'
      + '<div class="vjoy-arrow down"></div><div class="vjoy-arrow left"></div>'
      + '<div class="vjoy-arrow right"></div><div id="vjoy-knob"></div></div>';
    document.body.appendChild(zone);

    // Zona flotante: tocar en cualquier punto libre hace aparecer ahí el joystick
    const float = document.createElement('div');
    float.id = 'vjoy-float';
    document.body.appendChild(float);

    const base = zone.querySelector('#vjoy-base');
    const knob = zone.querySelector('#vjoy-knob');

    let activeId = null;
    let center = { x: 0, y: 0 };
    let radius = 1;
    let direction = null;
    let repeatTimer = null;

    const send = (dir) => {
      window.dispatchEvent(new CustomEvent('swipe', { detail: { direction: dir } }));
    };

    const setDirection = (dir) => {
      if (dir === direction) return;
      direction = dir;
      base.dataset.dir = dir || '';
      if (dir) {
        send(dir);
        if (navigator.vibrate) navigator.vibrate(6);
      }
    };

    const update = (clientX, clientY) => {
      let dx = clientX - center.x;
      let dy = clientY - center.y;
      const dist = Math.hypot(dx, dy);
      const max = radius * 0.62;
      if (dist > max) {
        dx = (dx / dist) * max;
        dy = (dy / dist) * max;
      }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;

      if (dist < radius * DEADZONE) {
        setDirection(null);
        return;
      }
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      let horizontal = ax > ay;
      // Histéresis: conservar el eje actual salvo que el otro gane con claridad
      if (direction === 'left' || direction === 'right') {
        horizontal = ax * (1 + HYSTERESIS) > ay;
      } else if (direction === 'up' || direction === 'down') {
        horizontal = ax > ay * (1 + HYSTERESIS);
      }
      setDirection(horizontal ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    };

    const placeAt = (x, y) => {
      const w = zone.offsetWidth;
      const h = zone.offsetHeight;
      const r = base.offsetWidth / 2 + 4;   // que la base quede visible entera
      const cx = Math.min(Math.max(x, r), window.innerWidth - r);
      const cy = Math.min(Math.max(y, r), window.innerHeight - r);
      zone.style.left = `${cx - w / 2}px`;
      zone.style.top = `${cy - h / 2}px`;
      zone.style.bottom = 'auto';
      zone.style.transform = 'none';
    };
    const resetPlace = () => {
      zone.style.left = '';
      zone.style.top = '';
      zone.style.bottom = '';
      zone.style.transform = '';
    };

    let captureEl = zone;
    const start = (e) => {
      if (activeId !== null) return;
      activeId = e.pointerId;
      captureEl = e.currentTarget;
      if (captureEl === float) placeAt(e.clientX, e.clientY);
      captureEl.setPointerCapture(e.pointerId);
      const r = base.getBoundingClientRect();
      // En modo flotante el centro es el punto donde se apoya el dedo
      center = captureEl === float
        ? { x: e.clientX, y: e.clientY }
        : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      radius = r.width / 2;
      base.classList.add('active');
      update(e.clientX, e.clientY);
      clearInterval(repeatTimer);
      repeatTimer = setInterval(() => { if (direction) send(direction); }, REPEAT_MS);
      e.preventDefault();
    };

    const move = (e) => {
      if (e.pointerId !== activeId) return;
      update(e.clientX, e.clientY);
      e.preventDefault();
    };

    const end = (e) => {
      if (e.pointerId !== activeId) return;
      activeId = null;
      clearInterval(repeatTimer);
      knob.style.transform = 'translate(-50%, -50%)';
      resetPlace();
      base.classList.remove('active');
      setDirection(null);
    };

    [zone, float].forEach((el) => {
      el.addEventListener('pointerdown', start);
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      el.addEventListener('lostpointercapture', end);
      // Evita que el control por gestos original (en document) reciba estos toques
      ['touchstart', 'touchmove', 'touchend'].forEach((t) => {
        el.addEventListener(t, (ev) => { ev.stopPropagation(); ev.preventDefault(); },
          { passive: false });
      });
    });

    // Coloca la zona flotante en el espacio libre (debajo o a la izquierda del juego)
    window.vjoyLayoutFloat = () => {
      const maze = document.getElementById('maze');
      const bottomRow = document.getElementById('bottom-row');
      if (!maze || !bottomRow) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vh >= vw) {
        const top = Math.ceil(bottomRow.getBoundingClientRect().bottom) + 4;
        Object.assign(float.style, { left: '0px', top: `${top}px`, width: `${vw}px`, height: `${Math.max(0, vh - top)}px` });
      } else {
        const right = Math.floor(maze.getBoundingClientRect().left) - 4;
        Object.assign(float.style, { left: '0px', top: '0px', width: `${Math.max(0, right)}px`, height: `${vh}px` });
      }
    };

    const show = () => document.body.classList.add('vjoy-visible');
    const startBtn = document.getElementById('game-start');
    if (startBtn) startBtn.addEventListener('click', show);

    // Permite probarlo en escritorio con ?joystick=1
    if (forced) document.body.classList.add('vjoy-force');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  const forced = /[?&]joystick=1/.test(location.search);
  if (isTouchDevice()) document.documentElement.classList.add('vjoy-touch');
  // En vertical, reservar altura bajo el laberinto para el joystick
  // (lo usa GameCoordinator.determineScale al calcular el tamaño del juego)
  if ((isTouchDevice() || forced) && window.innerHeight > window.innerWidth) {
    const size = Math.min(window.innerWidth * 0.46, 210);
    window.VJOY_RESERVE = size + 44 + 18 + 56;
  }
}());
