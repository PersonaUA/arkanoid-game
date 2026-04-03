import { PARTICLE_GRAVITY, PARTICLE_FRICTION } from '../constants/game.js';

/**
 * Manages a pool of visual particles.
 * Provides factory methods for the two distinct particle styles used in game.
 */
export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  /** Small sparks for wall/paddle hits */
  emitSpark(x, y, color, glow, n = 6) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1 + Math.random() * 2.5;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        color, glow,
        size: 1.5 + Math.random() * 2,
        life: 1,
        decay: 0.07 + Math.random() * 0.05,
      });
    }
  }

  /** Larger, longer-lived burst for brick destruction */
  emitBrickExplosion(x, y, color, glow) {
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1.5 + Math.random() * 3.5;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 2,
        color, glow,
        size: 2 + Math.random() * 3,
        life: 1,
        decay: 0.025 + Math.random() * 0.03,
      });
    }
  }

  update() {
    this.particles = this.particles.filter(p => p.life > 0);
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += PARTICLE_GRAVITY;
      p.vx *= PARTICLE_FRICTION;
      p.life -= p.decay;
    }
  }

  clear() {
    this.particles = [];
  }
}
