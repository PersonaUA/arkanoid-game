/**
 * Represents a single brick on the field.
 * Responsible only for its own geometry, color, and alive state.
 */
export class Brick {
  constructor(x, y, w, h, colorIndex) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.colorIndex = colorIndex;
    this.alive = true;
  }

  destroy() {
    this.alive = false;
  }

  /** Points awarded when this brick is destroyed */
  get scoreValue() {
    return 10 * (this.colorIndex + 1);
  }
}
