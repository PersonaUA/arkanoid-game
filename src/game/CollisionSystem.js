import { BALL_R, PADDLE_H } from '../constants/game.js';

/**
 * Pure collision-detection logic. No state, no side effects.
 * Returns collision data; the caller decides what to do with it.
 */
export class CollisionSystem {
  /**
   * Check ball against canvas walls.
   * @param {Ball} ball
   * @param {number} W  canvas width
   * @returns {{ left: boolean, right: boolean, top: boolean }}
   */
  static checkWalls(ball, W) {
    return {
      left: ball.x - BALL_R < 0,
      right: ball.x + BALL_R > W,
      top: ball.y - BALL_R < 0,
    };
  }

  /**
   * Check ball against paddle.
   * @param {Ball} ball
   * @param {Paddle} paddle
   * @returns {number|null} normalised hit offset [-1, 1] or null if no collision
   */
  static checkPaddle(ball, paddle) {
    if (
      ball.y + BALL_R >= paddle.y &&
      ball.y + BALL_R <= paddle.y + PADDLE_H + 5 &&
      ball.x >= paddle.left - BALL_R &&
      ball.x <= paddle.right + BALL_R &&
      ball.vy > 0
    ) {
      return (ball.x - paddle.x) / (paddle.width / 2);
    }
    return null;
  }

  /**
   * Check ball against a single brick.
   * @param {Ball} ball
   * @param {Brick} brick
   * @returns {{ horizontal: boolean }|null} side of impact or null if no collision
   */
  static checkBrick(ball, brick) {
    if (!brick.alive) return null;
    if (
      ball.x + BALL_R > brick.x &&
      ball.x - BALL_R < brick.x + brick.w &&
      ball.y + BALL_R > brick.y &&
      ball.y - BALL_R < brick.y + brick.h
    ) {
      const overlapLeft  = (ball.x + BALL_R) - brick.x;
      const overlapRight = (brick.x + brick.w) - (ball.x - BALL_R);
      const overlapTop   = (ball.y + BALL_R) - brick.y;
      const overlapBot   = (brick.y + brick.h) - (ball.y - BALL_R);
      const horizontal = Math.min(overlapLeft, overlapRight) < Math.min(overlapTop, overlapBot);
      return { horizontal };
    }
    return null;
  }
}
