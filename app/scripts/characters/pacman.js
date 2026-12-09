class Pacman {
  constructor(scaledTileSize, mazeArray, characterUtil) {
    this.scaledTileSize = scaledTileSize;
    this.mazeArray = mazeArray;
    this.characterUtil = characterUtil;
    this.animationTarget = document.getElementById('pacman');
    this.pacmanArrow = document.getElementById('pacman-arrow');
    this.level = 1;

    // Como en la recreativa: se detiene 1 fotograma (1/60 s) por punto
    // y 3 fotogramas por píldora de poder
    this.eatPauseMs = 0;
    window.addEventListener('dotEaten', () => { this.eatPauseMs += 1000 / 60; });
    window.addEventListener('powerUp', () => { this.eatPauseMs += 2000 / 60; });

    this.reset();
  }

  /**
   * Rests the character to its default state
   */
  reset() {
    this.eatPauseMs = 0;
    this.cornering = null;
    this.setMovementStats(this.scaledTileSize);
    this.setSpriteAnimationStats();
    this.setStyleMeasurements(this.scaledTileSize, this.spriteFrames);
    this.setDefaultPosition(this.scaledTileSize);
    this.setSpriteSheet(this.direction);
    this.pacmanArrow.style.backgroundImage = 'url(app/style/graphics/'
      + `spriteSheets/characters/pacman/arrow_${this.direction}.svg)`;
  }

  /**
   * Sets various properties related to Pacman's movement
   * @param {number} scaledTileSize - The dimensions of a single tile
   */
  setMovementStats(scaledTileSize) {
    this.velocityPerMs = this.calculateVelocityPerMs(scaledTileSize);
    this.desiredDirection = this.characterUtil.directions.left;
    this.direction = this.characterUtil.directions.left;
    this.moving = false;
  }

  /**
   * Sets values pertaining to Pacman's spritesheet animation
   */
  setSpriteAnimationStats() {
    this.specialAnimation = false;
    this.display = true;
    this.animate = true;
    this.loopAnimation = true;
    this.msBetweenSprites = 50;
    this.msSinceLastSprite = 0;
    this.spriteFrames = 4;
    this.backgroundOffsetPixels = 0;
    this.animationTarget.style.backgroundPosition = '0px 0px';
  }

  /**
   * Sets css property values for Pacman and Pacman's Arrow
   * @param {number} scaledTileSize - The dimensions of a single tile
   * @param {number} spriteFrames - The number of frames in Pacman's spritesheet
   */
  setStyleMeasurements(scaledTileSize, spriteFrames) {
    this.measurement = scaledTileSize * 2;

    this.animationTarget.style.height = `${this.measurement}px`;
    this.animationTarget.style.width = `${this.measurement}px`;
    this.animationTarget.style.backgroundSize = `${
      this.measurement * spriteFrames
    }px`;

    this.pacmanArrow.style.height = `${this.measurement * 2}px`;
    this.pacmanArrow.style.width = `${this.measurement * 2}px`;
    this.pacmanArrow.style.backgroundSize = `${this.measurement * 2}px`;
  }

  /**
   * Sets the default position and direction for Pacman at the game's start
   * @param {number} scaledTileSize - The dimensions of a single tile
   */
  setDefaultPosition(scaledTileSize) {
    this.defaultPosition = {
      top: scaledTileSize * 22.5,
      left: scaledTileSize * 13,
    };
    this.position = { ...this.defaultPosition };
    this.oldPosition = { ...this.position };
    this.animationTarget.style.top = `${this.position.top}px`;
    this.animationTarget.style.left = `${this.position.left}px`;
  }

  /**
   * Calculates how fast Pacman should move in a millisecond
   * @param {number} scaledTileSize - The dimensions of a single tile
   */
  calculateVelocityPerMs(scaledTileSize) {
    // Velocidad máxima de la recreativa: 75.75757625 px/s con casillas de 8 px
    this.maxVelocityPerMs = (scaledTileSize * (75.75757625 / 8)) / 1000;
    return this.maxVelocityPerMs * this.speedFractions().normal;
  }

  /**
   * Fracción de la velocidad máxima según el nivel (tabla de la recreativa)
   */
  speedFractions() {
    const { level } = this;
    if (level <= 1) return { normal: 0.8, fright: 0.9 };
    if (level <= 4) return { normal: 0.9, fright: 0.95 };
    if (level <= 20) return { normal: 1, fright: 1 };
    return { normal: 0.9, fright: 0.9 };
  }

  /**
   * Giro anticipado / tardío ("cornering"): si se pide un giro perpendicular cerca
   * del centro de un cruce, Pac-Man corta la esquina en diagonal en lugar de
   * tener que llegar exactamente al centro de la casilla.
   */
  tryStartCornering(gridPosition) {
    const util = this.characterUtil;
    const dirs = util.directions;
    const horizontal = (d) => d === dirs.left || d === dirs.right;
    if (horizontal(this.direction) === horizontal(this.desiredDirection)) return false;

    const axis = horizontal(this.direction) ? 'x' : 'y';
    const other = axis === 'x' ? 'y' : 'x';
    const center = Math.round(gridPosition[axis]);
    const offset = gridPosition[axis] - center;
    const TOLERANCE = 0.45; // ~3-4 px de 8, como la recreativa
    if (Math.abs(offset) < 1e-9 || Math.abs(offset) > TOLERANCE) return false;
    if (Math.abs(gridPosition[other] - Math.round(gridPosition[other])) > 1e-6) return false;

    const cell = { x: Math.round(gridPosition.x), y: Math.round(gridPosition.y) };
    cell[axis] = center;
    const step = {
      [dirs.up]: { x: 0, y: -1 },
      [dirs.down]: { x: 0, y: 1 },
      [dirs.left]: { x: -1, y: 0 },
      [dirs.right]: { x: 1, y: 0 },
    }[this.desiredDirection];
    const row = this.mazeArray[cell.y + step.y];
    const value = row && row[cell.x + step.x];
    if (value === undefined || value === 'X') return false;

    this.cornering = {
      prop: axis === 'x' ? 'left' : 'top',
      target: (center - 0.5) * this.scaledTileSize,
    };
    this.direction = this.desiredDirection;
    this.setSpriteSheet(this.direction);
    return true;
  }

  handleCorneringMovement(elapsedMs) {
    const util = this.characterUtil;
    const newPosition = { ...this.position };
    const distance = this.velocityPerMs * elapsedMs;
    newPosition[util.getPropertyToChange(this.direction)]
      += util.getVelocity(this.direction, this.velocityPerMs) * elapsedMs;

    const { prop, target } = this.cornering;
    const diff = target - newPosition[prop];
    if (Math.abs(diff) <= distance) {
      newPosition[prop] = target;
      this.cornering = null;
    } else {
      newPosition[prop] += Math.sign(diff) * distance;
    }
    return newPosition;
  }

  /**
   * Chooses a movement Spritesheet depending upon direction
   * @param {('up'|'down'|'left'|'right')} direction - The character's current travel orientation
   */
  setSpriteSheet(direction) {
    this.animationTarget.style.backgroundImage = 'url(app/style/graphics/'
      + `spriteSheets/characters/pacman/pacman_${direction}.svg)`;
  }

  prepDeathAnimation() {
    this.loopAnimation = false;
    this.msBetweenSprites = 125;
    this.spriteFrames = 12;
    this.specialAnimation = true;
    this.backgroundOffsetPixels = 0;
    const bgSize = this.measurement * this.spriteFrames;
    this.animationTarget.style.backgroundSize = `${bgSize}px`;
    this.animationTarget.style.backgroundImage = 'url(app/style/'
      + 'graphics/spriteSheets/characters/pacman/pacman_death.svg)';
    this.animationTarget.style.backgroundPosition = '0px 0px';
    this.pacmanArrow.style.backgroundImage = '';
  }

  /**
   * Changes Pacman's desiredDirection, updates the PacmanArrow sprite, and sets moving to true
   * @param {Event} e - The keydown event to evaluate
   * @param {Boolean} startMoving - If true, Pacman will move upon key press
   */
  changeDirection(newDirection, startMoving) {
    this.desiredDirection = newDirection;
    this.pacmanArrow.style.backgroundImage = 'url(app/style/graphics/'
      + `spriteSheets/characters/pacman/arrow_${this.desiredDirection}.svg)`;

    if (startMoving) {
      this.moving = true;
    }
  }

  /**
   * Updates the position of the leading arrow in front of Pacman
   * @param {({top: number, left: number})} position - Pacman's position during the current frame
   * @param {number} scaledTileSize - The dimensions of a single tile
   */
  updatePacmanArrowPosition(position, scaledTileSize) {
    this.pacmanArrow.style.top = `${position.top - scaledTileSize}px`;
    this.pacmanArrow.style.left = `${position.left - scaledTileSize}px`;
  }

  /**
   * Handle Pacman's movement when he is snapped to the x-y grid of the Maze Array
   * @param {number} elapsedMs - The amount of MS that have passed since the last update
   * @returns {({ top: number, left: number})}
   */
  handleSnappedMovement(elapsedMs) {
    const desired = this.characterUtil.determineNewPositions(
      this.position,
      this.desiredDirection,
      this.velocityPerMs,
      elapsedMs,
      this.scaledTileSize,
    );
    const alternate = this.characterUtil.determineNewPositions(
      this.position,
      this.direction,
      this.velocityPerMs,
      elapsedMs,
      this.scaledTileSize,
    );

    if (this.characterUtil.checkForWallCollision(desired.newGridPosition, this.mazeArray, this.desiredDirection)) {
      if (this.characterUtil.checkForWallCollision(alternate.newGridPosition, this.mazeArray, this.direction)) {
        this.moving = false;
        return this.position;
      }
      return alternate.newPosition;
    }
    this.direction = this.desiredDirection;
    this.setSpriteSheet(this.direction);
    return desired.newPosition;
  }

  /**
   * Handle Pacman's movement when he is inbetween tiles on the x-y grid of the Maze Array
   * @param {({x: number, y: number})} gridPosition - x-y position during the current frame
   * @param {number} elapsedMs - The amount of MS that have passed since the last update
   * @returns {({ top: number, left: number})}
   */
  handleUnsnappedMovement(gridPosition, elapsedMs) {
    const desired = this.characterUtil.determineNewPositions(
      this.position,
      this.desiredDirection,
      this.velocityPerMs,
      elapsedMs,
      this.scaledTileSize,
    );
    const alternate = this.characterUtil.determineNewPositions(
      this.position,
      this.direction,
      this.velocityPerMs,
      elapsedMs,
      this.scaledTileSize,
    );

    if (this.characterUtil.turningAround(this.direction, this.desiredDirection)) {
      this.direction = this.desiredDirection;
      this.setSpriteSheet(this.direction);
      return desired.newPosition;
    } if (this.characterUtil.changingGridPosition(gridPosition, alternate.newGridPosition)) {
      return this.characterUtil.snapToGrid(gridPosition, this.direction, this.scaledTileSize);
    }
    return alternate.newPosition;
  }

  /**
   * Updates the css position, hides if there is a stutter, and animates the spritesheet
   * @param {number} interp - The animation accuracy as a percentage
   */
  draw(interp) {
    const newTop = this.characterUtil.calculateNewDrawValue(interp, 'top', this.oldPosition, this.position);
    const newLeft = this.characterUtil.calculateNewDrawValue(interp, 'left', this.oldPosition, this.position);
    this.animationTarget.style.top = `${newTop}px`;
    this.animationTarget.style.left = `${newLeft}px`;

    this.animationTarget.style.visibility = this.display
      ? this.characterUtil.checkForStutter(this.position, this.oldPosition)
      : 'hidden';
    this.pacmanArrow.style.visibility = this.animationTarget.style.visibility;

    this.updatePacmanArrowPosition(this.position, this.scaledTileSize);

    const updatedProperties = this.characterUtil.advanceSpriteSheet(this);
    this.msSinceLastSprite = updatedProperties.msSinceLastSprite;
    this.animationTarget = updatedProperties.animationTarget;
    this.backgroundOffsetPixels = updatedProperties.backgroundOffsetPixels;
  }

  /**
   * Handles movement logic for Pacman
   * @param {number} elapsedMs - The amount of MS that have passed since the last update
   */
  update(elapsedMs) {
    this.oldPosition = { ...this.position };

    // Velocidad según nivel y si los fantasmas están asustados
    const fractions = this.speedFractions();
    const frightened = this.isFrightActive ? this.isFrightActive() : false;
    this.velocityPerMs = this.maxVelocityPerMs * (frightened ? fractions.fright : fractions.normal);

    let moveMs = elapsedMs;
    if (this.moving && this.eatPauseMs > 0) {
      const used = Math.min(this.eatPauseMs, moveMs);
      this.eatPauseMs -= used;
      moveMs -= used;
    }

    if (this.moving && moveMs > 0) {
      const gridPosition = this.characterUtil.determineGridPosition(this.position, this.scaledTileSize);

      if (this.cornering || this.tryStartCornering(gridPosition)) {
        this.position = this.handleCorneringMovement(moveMs);
      } else if (JSON.stringify(this.position) === JSON.stringify(
        this.characterUtil.snapToGrid(gridPosition, this.direction, this.scaledTileSize),
      )) {
        this.position = this.handleSnappedMovement(moveMs);
      } else {
        this.position = this.handleUnsnappedMovement(gridPosition, moveMs);
      }

      this.position = this.characterUtil.handleWarp(this.position, this.scaledTileSize, this.mazeArray);
    }

    if (this.moving || this.specialAnimation) {
      this.msSinceLastSprite += elapsedMs;
    }
  }
}

// removeIf(production)
module.exports = Pacman;
// endRemoveIf(production)
