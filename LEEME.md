# Pac-Man local con joystick virtual

Réplica local de freepacman.org, basada en el proyecto de código abierto
pacman-js de Brent Ward (licencia MIT, ver LICENSE). Funciona sin internet.

## Cambios respecto al original
- `joystick/joystick.js` y `joystick/joystick.css`: joystick analógico virtual.
  Sustituye al control por gestos de deslizar en pantallas táctiles.
  - Vertical: el laberinto sube y el stick queda debajo.
  - Horizontal: el stick va a la esquina inferior izquierda.
  - Zona muerta central, histéresis en diagonales y vibración breve al cambiar de dirección.
- `joystick/mobile.js`: el juego se amplía para llenar la pantalla, pantalla completa
  al pulsar PLAY (Android), pantalla siempre encendida mientras juegas y pausa
  automática al salir de la app.
- Joystick flotante: toca en cualquier punto libre (debajo del laberinto en vertical,
  a la izquierda en horizontal) y el joystick aparece bajo el dedo.
- `sw.js`: modo sin conexión. Tras abrirlo una vez, funciona sin internet; con
  internet siempre carga la última versión.
- `manifest.webmanifest` e `icons/`: se puede añadir a la pantalla de inicio como app.
- Quitado el logo del autor. Los créditos y la licencia MIT original están en `LICENSE`.
- Jugabilidad más fiel a la recreativa (en `app/scripts`, regenerado en `build/app.js`):
  - Velocidades originales por nivel para Pac-Man y fantasmas (80/90/100 %...).
  - Pac-Man se detiene 1 fotograma por punto y 3 por píldora de poder.
  - Giro anticipado/tardío: puede girar unos píxeles antes o después del cruce.
  - Corregido: al empezar partida nueva los fantasmas mantenían el nivel anterior.
- `fonts/`: fuentes incluidas (ya no depende de Google Fonts).
- Quitado Google Analytics.
- `determineScale` deja hueco para el stick en vertical (`window.VJOY_RESERVE`).

## Cómo jugar
- Online: https://mike-seaver.github.io/pacman-joystick/
- En el ordenador: abre `index.html` (teclado: flechas/WASD, Esc pausa, Q sonido).
  Para ver el joystick en escritorio: `index.html?joystick=1`.
- En el móvil (misma wifi): en esta carpeta ejecuta
  `python3 -m http.server 8000` y abre en el móvil `http://IP-DEL-ORDENADOR:8000`.
