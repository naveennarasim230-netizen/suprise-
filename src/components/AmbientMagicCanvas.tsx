import React, { useEffect, useRef } from 'react';
import { performanceSettings } from '../config/performance';

interface AmbientMagicCanvasProps {
  mode?: 'romantic' | 'final-letter';
}

interface FloatingHeart {
  x: number;
  y: number;
  size: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  colorIdx: number;
  alpha: number;
  popY: number;
  popping: boolean;
  popProgress: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  colorIdx: number;
  twinkle: number;
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetAngle: number;
  speed: number;
  scale: number;
  flapSpeed: number;
  flapPhase: number;
  wingColor: string;
  accentColor: string;
}

interface StarGlitter {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  spriteIdx: number;
}

interface RosePetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  color: string;
}

const ROMANTIC_HEART_COLORS = [
  '#ff85b8',
  '#ffb3d4',
  '#ffffff',
  '#9bd6ff',
  '#c2e6ff',
  '#ff6ba8'
];

const FINAL_HEART_COLORS = ['#ff8cba', '#ffc2dc', '#ffffff', '#ffb0d0'];

const BUTTERFLY_PALETTES = [
  { wing: '#ff85b8', accent: '#fff0f6' },
  { wing: '#9dd5ff', accent: '#ffffff' },
  { wing: '#ffb8d8', accent: '#d8f0ff' },
  { wing: '#ffffff', accent: '#ff9cc6' },
  { wing: '#f4a2db', accent: '#fff7fb' }
];

const ROCKET_SPARK_COLORS = ['#fff9d6', '#ffd166', '#ff8cc6', '#bce4ff', '#ffffff'];
const STAR_COLORS = ['#ffffff', '#ffe3f1', '#d6f0ff'];

function drawHeartPath(c: CanvasRenderingContext2D, size: number) {
  c.beginPath();
  const s = size * 0.5;
  c.moveTo(0, s * 0.35);
  c.bezierCurveTo(-s * 1.1, -s * 0.45, -s * 1.2, -s * 1.45, 0, -s * 0.72);
  c.bezierCurveTo(s * 1.2, -s * 1.45, s * 1.1, -s * 0.45, 0, s * 0.35);
  c.closePath();
}

// Pre-render glowing star sprites to avoid costly per-frame shadowBlur
function createStarSprite(color: string): HTMLCanvasElement {
  const dim = 32;
  const c = document.createElement('canvas');
  c.width = dim;
  c.height = dim;
  const ctx = c.getContext('2d')!;
  const half = dim / 2;

  const glow = ctx.createRadialGradient(half, half, 0, half, half, half);
  glow.addColorStop(0, 'rgba(255,255,255,0.9)');
  glow.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, dim, dim);

  ctx.save();
  ctx.translate(half, half);
  ctx.fillStyle = color;
  const r = 7;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.8);
  ctx.quadraticCurveTo(0, 0, r * 1.8, 0);
  ctx.quadraticCurveTo(0, 0, 0, r * 1.8);
  ctx.quadraticCurveTo(0, 0, -r * 1.8, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r * 1.8);
  ctx.fill();
  ctx.restore();
  return c;
}

