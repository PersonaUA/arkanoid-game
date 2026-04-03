import {
  COLS, ROWS, BRICK_H, BRICK_GAP, BRICK_OFFSET_Y,
  BALL_R, PADDLE_H,
  MAX_LIVES, MAX_BALLS, EXTRA_BALL_COLOR_INDEX,
  PADDLE_WIDTH_BASE, CANVAS_BASE_WIDTH,
  CANVAS_MAX_WIDTH, CANVAS_MAX_HEIGHT,
  CANVAS_MARGIN_H, CANVAS_MARGIN_V,
  PADDLE_OFFSET_Y,
  BALL_SPEED_BASE, BALL_SPEED_PER_LEVEL,
  COLORS,
} from '../constants/game.js';
import { LEVELS } from '../levels/index.js';
import { Ball } from './Ball.js';
import { Brick } from './Brick.js';
import { Paddle } from './Paddle.js';
import { ParticleSystem } from './ParticleSystem.js';
import { CollisionSystem } from './CollisionSystem.js';
import { Renderer } from './Renderer.js';
import { SoundEffects } from '../audio/soundEffects.js';

/** All possible game states. */
export const GAME_STATE = Object.freeze({
  IDLE:           'idle',
  PLAYING:        'playing',
  DEAD:           'dead',
  LEVEL_COMPLETE: 'level_complete',
  WIN:            'win',
  GAMEOVER:       'gameover',
});

/**
 * Core game loop orchestrator following the Single Responsibility Principle:
 * - delegates rendering to Renderer
 * - delegates collision detection to CollisionSystem
 * - delegates audio to SoundEffects
 * - notifies the outside world via callbacks (no direct Vue/DOM dependencies)
 *
 * Callbacks object shape:
 *   onScore(value)      — called whenever score changes
 *   onLives(value)      — called whenever lives changes
 *   onLevel(value)      — called whenever the display level changes (1-indexed)
 *   onStateChange({state, ...payload}) — called on every state transition
 */
