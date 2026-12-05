import type { AudioLevels } from './sfx';
import type { SongSection } from './lyrics';

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  alpha: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'spark' | 'confetti' | 'dust' | 'note' | 'feather';
  rot: number;
  vrot: number;
  glyph?: string;
}

const STAGE_W = 1280;
const STAGE_H = 720;

export class StageFX {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private flakes: Snowflake[] = [];
  private particles: Particle[] = [];
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.canvas.width = STAGE_W;
    this.canvas.height = STAGE_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;

    for (let i = 0; i < 95; i++) {
      this.flakes.push({
        x: Math.random() * STAGE_W,
        y: Math.random() * STAGE_H,
        r: 1.3 + Math.random() * 3.1,
        vx: -14 + Math.random() * 28,
        vy: 28 + Math.random() * 48,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.3 + Math.random() * 0.55,
      });
    }
  }

  public spawnDust(x: number, y: number, count = 4): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 10,
        vx: -45 - Math.random() * 50,
        vy: -12 - Math.random() * 28,
        size: 7 + Math.random() * 10,
        color: '#e5d5b7',
        alpha: 0.45,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        kind: 'dust',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 3,
      });
    }
  }

  public spawnBurst(x: number, y: number, count = 20, includeNotes = true): void {
    const palette = ['#ff2a6d', '#f5c84c', '#22f3e6', '#2ee58a', '#ffffff', '#ff5938'];
    const notes = ['♪', '♫', '⚡', '★'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 90 + Math.random() * 260;
      const isNote = includeNotes && i % 5 === 0;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        size: isNote ? 18 + Math.random() * 10 : 4 + Math.random() * 6,
        color: palette[Math.floor(Math.random() * palette.length)] ?? '#ffffff',
        alpha: 1,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.75,
        kind: isNote ? 'note' : Math.random() > 0.45 ? 'confetti' : 'spark',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        glyph: isNote ? notes[Math.floor(Math.random() * notes.length)] : undefined,
      });
    }
  }

  public spawnFeatherTrail(x: number, y: number): void {
    const colors = ['#fff8ea', '#ffe082', '#9be7ff'];
    for (let i = 0; i < 3; i++) {
      const isFeather = i === 0;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 18,
        vx: -25 + (Math.random() - 0.5) * 45,
        vy: 15 + Math.random() * 40,
        size: isFeather ? 11 + Math.random() * 6 : 4 + Math.random() * 4,
        color: colors[i % colors.length] ?? '#fff8ea',
        alpha: 0.95,
        life: 0,
        maxLife: 1.2 + Math.random() * 0.7,
        kind: isFeather ? 'feather' : 'spark',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 4,
      });
    }
  }

  public render(
    dt: number,
    mode: 'closed' | 'concert' | 'finale',
    levels: AudioLevels,
    section: SongSection,
  ): void {
    this.time += dt;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);

    // 1. Volumetric Stage Spotlights (during concert and finale)
    if (mode === 'concert' || mode === 'finale') {
      this.drawSpotlights(ctx, levels, section, mode === 'finale');
    } else {
      // Warm theatrical apron spotlight while curtain is drawn
      ctx.save();
      const grad = ctx.createRadialGradient(640, 520, 40, 640, 520, 460);
      grad.addColorStop(0, 'rgba(255, 224, 150, 0.14)');
      grad.addColorStop(1, 'rgba(255, 224, 150, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.restore();
    }

    // 2. Snowfall (gentle during closed, energetic during concert & finale)
    const snowSpeedMul = mode === 'concert' ? 1.15 + levels.energy * 0.85 : mode === 'finale' ? 1.0 : 0.55;
    const snowAlphaMul = mode === 'closed' ? 0.32 : 0.95;

    ctx.save();
    for (const f of this.flakes) {
      f.x += (f.vx + Math.sin(this.time * 1.6 + f.phase) * 18) * dt;
      f.y += f.vy * snowSpeedMul * dt;
      if (f.y > STAGE_H + 10) {
        f.y = -10;
        f.x = Math.random() * STAGE_W;
      }
      if (f.x < -10) f.x = STAGE_W + 10;
      if (f.x > STAGE_W + 10) f.x = -10;

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 250, 245, ${f.alpha * snowAlphaMul})`;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Particles (sparks, confetti, dust, musical notes, feathers)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (!p) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      const progress = p.life / p.maxLife;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'confetti' || p.kind === 'spark') {
        p.vy += 290 * dt;
        p.vx *= 0.99;
      } else if (p.kind === 'feather') {
        p.vx += Math.sin(this.time * 5 + p.rot) * 28 * dt;
      } else if (p.kind === 'note') {
        p.vy -= 20 * dt;
      }
      p.rot += p.vrot * dt;

      const fade = 1 - progress;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha * fade);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.kind === 'dust') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (0.7 + progress * 0.9), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'confetti') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.7, -p.size * 0.35, p.size * 1.4, p.size * 0.7);
      } else if (p.kind === 'spark') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'note' && p.glyph) {
        ctx.font = `900 ${Math.round(p.size)}px system-ui, sans-serif`;
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.glyph, 0, 0);
      } else if (p.kind === 'feather') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Subtle chorus beat strobe flash
    if (mode === 'concert' && (section === 'chorus' || section === 'outro') && levels.beat) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 232, 170, 0.08)';
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.restore();
    }
  }

  private drawSpotlights(
    ctx: CanvasRenderingContext2D,
    levels: AudioLevels,
    section: SongSection,
    isFinale: boolean,
  ): void {
    const isHype = section === 'chorus' || section === 'outro' || section === 'bridge';
    const origins = [
      { x: 245, y: 118, baseAngle: 0.24, speed: 1.9, color: isHype ? '255, 42, 109' : '240, 48, 72' },
      { x: 475, y: 114, baseAngle: 0.08, speed: -2.2, color: isFinale ? '255, 220, 110' : '38, 224, 134' },
      { x: 805, y: 114, baseAngle: -0.08, speed: 2.3, color: isFinale ? '140, 225, 255' : '255, 204, 58' },
      { x: 1035, y: 118, baseAngle: -0.24, speed: -1.8, color: isHype ? '34, 243, 230' : '195, 76, 255' },
    ];

    const intensity = isFinale ? 0.16 : 0.12 + levels.energy * (isHype ? 0.18 : 0.11);
    const sweepAmp = isFinale ? 0.14 : isHype ? 0.28 : 0.16;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < origins.length; i++) {
      const s = origins[i];
      if (!s) continue;
      const sway = Math.sin(this.time * s.speed + i * 1.4) * sweepAmp;
      const angle = s.baseAngle + sway;
      const beamLen = 640;
      const spread = 128 + levels.bass * 36;
      const endX = s.x + Math.sin(angle) * beamLen;
      const endY = s.y + Math.cos(angle) * beamLen;

      const grad = ctx.createLinearGradient(s.x, s.y, endX, endY);
      grad.addColorStop(0, `rgba(${s.color}, ${intensity * 1.5})`);
      grad.addColorStop(0.55, `rgba(${s.color}, ${intensity * 0.55})`);
      grad.addColorStop(1, `rgba(${s.color}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(s.x - 10, s.y);
      ctx.lineTo(s.x + 10, s.y);
      ctx.lineTo(endX + spread, endY);
      ctx.lineTo(endX - spread, endY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}
