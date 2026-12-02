import React, { useEffect, useRef } from 'react';

interface ParticleTransitionProps {
  active: boolean;
  palette: 'white' | 'gold-pink' | 'dream';
  targetBg?: string;
  durationMs?: number;
  onCovered: () => void;
  onComplete: () => void;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  spriteIdx: number;
  alpha: number;
}

function createGlowSprite(color: string): HTMLCanvasElement {
  const dim = 28;
  const c = document.createElement('canvas');
  c.width = dim;
  c.height = dim;
  const ctx = c.getContext('2d')!;
  const half = dim / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, dim, dim);
  return c;
}

export const ParticleTransition: React.FC<ParticleTransitionProps> = ({
  active,
  palette,
  targetBg = '#000000',
  durationMs = 1150,
  onCovered,
  onComplete
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCoveredRef = useRef(onCovered);
  const onCompleteRef = useRef(onComplete);
  onCoveredRef.current = onCovered;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors =
      palette === 'white'
        ? ['#ffffff', '#f8fafc', '#e2e8f0']
        : palette === 'gold-pink'
          ? ['#ffd166', '#ff85b8', '#fff4cc', '#ffffff']
          : ['#ff9ed2', '#ffd166', '#bae6fd', '#ffffff'];

    const sprites = colors.map(createGlowSprite);
    const count = width < 640 ? 120 : 180;

    const particles: BurstParticle[] = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 14;
      return {
        x: width / 2 + (Math.random() - 0.5) * 60,
        y: height / 2 + (Math.random() - 0.5) * 60,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 7 + Math.random() * 12,
        spriteIdx: Math.floor(Math.random() * sprites.length),
        alpha: 0.78 + Math.random() * 0.22
      };
    });

    const start = performance.now();
    let last = start;
    let covered = false;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const elapsed = now - start;
      const p = Math.min(1, elapsed / durationMs);

      ctx.clearRect(0, 0, width, height);

      // Smooth fade cover at midpoint (0.44..0.52)
      let veilAlpha = 0;
      if (p < 0.5) {
        veilAlpha = Math.min(1, p / 0.42);
      } else {
        if (!covered) {
          covered = true;
          onCoveredRef.current();
        }
        veilAlpha = Math.max(0, 1 - (p - 0.5) / 0.5);
      }

      ctx.fillStyle = targetBg;
      ctx.globalAlpha = veilAlpha;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const stepScale = dt * 60;
      for (const pt of particles) {
        pt.x += pt.vx * stepScale;
        pt.y += pt.vy * stepScale;
        pt.vx *= 0.985;
        pt.vy *= 0.985;

        ctx.globalAlpha = pt.alpha * (1 - p);
        const dim = pt.size;
        ctx.drawImage(sprites[pt.spriteIdx], pt.x - dim / 2, pt.y - dim / 2, dim, dim);
      }
      ctx.restore();

      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        onCompleteRef.current();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, palette, targetBg, durationMs]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-auto fixed inset-0 z-50 h-full w-full"
      aria-hidden="true"
    />
  );
};
