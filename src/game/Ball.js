/**
 * Represents a single ball in play.
 * Responsible only for its own position and velocity state.
 */
export class Ball {
  constructor(x, y, vx = 0, vy = 0) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
  }

  get speed() {
    return Math.sqrt(this.vx ** 2 + this.vy ** 2);
  }
}
