# Pac-Man local con joystick virtual

Réplica local de freepacman.org, basada en el proyecto de código abierto
pacman-js de Brent Ward (licencia MIT, ver LICENSE). Funciona sin internet.

## Cambios respecto al original
- `joystick/joystick.js` y `joystick/joystick.css`: joystick analógico virtual.
  Sustituye al control por gestos de deslizar en pantallas táctiles.
  - Vertical: el laberinto sube y el stick queda debajo.
  - Horizontal: el stick va a la esquina inferior izquierda.
  - Zona muerta central, histéresis en diagonales y vibración breve al cambiar de dirección.
- `fonts/`: fuentes incluidas (ya no depende de Google Fonts).
- Quitado Google Analytics.
- `determineScale` deja hueco para el stick en vertical (`window.VJOY_RESERVE`).

## Cómo jugar
- Online: https://mike-seaver.github.io/pacman-joystick/
- En el ordenador: abre `index.html` (teclado: flechas/WASD, Esc pausa, Q sonido).
  Para ver el joystick en escritorio: `index.html?joystick=1`.
- En el móvil (misma wifi): en esta carpeta ejecuta
  `python3 -m http.server 8000` y abre en el móvil `http://IP-DEL-ORDENADOR:8000`.
