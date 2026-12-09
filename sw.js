// Modo sin conexión: guarda el juego en el móvil.
// Con internet siempre intenta la versión más nueva; sin internet usa la copia guardada.
const CACHE = 'pacman-joystick-v4';
const FILES = [
  "./",
  "index.html",
  "favicon.ico",
  "manifest.webmanifest",
  "build/app.js",
  "build/app.css",
  "joystick/joystick.js",
  "joystick/joystick.css",
  "joystick/mobile.js",
  "fonts/fonts.css",
  "fonts/material-icons.woff2",
  "fonts/press-start-2p-latin-400-normal.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "app/style/graphics/pacman_logo.png",
  "app/style/audio/death.mp3",
  "app/style/audio/dot_1.mp3",
  "app/style/audio/dot_2.mp3",
  "app/style/audio/eat_ghost.mp3",
  "app/style/audio/extra_life.mp3",
  "app/style/audio/eyes.mp3",
  "app/style/audio/fruit.mp3",
  "app/style/audio/game_start.mp3",
  "app/style/audio/pause.mp3",
  "app/style/audio/pause_beat.mp3",
  "app/style/audio/power_up.mp3",
  "app/style/audio/siren_1.mp3",
  "app/style/audio/siren_2.mp3",
  "app/style/audio/siren_3.mp3",
  "app/style/graphics/extra_life.svg",
  "app/style/graphics/spriteSheets/text/100.svg",
  "app/style/graphics/spriteSheets/text/1000.svg",
  "app/style/graphics/spriteSheets/text/1600.svg",
  "app/style/graphics/spriteSheets/text/200.svg",
  "app/style/graphics/spriteSheets/text/2000.svg",
  "app/style/graphics/spriteSheets/text/300.svg",
  "app/style/graphics/spriteSheets/text/3000.svg",
  "app/style/graphics/spriteSheets/text/400.svg",
  "app/style/graphics/spriteSheets/text/500.svg",
  "app/style/graphics/spriteSheets/text/5000.svg",
  "app/style/graphics/spriteSheets/text/700.svg",
  "app/style/graphics/spriteSheets/text/800.svg",
  "app/style/graphics/spriteSheets/text/game_over.svg",
  "app/style/graphics/spriteSheets/text/ready.svg",
  "app/style/graphics/spriteSheets/maze/maze_blue.svg",
  "app/style/graphics/spriteSheets/maze/maze_white.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/eyes_down.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/eyes_left.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/eyes_right.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/eyes_up.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/scared_blue.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/scared_white.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_down.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_down_angry.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_down_annoyed.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_left.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_left_angry.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_left_annoyed.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_right.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_right_angry.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_right_annoyed.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_up.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_up_angry.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/blinky/blinky_up_annoyed.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/inky/inky_down.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/inky/inky_left.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/inky/inky_right.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/inky/inky_up.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/pinky/pinky_down.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/pinky/pinky_left.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/pinky/pinky_right.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/pinky/pinky_up.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/clyde/clyde_down.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/clyde/clyde_left.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/clyde/clyde_right.svg",
  "app/style/graphics/spriteSheets/characters/ghosts/clyde/clyde_up.svg",
  "app/style/graphics/spriteSheets/characters/pacman/arrow_down.svg",
  "app/style/graphics/spriteSheets/characters/pacman/arrow_left.svg",
  "app/style/graphics/spriteSheets/characters/pacman/arrow_right.svg",
  "app/style/graphics/spriteSheets/characters/pacman/arrow_up.svg",
  "app/style/graphics/spriteSheets/characters/pacman/pacman_death.svg",
  "app/style/graphics/spriteSheets/characters/pacman/pacman_down.svg",
  "app/style/graphics/spriteSheets/characters/pacman/pacman_error.svg",
  "app/style/graphics/spriteSheets/characters/pacman/pacman_left.svg",
  "app/style/graphics/spriteSheets/characters/pacman/pacman_right.svg",
  "app/style/graphics/spriteSheets/characters/pacman/pacman_up.svg",
  "app/style/graphics/spriteSheets/pickups/apple.svg",
  "app/style/graphics/spriteSheets/pickups/bell.svg",
  "app/style/graphics/spriteSheets/pickups/cherry.svg",
  "app/style/graphics/spriteSheets/pickups/galaxian.svg",
  "app/style/graphics/spriteSheets/pickups/key.svg",
  "app/style/graphics/spriteSheets/pickups/melon.svg",
  "app/style/graphics/spriteSheets/pickups/orange.svg",
  "app/style/graphics/spriteSheets/pickups/pacdot.svg",
  "app/style/graphics/spriteSheets/pickups/powerPellet.svg",
  "app/style/graphics/spriteSheets/pickups/strawberry.svg"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })),
  );
});
