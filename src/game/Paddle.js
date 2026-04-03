import { PADDLE_SMOOTH } from '../constants/game.js';

/**
 * Represents the player paddle.
 * Movement is smoothly interpolated toward the target position each frame.
 */
export class Paddle {
  constructor(x, y, width, height) {
    this.x = x;
    this.targetX = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  setTarget(x) {
    this.targetX = x;
  }

  update(minX, maxX) {
    this.x += (this.targetX - this.x) * PADDLE_SMOOTH;
    this.x = Math.max(minX, Math.min(maxX, this.x));
  }

  get left() {
    return this.x - this.width / 2;
  }

  get right() {
    return this.x + this.width / 2;
  }
}
