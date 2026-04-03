// Grid layout
export const COLS = 12;
export const ROWS = 8;
export const BRICK_H = 22;
export const BRICK_GAP = 4;
export const BRICK_OFFSET_Y = 55;

// Paddle
export const PADDLE_H = 12;
export const PADDLE_WIDTH_BASE = 88; // at CANVAS_BASE_WIDTH
export const PADDLE_SMOOTH = 0.18;
export const PADDLE_OFFSET_Y = 38; // distance from canvas bottom

// Ball
export const BALL_R = 7;
export const BALL_SPEED_BASE = 5;
export const BALL_SPEED_PER_LEVEL = 0.45;

// Game rules
export const MAX_LIVES = 3;
export const MAX_BALLS = 2;
export const EXTRA_BALL_COLOR_INDEX = 2; // yellow bricks spawn an extra ball

// Canvas
export const CANVAS_BASE_WIDTH = 680;
export const CANVAS_MAX_WIDTH = 680;
export const CANVAS_MAX_HEIGHT = 570;
export const CANVAS_MARGIN_H = 32;  // horizontal margin from viewport
export const CANVAS_MARGIN_V = 150; // vertical margin from viewport

// Visuals
export const GRID_SIZE = 40;
export const TRAIL_STEPS = 5;

// Particles
export const PARTICLE_GRAVITY = 0.12;
export const PARTICLE_FRICTION = 0.97;

// Brick colors: index 0–7 maps to color values 1–8 in level data
export const COLORS = [
  { fill: '#ff003c', glow: '#ff003c' },
  { fill: '#ff6600', glow: '#ff6600' },
  { fill: '#ffee00', glow: '#ffee00' },
  { fill: '#00ff88', glow: '#00ff88' },
  { fill: '#00f5ff', glow: '#00f5ff' },
  { fill: '#7700ff', glow: '#aa44ff' },
  { fill: '#ff00aa', glow: '#ff00aa' },
  { fill: '#ffffff', glow: '#ffffff' },
];

// Menu melody
export const MENU_NOTES = [
  261.6, 329.6, 392.0, 523.3, // C4 E4 G4 C5
  392.0, 329.6, 261.6, 196.0, // G4 E4 C4 G3
  220.0, 261.6, 329.6, 440.0, // A3 C4 E4 A4
  329.6, 261.6, 196.0, 164.8, // E4 C4 G3 E3
];
export const MENU_NOTE_INTERVAL = 260;    // ms between notes
export const MENU_FIRST_NOTE_DELAY = 400; // ms before first note
