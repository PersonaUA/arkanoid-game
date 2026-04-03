import { BALL_R, PADDLE_H, COLORS, GRID_SIZE, TRAIL_STEPS } from '../constants/game.js';

/**
 * Responsible exclusively for drawing game state onto a Canvas 2D context.
 * Has no knowledge of game rules or physics.
 */
export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.W = 0;
    this.H = 0;
  }

  setDimensions(W, H) {
    this.W = W;
    this.H = H;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.W, this.H);
  }

  drawGrid() {
    const { ctx, W, H } = this;
    ctx.save();
    ctx.strokeStyle = 'rgba(0,245,255,0.025)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += GRID_SIZE) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += GRID_SIZE) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.restore();
  }

  drawBricks(bricks) {
    const { ctx } = this;
    for (const b of bricks) {
      if (!b.alive) continue;
      const col = COLORS[b.colorIndex];
      ctx.save();
      ctx.shadowColor = col.glow;
      ctx.shadowBlur = 14;
      ctx.fillStyle = col.fill + '22';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.shadowBlur = 5;
      ctx.strokeStyle = col.fill;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(b.x + 0.75, b.y + 0.75, b.w - 1.5, b.h - 1.5);
      ctx.fillStyle = col.fill + '55';
      ctx.fillRect(b.x + 2, b.y + 2, b.w - 4, 4);
      ctx.restore();
    }
  }

  drawParticles(particles) {
    const { ctx } = this;
    for (const p of particles) {
      if (p.life <= 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.shadowColor = p.glow;
      ctx.shadowBlur = 8;
      const pr = Math.max(0.01, p.size * p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawPaddle(paddle) {
    const { ctx } = this;
    const px = paddle.left;
    ctx.save();
    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 22;
    const g = ctx.createLinearGradient(px, paddle.y, px, paddle.y + PADDLE_H);
    g.addColorStop(0, '#00f5ff99');
    g.addColorStop(1, '#00f5ff22');
    ctx.fillStyle = g;
    ctx.fillRect(px, paddle.y, paddle.width, PADDLE_H);
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px, paddle.y, paddle.width, PADDLE_H);
    ctx.fillStyle = '#00f5ffaa';
    ctx.fillRect(px + 2, paddle.y + 1, paddle.width - 4, 3);
    ctx.restore();
  }

  drawBalls(balls, attached) {
    const { ctx } = this;
    for (const ball of balls) {
      if (!attached) {
        for (let i = 1; i <= TRAIL_STEPS; i++) {
          ctx.save();
          ctx.globalAlpha = 0.07 * (TRAIL_STEPS + 1 - i);
          ctx.fillStyle = '#ff00aa';
          const tr = Math.max(0.01, BALL_R * (1 - i * 0.12));
          ctx.beginPath();
          ctx.arc(ball.x - ball.vx * i * 0.8, ball.y - ball.vy * i * 0.8, tr, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.save();
      ctx.shadowColor = '#ff00aa';
      ctx.shadowBlur = 28;
      const bg = ctx.createRadialGradient(
        ball.x - BALL_R * 0.3, ball.y - BALL_R * 0.3, 1,
        ball.x, ball.y, BALL_R,
      );
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(0.35, '#ff88cc');
      bg.addColorStop(1, '#ff00aa');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawDangerLine() {
    const { ctx, W, H } = this;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,0,60,0.18)';
    ctx.setLineDash([6, 10]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, H - 6);
    ctx.lineTo(W, H - 6);
    ctx.stroke();
    ctx.restore();
  }
}