export class GameEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;

    this.score = 0;
    this.lives = MAX_LIVES;
    this.level = 0;
    this.state = GAME_STATE.IDLE;
    this.ballAttached = true;
    this.speed = BALL_SPEED_BASE;
    this.animFrame = null;

    this.balls = [];
    this.bricks = [];
    this.particleSystem = new ParticleSystem();

    this._computeDimensions();
    this.paddle = new Paddle(this.W / 2, this.PADDLE_Y, this.PADDLE_W, PADDLE_H);
    this.renderer = new Renderer(this.ctx);
    this.renderer.setDimensions(this.W, this.H);

    this.initLevel();
  }

  // ── Public API ──────────────────────────────────────────────────────────────

  /** Recalculate canvas/paddle dimensions after a viewport resize. */
  resize() {
    this._computeDimensions();
    this.renderer.setDimensions(this.W, this.H);
    this.paddle.y = this.PADDLE_Y;
    this.paddle.width = this.PADDLE_W;
  }

  /** Build the brick grid for the current level and reset the ball. */
  initLevel() {
    this.bricks = [];
    const layout = LEVELS[this.level % LEVELS.length];

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const v = layout[r][c];
        if (v > 0) {
          this.bricks.push(new Brick(
            BRICK_GAP + c * (this.BRICK_W + BRICK_GAP),
            BRICK_OFFSET_Y + r * (BRICK_H + BRICK_GAP),
            this.BRICK_W,
            BRICK_H,
            Math.max(0, Math.min(7, v - 1)),
          ));
        }
      }
    }

    this.particleSystem.clear();
    this.resetBall();
  }

  /** Re-attach ball to paddle and reset speed for the current level. */
  resetBall() {
    this.ballAttached = true;
    this.speed = BALL_SPEED_BASE + this.level * BALL_SPEED_PER_LEVEL;
    this.balls = [new Ball(this.paddle.x, this.PADDLE_Y - BALL_R - 2)];
  }

  /** Detach the ball from the paddle and give it an initial velocity. */
  launch() {
    if (!this.ballAttached) return;
    this.ballAttached = false;
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    this.balls[0].vx = Math.cos(a) * this.speed;
    this.balls[0].vy = Math.sin(a) * this.speed;
  }

  /** Begin the game loop. */
  start() {
    this._setState(GAME_STATE.PLAYING);
    this._loop();
  }

  /** Halt the game loop without changing state. */
  stop() {
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }
  }

  /** Render one static frame — used after resize when game is paused. */
  draw() {
    this._draw();
  }

  /** Full reset to starting conditions (score, lives, level). */
  reset() {
    this.stop();
    this.score = 0;
    this.lives = MAX_LIVES;
    this.level = 0;
    this.particleSystem.clear();
    this._emit('onScore', this.score);
    this._emit('onLives', this.lives);
    this._emit('onLevel', this.level + 1);
    this.initLevel();
  }

  /** Move the paddle toward the given canvas X coordinate. */
  setTargetX(x) {
    this.paddle.setTarget(x);
  }

  // ── Private ─────────────────────────────────────────────────────────────────

  _computeDimensions() {
    this.W = Math.min(window.innerWidth  - CANVAS_MARGIN_H, CANVAS_MAX_WIDTH);
    this.H = Math.min(window.innerHeight - CANVAS_MARGIN_V, CANVAS_MAX_HEIGHT);
    this.canvas.width  = this.W;
    this.canvas.height = this.H;

    const scale = this.W / CANVAS_BASE_WIDTH;
    this.PADDLE_W = Math.floor(PADDLE_WIDTH_BASE * scale);
    this.PADDLE_Y = this.H - PADDLE_OFFSET_Y;
    this.BRICK_W  = Math.floor((this.W - BRICK_GAP * (COLS + 1)) / COLS);
  }

  _spawnExtraBall(fromBall) {
    if (this.balls.length >= MAX_BALLS) return;
    const spd = fromBall.speed || this.speed;
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.2;
    this.balls.push(new Ball(fromBall.x, fromBall.y, Math.cos(a) * spd, Math.sin(a) * spd));
    this.particleSystem.emitSpark(fromBall.x, fromBall.y, '#ffee00', '#ffee00', 20);
  }

  _loop() {
    this.animFrame = requestAnimationFrame(() => this._loop());
    this._update();
    this._draw();
  }

  _setState(state, payload = {}) {
    this.state = state;
    this._emit('onStateChange', { state, ...payload });
  }

  _emit(key, value) {
    this.callbacks[key]?.(value);
  }

  _update() {
    if (this.state !== GAME_STATE.PLAYING) return;

    this.paddle.update(this.PADDLE_W / 2, this.W - this.PADDLE_W / 2);

    if (this.ballAttached) {
      this.balls[0].x = this.paddle.x;
      this.balls[0].y = this.PADDLE_Y - BALL_R - 2;
      return;
    }

    for (const ball of this.balls) {
      ball.update();
      this._handleWallCollisions(ball);
      this._handlePaddleCollision(ball);
      this._handleBrickCollisions(ball);
    }

    // Remove balls that fell off-screen
    this.balls = this.balls.filter(ball => ball.y - BALL_R <= this.H + 20);

    if (this.balls.length === 0) {
      this.lives--;
      this._emit('onLives', this.lives);
      SoundEffects.death();
      this.stop();
      if (this.lives <= 0) {
        this._setState(GAME_STATE.GAMEOVER, { score: this.score });
      } else {
        this._setState(GAME_STATE.DEAD, { lives: this.lives, score: this.score });
      }
      return;
    }

    this.particleSystem.update();

    if (this.bricks.every(b => !b.alive)) {
      this.level++;
      this._emit('onLevel', this.level + 1);
      this.stop();
      if (this.level >= LEVELS.length) {
        this._setState(GAME_STATE.WIN, { score: this.score });
      } else {
        this._setState(GAME_STATE.LEVEL_COMPLETE, {
          clearedLevel: this.level,
          nextLevel:    this.level + 1,
          score:        this.score,
        });
      }
    }
  }

  _handleWallCollisions(ball) {
    const walls = CollisionSystem.checkWalls(ball, this.W);
    if (walls.left) {
      ball.x = BALL_R;
      ball.vx *= -1;
      this.particleSystem.emitSpark(ball.x, ball.y, '#7700ff', '#aa44ff');
      SoundEffects.bounce();
    }
    if (walls.right) {
      ball.x = this.W - BALL_R;
      ball.vx *= -1;
      this.particleSystem.emitSpark(ball.x, ball.y, '#7700ff', '#aa44ff');
      SoundEffects.bounce();
    }
    if (walls.top) {
      ball.y = BALL_R;
      ball.vy *= -1;
      this.particleSystem.emitSpark(ball.x, ball.y, '#7700ff', '#aa44ff');
      SoundEffects.bounce();
    }
  }

  _handlePaddleCollision(ball) {
    const hitOffset = CollisionSystem.checkPaddle(ball, this.paddle);
    if (hitOffset === null) return;

    const angle = hitOffset * (Math.PI / 3);
    const spd   = ball.speed;
    ball.vx = Math.sin(angle) * spd;
    ball.vy = -Math.abs(Math.cos(angle) * spd);
    ball.y  = this.PADDLE_Y - BALL_R - 1;

    this.particleSystem.emitSpark(ball.x, this.PADDLE_Y, '#00f5ff', '#00f5ff', 8);
    SoundEffects.paddle();
  }

  _handleBrickCollisions(ball) {
    for (const brick of this.bricks) {
      const collision = CollisionSystem.checkBrick(ball, brick);
      if (!collision) continue;

      brick.destroy();
      this.score += brick.scoreValue;
      this._emit('onScore', this.score);

      const col = COLORS[brick.colorIndex];
      this.particleSystem.emitBrickExplosion(
        brick.x + brick.w / 2,
        brick.y + brick.h / 2,
        col.fill,
        col.glow,
      );
      SoundEffects.brick(800 + brick.colorIndex * 200);

      if (brick.colorIndex === EXTRA_BALL_COLOR_INDEX) {
        this._spawnExtraBall(ball);
      }

      if (collision.horizontal) ball.vx *= -1;
      else                       ball.vy *= -1;

      break; // one brick per frame per ball
    }
  }

  _draw() {
    const r = this.renderer;
    r.clear();
    r.drawGrid();
    r.drawBricks(this.bricks);
    r.drawParticles(this.particleSystem.particles);
    r.drawPaddle(this.paddle);
    if (this.state === GAME_STATE.PLAYING || this.state === GAME_STATE.DEAD) {
      r.drawBalls(this.balls, this.ballAttached);
    }
    r.drawDangerLine();
  }
}