// Pre-render glowing heart sprites (eliminates per-frame shadowBlur GPU/CPU stalls)
function createHeartSprite(color: string): HTMLCanvasElement {
  const dim = 64;
  const c = document.createElement('canvas');
  c.width = dim;
  c.height = dim;
  const ctx = c.getContext('2d')!;
  const half = dim / 2;

  const glow = ctx.createRadialGradient(half, half - 4, 2, half, half - 4, half - 2);
  glow.addColorStop(0, color);
  glow.addColorStop(0.45, `${color}55`);
  glow.addColorStop(1, `${color}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, dim, dim);

  ctx.save();
  ctx.translate(half, half + 5);
  ctx.fillStyle = color;
  drawHeartPath(ctx, 30);
  ctx.fill();
  ctx.restore();
  return c;
}

// Pre-render soft spark sprites for rocket trails and heart pops
function createSparkSprite(color: string): HTMLCanvasElement {
  const dim = 24;
  const c = document.createElement('canvas');
  c.width = dim;
  c.height = dim;
  const ctx = c.getContext('2d')!;
  const half = dim / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.32, color);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, dim, dim);
  return c;
}

export const AmbientMagicCanvas: React.FC<AmbientMagicCanvasProps> = ({ mode = 'romantic' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const isMobile = width < 640;
    const level = isMobile ? 'low' : width < 1200 ? 'medium' : 'high';
    const cfg = performanceSettings;
    const heartColors = mode === 'final-letter' ? FINAL_HEART_COLORS : ROMANTIC_HEART_COLORS;

    const heartCount = cfg.heartCount[level];
    const butterflyCount = cfg.enableButterflies[level] ? cfg.butterflyCount[level] : 0;
    const starCount = cfg.starCount[level];
    const petalCount = mode === 'final-letter' ? cfg.petalCount[level] : 0;

    const starSprites = STAR_COLORS.map(createStarSprite);
    const heartSprites = heartColors.map(createHeartSprite);
    const sparkSprites = ROCKET_SPARK_COLORS.map(createSparkSprite);

    const createHeart = (randomY = false): FloatingHeart => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 20 + Math.random() * 140,
      size: 14 + Math.random() * 18,
      speedY: 0.45 + Math.random() * 0.85,
      swayAmp: 10 + Math.random() * 20,
      swaySpeed: 0.8 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      colorIdx: Math.floor(Math.random() * heartColors.length),
      alpha: 0.56 + Math.random() * 0.38,
      popY: height * (0.08 + Math.random() * 0.58),
      popping: false,
      popProgress: 0
    });

    const hearts: FloatingHeart[] = Array.from({ length: heartCount }, () => createHeart(true));

    const butterflies: Butterfly[] = Array.from({ length: butterflyCount }, (_, idx) => {
      const palette = BUTTERFLY_PALETTES[idx % BUTTERFLY_PALETTES.length];
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.15 + Math.random() * 1.05;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        targetAngle: angle,
        speed,
        scale: (isMobile ? 0.72 : 0.85) + Math.random() * 0.32,
        flapSpeed: 7.5 + Math.random() * 4.5,
        flapPhase: Math.random() * Math.PI * 2,
        wingColor: palette.wing,
        accentColor: palette.accent
      };
    });

    const stars: StarGlitter[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 2.2 + Math.random() * 3.8,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.5,
      spriteIdx: Math.random() > 0.35 ? 0 : Math.random() > 0.5 ? 1 : 2
    }));

    const petals: RosePetal[] = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: 0.45 + Math.random() * 0.7,
      size: 7 + Math.random() * 8,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03,
      color: Math.random() > 0.45 ? 'rgba(255, 165, 200, 0.72)' : 'rgba(255, 215, 232, 0.75)'
    }));

    const trailParticles: SparkleParticle[] = [];

    const drawHeartWingButterfly = (
      c: CanvasRenderingContext2D,
      b: Butterfly,
      t: number
    ) => {
      const heading = Math.atan2(b.vy, b.vx) + Math.PI / 2;
      const flap = 0.38 + 0.62 * Math.abs(Math.sin(t * b.flapSpeed + b.flapPhase));

      c.save();
      c.translate(b.x, b.y);
      c.rotate(heading);
      c.scale(b.scale, b.scale);

      // Left & Right Heart-Shaped Wings (no shadowBlur for crisp 60fps)
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side * flap, 1);

        // Upper Heart Wing
        c.save();
        c.translate(9, -3);
        c.rotate(0.58);
        c.fillStyle = b.wingColor;
        c.globalAlpha = 0.92;
        drawHeartPath(c, 22);
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,0.85)';
        c.lineWidth = 1;
        c.stroke();

        // Inner Heart Accent
        c.fillStyle = b.accentColor;
        c.globalAlpha = 0.58;
        drawHeartPath(c, 11);
        c.fill();
        c.restore();

        // Lower Heart Wing
        c.save();
        c.translate(7, 8);
        c.rotate(2.25);
        c.fillStyle = b.wingColor;
        c.globalAlpha = 0.85;
        drawHeartPath(c, 15);
        c.fill();
        c.restore();

        c.restore();
      }

      // Cute body & antennae
      c.fillStyle = '#fff9fc';
      c.beginPath();
      c.ellipse(0, 2, 2.2, 8.5, 0, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, -6);
      c.quadraticCurveTo(-4, -13, -7, -14);
      c.moveTo(0, -6);
      c.quadraticCurveTo(4, -13, 7, -14);
      c.stroke();

      c.restore();
    };

    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = !document.hidden;

    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        lastTime = performance.now();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      // 1. Twinkling 4-point background stars & glitter via pre-rendered sprites
      for (const star of stars) {
        const pulse = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * star.speed + star.phase));
        const dim = star.size * 4.2 * (0.75 + pulse * 0.4);
        ctx.globalAlpha = pulse * 0.88;
        ctx.drawImage(starSprites[star.spriteIdx], star.x - dim / 2, star.y - dim / 2, dim, dim);
      }
      ctx.globalAlpha = 1;

      // 2. Rose petals (final letter mode)
      for (const p of petals) {
        p.x += (p.vx + Math.sin(t * 1.2 + p.y * 0.02) * 0.35) * (dt * 60);
        p.y += p.vy * (dt * 60);
        p.angle += p.spin * (dt * 60);
        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.8, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Floating Hearts with gentle pop & respawn
      for (let i = 0; i < hearts.length; i++) {
        const h = hearts[i];
        const sprite = heartSprites[h.colorIdx];
        if (!h.popping) {
          h.y -= h.speedY * (dt * 60);
          const swayX = Math.sin(t * h.swaySpeed + h.phase) * h.swayAmp;
          const drawX = h.x + swayX;

          if (h.y <= h.popY || h.y < -30) {
            h.popping = true;
            h.popProgress = 0;
            if (trailParticles.length < cfg.maxTrailParticles) {
              for (let k = 0; k < 4; k++) {
                const ang = (Math.PI * 2 * k) / 4 + Math.random() * 0.6;
                trailParticles.push({
                  x: drawX,
                  y: h.y,
                  vx: Math.cos(ang) * (0.7 + Math.random() * 0.9),
                  vy: Math.sin(ang) * (0.7 + Math.random() * 0.9),
                  size: 3.5 + Math.random() * 2.5,
                  life: 0,
                  maxLife: 0.45 + Math.random() * 0.25,
                  colorIdx: Math.floor(Math.random() * sparkSprites.length),
                  twinkle: Math.random() * 10
                });
              }
            }
          } else {
            const drawDim = h.size * 2.15;
            ctx.save();
            ctx.translate(drawX, h.y);
            ctx.rotate(Math.sin(t * 1.3 + h.phase) * 0.16);
            ctx.globalAlpha = h.alpha;
            ctx.drawImage(sprite, -drawDim / 2, -drawDim / 2, drawDim, drawDim);
            ctx.restore();
          }
        } else {
          h.popProgress += dt * 2.5;
          const swayX = Math.sin(t * h.swaySpeed + h.phase) * h.swayAmp;
          const drawX = h.x + swayX;
          if (h.popProgress >= 1) {
            hearts[i] = createHeart(false);
          } else {
            const scale = 1 + h.popProgress * 0.65;
            const alpha = h.alpha * (1 - h.popProgress);
            const drawDim = h.size * 2.15 * (1 - h.popProgress * 0.35);
            ctx.save();
            ctx.translate(drawX, h.y);
            ctx.scale(scale, scale);
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = heartColors[h.colorIdx];
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(0, -h.size * 0.15, h.size * 0.56 * (0.7 + h.popProgress * 0.8), 0, Math.PI * 2);
            ctx.stroke();
            ctx.drawImage(sprite, -drawDim / 2, -drawDim / 2, drawDim, drawDim);
            ctx.restore();
          }
        }
      }

      // 4. Magical Flying Heart-Wing Butterflies & Rocket Spark Trails
      for (const b of butterflies) {
        b.targetAngle += (Math.random() - 0.5) * 0.14;

        const margin = 70;
        if (b.x < margin) b.targetAngle = Math.atan2(Math.sin(b.targetAngle), Math.abs(Math.cos(b.targetAngle)) + 0.6);
        if (b.x > width - margin)
          b.targetAngle = Math.atan2(Math.sin(b.targetAngle), -Math.abs(Math.cos(b.targetAngle)) - 0.6);
        if (b.y < margin) b.targetAngle = Math.atan2(Math.abs(Math.sin(b.targetAngle)) + 0.6, Math.cos(b.targetAngle));
        if (b.y > height - margin)
          b.targetAngle = Math.atan2(-Math.abs(Math.sin(b.targetAngle)) - 0.6, Math.cos(b.targetAngle));

        const desiredVx = Math.cos(b.targetAngle) * b.speed;
        const desiredVy = Math.sin(b.targetAngle) * b.speed;
        b.vx += (desiredVx - b.vx) * 0.045;
        b.vy += (desiredVy - b.vy) * 0.045;

        b.x += b.vx * (dt * 60);
        b.y += b.vy * (dt * 60);

        const emitCount = mode === 'final-letter' ? 1 : 2;
        const mag = Math.hypot(b.vx, b.vy) || 1;
        const backX = -b.vx / mag;
        const backY = -b.vy / mag;
        if (trailParticles.length < cfg.maxTrailParticles) {
          for (let e = 0; e < emitCount; e++) {
            const spread = (Math.random() - 0.5) * 0.9;
            const speed = 0.65 + Math.random() * 1.45;
            trailParticles.push({
              x: b.x + backX * 10 + (Math.random() - 0.5) * 6,
              y: b.y + backY * 10 + (Math.random() - 0.5) * 6,
              vx: backX * speed + Math.cos(spread) * (Math.random() - 0.5) * 0.7,
              vy: backY * speed + Math.sin(spread) * (Math.random() - 0.5) * 0.7,
              size: 4 + Math.random() * 4.5,
              life: 0,
              maxLife: 0.42 + Math.random() * 0.45,
              colorIdx: Math.floor(Math.random() * sparkSprites.length),
              twinkle: Math.random() * 12
            });
          }
        }
      }

      // Render rocket spark trails with additive glow via pre-rendered sprites
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = trailParticles.length - 1; i >= 0; i--) {
        const p = trailParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          trailParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * (dt * 60);
        p.y += p.vy * (dt * 60);
        p.vx *= 0.97;
        p.vy *= 0.97;

        const progress = p.life / p.maxLife;
        const flicker = 0.6 + 0.4 * Math.sin(t * 28 + p.twinkle);
        const alpha = (1 - progress) * flicker * 0.92;
        const dim = Math.max(2, p.size * 2.2 * (1 - progress * 0.55));

        ctx.globalAlpha = alpha;
        ctx.drawImage(sparkSprites[p.colorIdx], p.x - dim / 2, p.y - dim / 2, dim, dim);
      }
      ctx.restore();

      // Draw butterflies on top of their trails
      for (const b of butterflies) {
        drawHeartWingButterfly(ctx, b, t);
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      aria-hidden="true"
    />
  );
};
