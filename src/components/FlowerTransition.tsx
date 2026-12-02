import React, { useEffect, useRef } from 'react';

interface FlowerTransitionProps {
  active: boolean;
  onCovered: () => void;
  onComplete: () => void;
}

type FlowerType = 0 | 1 | 2; // 0: 🌸 Cherry Blossom, 1: 💮 White Flower, 2: 🌺 Hibiscus

interface FlowerSprite {
  type: FlowerType;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  delay: number;
  maxScale: number;
  rotation: number;
  spin: number;
  fallSpeed: number;
  fallDrift: number;
  phase: number;
}

function createFlowerCanvas(type: FlowerType): HTMLCanvasElement {
  const size = 220;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const c = off.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Soft opaque floral backdrop circle so overlapping flowers leave ZERO background bleed
  const bg = c.createRadialGradient(cx, cy, 8, cx, cy, 98);
  if (type === 0) {
    bg.addColorStop(0, '#ffd6e8');
    bg.addColorStop(0.75, '#ffa6cc');
    bg.addColorStop(1, 'rgba(255, 166, 204, 0)');
  } else if (type === 1) {
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.75, '#fff0f6');
    bg.addColorStop(1, 'rgba(255, 240, 246, 0)');
  } else {
    bg.addColorStop(0, '#ff8cb6');
    bg.addColorStop(0.75, '#f24b88');
    bg.addColorStop(1, 'rgba(242, 75, 136, 0)');
  }
  c.fillStyle = bg;
  c.beginPath();
  c.arc(cx, cy, 98, 0, Math.PI * 2);
  c.fill();

  const petals = 5;
  for (let i = 0; i < petals; i++) {
    const angle = (Math.PI * 2 * i) / petals - Math.PI / 2;
    c.save();
    c.translate(cx, cy);
    c.rotate(angle);

    if (type === 0) {
      // 🌸 Cherry Blossom
      const pGrad = c.createLinearGradient(0, -10, 0, -92);
      pGrad.addColorStop(0, '#ff7ab2');
      pGrad.addColorStop(0.45, '#ffc2dc');
      pGrad.addColorStop(1, '#fff5fa');
      c.fillStyle = pGrad;
      c.beginPath();
      c.moveTo(0, -8);
      c.bezierCurveTo(-40, -25, -44, -84, -10, -92);
      c.lineTo(0, -80);
      c.lineTo(10, -92);
      c.bezierCurveTo(44, -84, 40, -25, 0, -8);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(255, 128, 178, 0.55)';
      c.lineWidth = 2;
      c.stroke();
    } else if (type === 1) {
      // 💮 White Flower
      const pGrad = c.createLinearGradient(0, -8, 0, -92);
      pGrad.addColorStop(0, '#ffd4e6');
      pGrad.addColorStop(0.35, '#ffffff');
      pGrad.addColorStop(1, '#fff8fb');
      c.fillStyle = pGrad;
      c.beginPath();
      c.moveTo(0, -8);
      c.bezierCurveTo(-42, -26, -42, -88, 0, -94);
      c.bezierCurveTo(42, -88, 42, -26, 0, -8);
      c.closePath();
      c.fill();
      c.strokeStyle = '#ff9bc4';
      c.lineWidth = 2.5;
      c.stroke();
    } else {
      // 🌺 Hibiscus
      const pGrad = c.createLinearGradient(0, -6, 0, -94);
      pGrad.addColorStop(0, '#c81d60');
      pGrad.addColorStop(0.42, '#ff4d8d');
      pGrad.addColorStop(1, '#ff9ec2');
      c.fillStyle = pGrad;
      c.beginPath();
      c.moveTo(0, -6);
      c.bezierCurveTo(-46, -24, -48, -88, 0, -95);
      c.bezierCurveTo(48, -88, 46, -24, 0, -6);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(255, 210, 226, 0.5)';
      c.lineWidth = 1.8;
      c.stroke();
    }

    c.restore();
  }

  // Center stamens
  c.save();
  c.translate(cx, cy);
  if (type === 2) {
    // Hibiscus glowing center + protruding stamen
    c.fillStyle = '#9e1149';
    c.beginPath();
    c.arc(0, 0, 18, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#ffd166';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(10, -24, 18, -42);
    c.stroke();
    for (let s = 0; s < 6; s++) {
      c.fillStyle = '#ffe680';
      c.beginPath();
      c.arc(14 + Math.cos(s) * 7, -34 + Math.sin(s) * 7, 3.5, 0, Math.PI * 2);
      c.fill();
    }
  } else {
    for (let s = 0; s < 10; s++) {
      const a = (Math.PI * 2 * s) / 10;
      c.strokeStyle = type === 0 ? '#e84388' : '#ff7ab2';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
      c.stroke();
      c.fillStyle = '#ffd166';
      c.beginPath();
      c.arc(Math.cos(a) * 22, Math.sin(a) * 22, 3.2, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = type === 0 ? '#fff0f6' : '#ff85b8';
    c.beginPath();
    c.arc(0, 0, 9, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  return off;
}

export const FlowerTransition: React.FC<FlowerTransitionProps> = ({
  active,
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

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spritesCache = [
      createFlowerCanvas(0),
      createFlowerCanvas(1),
      createFlowerCanvas(2)
    ];

    const cx = width / 2;
    const cy = height / 2;

    // 3 hero flowers initially in center moving to 3 distinct corners/directions
    const heroTargets = [
      { x: width * 0.16, y: height * 0.18, type: 0 as FlowerType }, // 🌸 top-left
      { x: width * 0.84, y: height * 0.2, type: 1 as FlowerType },  // 💮 top-right
      { x: width * 0.5, y: height * 0.82, type: 2 as FlowerType }   // 🌺 bottom-center
    ];

    const heroFlowers: FlowerSprite[] = heroTargets.map((t, idx) => ({
      type: t.type,
      startX: cx,
      startY: cy,
      targetX: t.x,
      targetY: t.y,
      delay: 0,
      maxScale: 0.95,
      rotation: idx * 0.6,
      spin: (idx % 2 === 0 ? 1 : -1) * 1.4,
      fallSpeed: 420 + Math.random() * 200,
      fallDrift: (Math.random() - 0.5) * 100,
      phase: Math.random() * Math.PI * 2
    }));

    // Dense jittered grid to guarantee 100% opaque coverage with zero gaps
    const baseCell = Math.max(76, Math.min(width, height) * 0.12);
    const cols = Math.ceil(width / baseCell) + 2;
    const rows = Math.ceil(height / baseCell) + 2;
    const gridFlowers: FlowerSprite[] = [];

    for (let r = -1; r < rows; r++) {
      for (let c = -1; c < cols; c++) {
        const tx = c * baseCell + baseCell * 0.5 + (Math.random() - 0.5) * baseCell * 0.42;
        const ty = r * baseCell + baseCell * 0.5 + (Math.random() - 0.5) * baseCell * 0.42;
        const origin = heroTargets[(Math.abs(r + c) + Math.floor(Math.random() * 3)) % 3];
        const distNorm = Math.hypot(tx - cx, ty - cy) / Math.hypot(cx, cy);
        const spawnDelay = 0.18 + Math.min(0.45, distNorm * 0.38) + Math.random() * 0.12;
        const heroProg = Math.min(1, spawnDelay / 0.45);
        gridFlowers.push({
          type: ((r * 3 + c + Math.floor(Math.random() * 3)) % 3 + 3) % 3 as FlowerType,
          startX: cx + (origin.x - cx) * heroProg,
          startY: cy + (origin.y - cy) * heroProg,
          targetX: tx,
          targetY: ty,
          delay: spawnDelay,
          maxScale: (baseCell * 2.02) / 220,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 2.2,
          fallSpeed: height * (0.85 + Math.random() * 0.55),
          fallDrift: (Math.random() - 0.5) * 140,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    // Extra random blooms for lush fullness
    const extraCount = Math.floor((width * height) / 14000);
    for (let i = 0; i < extraCount; i++) {
      const tx = Math.random() * width;
      const ty = Math.random() * height;
      const origin = heroTargets[i % 3];
      gridFlowers.push({
        type: (i % 3) as FlowerType,
        startX: origin.x,
        startY: origin.y,
        targetX: tx,
        targetY: ty,
        delay: 0.25 + Math.random() * 0.48,
        maxScale: (baseCell * (1.35 + Math.random() * 0.6)) / 220,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 2.8,
        fallSpeed: height * (0.9 + Math.random() * 0.65),
        fallDrift: (Math.random() - 0.5) * 160,
        phase: Math.random() * Math.PI * 2
      });
    }

    const COVER_TIME = 1.25; // Complete 100% zero-gap coverage well within 2 seconds
    const FALL_END = 2.0;    // Total 2.0-second transition including petal fall reveal
    const drawList = [...gridFlowers, ...heroFlowers];
    let coveredFired = false;
    let completedFired = false;
    let rafId = 0;
    const startTime = performance.now();

    const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
    const easeInQuad = (x: number) => x * x;

    const renderFrame = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      ctx.clearRect(0, 0, width, height);

      if (elapsed >= COVER_TIME && !coveredFired) {
        coveredFired = true;
        onCoveredRef.current();
      }

      // Soft petal-pink opaque under-veil ONLY at peak coverage (1.05s..1.32s)
      // Guarantees zero single-pixel gaps during peak coverage while flowers tile 100% over it
      if (elapsed > 1.02 && elapsed < 1.38) {
        const veilAlpha =
          elapsed < COVER_TIME
            ? Math.min(1, (elapsed - 1.02) / 0.16)
            : Math.max(0, 1 - (elapsed - COVER_TIME) / 0.13);
        ctx.save();
        ctx.fillStyle = `rgba(255, 224, 238, ${veilAlpha})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      for (const f of drawList) {
        let x = f.startX;
        let y = f.startY;
        let scale = 0;
        let alpha = 1;
        let rot = f.rotation;

        if (elapsed < COVER_TIME) {
          // Phase 1 & 2: center -> corners, then rapid multiply across entire screen
          if (f.delay === 0) {
            // Hero flowers start right in center at t=0, spread smoothly toward corners
            const p = Math.min(1, elapsed / 0.52);
            const e = easeOutCubic(p);
            x = f.startX + (f.targetX - f.startX) * e;
            y = f.startY + (f.targetY - f.startY) * e;
            scale = 0.45 + e * 0.58;
            rot = f.rotation + elapsed * f.spin;
          } else {
            const localT = Math.max(0, elapsed - f.delay);
            const dur = Math.max(0.25, COVER_TIME - f.delay - 0.05);
            const p = Math.min(1, localT / dur);
            if (p <= 0) continue;
            const e = easeOutCubic(p);
            x = f.startX + (f.targetX - f.startX) * e;
            y = f.startY + (f.targetY - f.startY) * e;
            scale = f.maxScale * (0.2 + 0.92 * e);
            alpha = Math.min(1, p * 2.2);
            rot = f.rotation + elapsed * f.spin;
          }
        } else {
          // Phase 3: fall downward like flower petals & fade out smoothly
          const fallT = Math.min(1, (elapsed - COVER_TIME) / (FALL_END - COVER_TIME));
          const drop = easeInQuad(fallT);
          x =
            f.targetX +
            Math.sin(fallT * 5 + f.phase) * 34 +
            f.fallDrift * fallT;
          y = f.targetY + drop * (f.fallSpeed * 1.15);
          scale = (f.delay === 0 ? 1.0 : f.maxScale * 1.12) * (1 - fallT * 0.28);
          alpha = Math.max(0, 1 - Math.pow(fallT, 1.35));
          rot = f.rotation + elapsed * f.spin * 1.8;
        }

        if (alpha <= 0.01 || scale <= 0.01) continue;

        const img = spritesCache[f.type];
        const drawSize = 220 * scale;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        ctx.restore();
      }

      if (elapsed < FALL_END) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else if (!completedFired) {
        completedFired = true;
        onCompleteRef.current();
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-auto fixed inset-0 z-50 h-full w-full"
      aria-hidden="true"
    />
  );
};
