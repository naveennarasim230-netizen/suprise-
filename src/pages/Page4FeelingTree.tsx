import React, { useEffect, useRef, useState } from 'react';
import { FlowerButton } from '../components/FlowerButton';

interface Page4FeelingTreeProps {
  onNext: () => void;
  disabled?: boolean;
}

interface BranchSeg {
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  w0: number;
  w1: number;
  depth: number;
  startOrder: number;
  endOrder: number;
}

interface TreeFlower {
  x: number;
  y: number;
  type: 0 | 1; // 0: 💮 White Flower, 1: 🌸 Cherry Blossom
  size: number;
  rotation: number;
  swayPhase: number;
  bloomAt: number; // 0..1 normalized bloom progress
  sparked: boolean;
}

interface FallingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  spin: number;
  size: number;
  color: string;
  alpha: number;
}

interface BloomSparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const LETTER_TEXT = `Dear Abi, 💗

Sometimes, the most beautiful things in life happen without us even realizing it.

One day, someone becomes a part of our everyday conversations, our silly jokes, our random smiles, and suddenly, even the smallest moments start feeling special.

That's what makes our bond so beautiful to me.

I don't know how you manage to make ordinary days feel a little brighter, or how a simple conversation with you can turn into one of my favourite memories.

There are so many little things about our Relationship that I genuinely treasure. The random talks, the laughter, the unforgettable moments, and even those silly conversations that make absolutely no sense.

If there is one thing I wish for, it's that we never lose this beautiful connection we share.

I hope we keep growing, laughing, teasing each other, supporting one another, and collecting countless memories together.

And whenever life gets busy, I hope we always find our way back to these little moments that make our bond so special.

So, on your special day, I just want you to know how precious your presence is in my little world.

Keep smiling, keep being your wonderful self, and never forget how special you are. 🥹🌸

With a thousand beautiful memories waiting to be made,

Someone who treasures you more than words can explain. 💗`;
const LETTER_SIGNATURE_START = 'Someone who treasures you';

function createBlossomSprite(type: 0 | 1): HTMLCanvasElement {
  const size = 96;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);

    if (type === 0) {
      // 💮 White Flower
      const g = ctx.createLinearGradient(0, -4, 0, -40);
      g.addColorStop(0, '#ffd4e6');
      g.addColorStop(0.38, '#ffffff');
      g.addColorStop(1, '#fff9fc');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.bezierCurveTo(-18, -12, -18, -38, 0, -42);
      ctx.bezierCurveTo(18, -38, 18, -12, 0, -4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 160, 200, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      // 🌸 Cherry Blossom
      const g = ctx.createLinearGradient(0, -4, 0, -40);
      g.addColorStop(0, '#ff6ea8');
      g.addColorStop(0.5, '#ffb8d7');
      g.addColorStop(1, '#fff2f8');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.bezierCurveTo(-17, -11, -18, -36, -5, -40);
      ctx.lineTo(0, -34);
      ctx.lineTo(5, -40);
      ctx.bezierCurveTo(18, -36, 17, -11, 0, -4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, cy);
  for (let s = 0; s < 8; s++) {
    const a = (Math.PI * 2 * s) / 8;
    ctx.strokeStyle = type === 0 ? '#ff85b8' : '#d62e73';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
    ctx.stroke();
    ctx.fillStyle = '#ffe082';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 11, Math.sin(a) * 11, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return c;
}

export const Page4FeelingTree: React.FC<Page4FeelingTreeProps> = ({
  onNext,
  disabled = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const [showLetterBox, setShowLetterBox] = useState<boolean>(false);
  const [typedLength, setTypedLength] = useState<number>(0);
  const [letterDone, setLetterDone] = useState<boolean>(false);
  const [clickedNext, setClickedNext] = useState<boolean>(false);

  // Canvas animation: Grow Tree -> Wait 2s -> Sequential Flowers -> Reveal Letter Box
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const setupSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setupSize();

    const isMobile = width < 768;
    const treeBaseX = isMobile ? width * 0.56 : width * 0.74;
    const treeBaseY = isMobile ? height * 0.52 : height + 10;
    const treeScale = isMobile
      ? Math.min(width, height * 0.55) / 560
      : Math.min(width * 0.52, height) / 680;

    // Seeded pseudo-random for balanced deterministic organic tree
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const segments: BranchSeg[] = [];
    const candidateBlooms: Array<{ x: number; y: number; depth: number }> = [];

    const maxDepth = 7;

    const buildBranch = (
      x0: number,
      y0: number,
      angle: number,
      length: number,
      width0: number,
      depth: number,
      orderStart: number
    ) => {
      const bend = (rand() - 0.5) * 0.28;
      const x1 = x0 + Math.cos(angle) * length;
      const y1 = y0 + Math.sin(angle) * length;
      const mx = (x0 + x1) / 2 + Math.cos(angle + Math.PI / 2) * length * bend;
      const my = (y0 + y1) / 2 + Math.sin(angle + Math.PI / 2) * length * bend;
      const w1 = width0 * (depth === 0 ? 0.72 : 0.68);
      const orderEnd = orderStart + 1 / (maxDepth + 1);

      segments.push({
        x0,
        y0,
        cx: mx,
        cy: my,
        x1,
        y1,
        w0: width0,
        w1,
        depth,
        startOrder: depth / (maxDepth + 1),
        endOrder: (depth + 1) / (maxDepth + 1)
      });

      if (depth >= 2) {
        candidateBlooms.push({ x: x1, y: y1, depth });
        candidateBlooms.push({ x: mx, y: my, depth });
      }
      if (depth >= 4) {
        candidateBlooms.push({
          x: x1 + (rand() - 0.5) * 26 * treeScale,
          y: y1 + (rand() - 0.5) * 22 * treeScale,
          depth
        });
      }

      if (depth >= maxDepth) return;

      const spreadBase = depth === 0 ? 0.42 : 0.34 + rand() * 0.14;
      const lenRatio = depth === 0 ? 0.76 : 0.73 + rand() * 0.08;

      buildBranch(
        x1,
        y1,
        angle - spreadBase + (rand() - 0.5) * 0.12,
        length * lenRatio,
        w1,
        depth + 1,
        orderEnd
      );
      buildBranch(
        x1,
        y1,
        angle + spreadBase + (rand() - 0.5) * 0.12,
        length * (lenRatio * (0.94 + rand() * 0.12)),
        w1,
        depth + 1,
        orderEnd
      );

      // Extra middle sub-limb on lower boughs for fuller canopy
      if (depth === 1 || depth === 2) {
        buildBranch(
          mx,
          my,
          angle + (rand() - 0.5) * 0.48,
          length * 0.62,
          w1 * 0.78,
          depth + 2,
          orderEnd
        );
      }
    };

    const trunkLen = (isMobile ? 125 : 175) * treeScale;
    const trunkWidth = (isMobile ? 24 : 34) * treeScale;
    buildBranch(treeBaseX, treeBaseY, -Math.PI / 2 - 0.03, trunkLen, trunkWidth, 0, 0);

    // Filter candidate blooms for natural even coverage across all branches
    const flowers: TreeFlower[] = [];
    const minDist = (isMobile ? 16 : 21) * treeScale;
    for (const c of candidateBlooms) {
      const tooClose = flowers.some(
        (f) => Math.hypot(f.x - c.x, f.y - c.y) < minDist
      );
      if (!tooClose) {
        flowers.push({
          x: c.x,
          y: c.y,
          type: flowers.length % 2 === 0 ? 1 : 0,
          size: (isMobile ? 20 : 27) * (0.82 + rand() * 0.45) * treeScale,
          rotation: rand() * Math.PI * 2,
          swayPhase: rand() * Math.PI * 2,
          bloomAt: 0,
          sparked: false
        });
      }
    }

    // Shuffle bloom order slightly while keeping balanced appearance
    for (let i = flowers.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [flowers[i], flowers[j]] = [flowers[j], flowers[i]];
    }
    flowers.forEach((f, idx) => {
      f.bloomAt = idx / Math.max(1, flowers.length);
    });

    const sprites = [createBlossomSprite(0), createBlossomSprite(1)];
    const sparkles: BloomSparkle[] = [];
    const fallingPetals: FallingPetal[] = [];

    const GROW_DURATION = 2.6; // seconds
    const WAIT_DURATION = 2.0; // EXACT 2-second waiting period after growth finishes
    const BLOOM_DURATION = 3.8; // sequential one-by-one blooming across all branches

    let letterTriggered = false;
    let rafId = 0;
    const startTime = performance.now();
    let lastTime = startTime;

    // Offscreen cache for static grown branches so we don't redraw 1,500 curves every frame
    const treeCache = document.createElement('canvas');
    treeCache.width = width;
    treeCache.height = height;
    const tctx = treeCache.getContext('2d')!;
    let cachedGrowProgress = -1;

    const drawQuadraticSegment = (
      targetCtx: CanvasRenderingContext2D,
      seg: BranchSeg,
      frac: number
    ) => {
      const t = Math.max(0, Math.min(1, frac));
      if (t <= 0) return;

      const steps = 6;
      const pts: Array<{ x: number; y: number; w: number }> = [];
      for (let i = 0; i <= steps; i++) {
        const u = (i / steps) * t;
        const inv = 1 - u;
        const px = inv * inv * seg.x0 + 2 * inv * u * seg.cx + u * u * seg.x1;
        const py = inv * inv * seg.y0 + 2 * inv * u * seg.cy + u * u * seg.y1;
        const pw = seg.w0 + (seg.w1 - seg.w0) * u;
        pts.push({ x: px, y: py, w: pw });
      }

      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        targetCtx.strokeStyle = seg.depth < 2 ? '#3d1e10' : seg.depth < 4 ? '#4d2716' : '#5e321e';
        targetCtx.lineWidth = (p0.w + p1.w) * 0.5;
        targetCtx.lineCap = 'round';
        targetCtx.beginPath();
        targetCtx.moveTo(p0.x, p0.y);
        targetCtx.lineTo(p1.x, p1.y);
        targetCtx.stroke();

        if (seg.depth < 4) {
          targetCtx.strokeStyle = 'rgba(138, 84, 52, 0.32)';
          targetCtx.lineWidth = Math.max(1, (p0.w + p1.w) * 0.14);
          targetCtx.beginPath();
          targetCtx.moveTo(p0.x - p0.w * 0.18, p0.y);
          targetCtx.lineTo(p1.x - p1.w * 0.18, p1.y);
          targetCtx.stroke();
        }
      }
    };

    const updateTreeCache = (growProgress: number) => {
      if (cachedGrowProgress >= 1) return;
      if (growProgress < 1 && Math.abs(growProgress - cachedGrowProgress) < 0.008) return;
      cachedGrowProgress = growProgress;
      tctx.clearRect(0, 0, treeCache.width, treeCache.height);
      for (const seg of segments) {
        if (growProgress <= seg.startOrder) continue;
        const segFrac =
          (growProgress - seg.startOrder) / Math.max(0.01, seg.endOrder - seg.startOrder);
        drawQuadraticSegment(tctx, seg, segFrac);
      }
    };

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      ctx.clearRect(0, 0, width, height);

      // Subtle warm light rays behind canopy once blooming starts
      const bloomElapsed = Math.max(0, elapsed - (GROW_DURATION + WAIT_DURATION));
      const bloomRatio = Math.min(1, bloomElapsed / BLOOM_DURATION);

      if (bloomRatio > 0) {
        ctx.save();
        const canopyCenterY = treeBaseY - trunkLen * 1.85;
        const rayGrad = ctx.createRadialGradient(
          treeBaseX,
          canopyCenterY,
          20,
          treeBaseX,
          canopyCenterY,
          360 * treeScale
        );
        rayGrad.addColorStop(0, `rgba(255, 198, 226, ${0.24 * bloomRatio})`);
        rayGrad.addColorStop(0.55, `rgba(255, 130, 190, ${0.1 * bloomRatio})`);
        rayGrad.addColorStop(1, 'rgba(255, 130, 190, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.arc(treeBaseX, canopyCenterY, 360 * treeScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 1. Draw growing/grown brown tree from cached offscreen layer
      const growProgress = Math.min(1, elapsed / GROW_DURATION);
      updateTreeCache(growProgress);
      ctx.drawImage(treeCache, 0, 0, width, height);

      // 2. After growth + EXACT 2-second wait -> draw blooming flowers one by one
      if (elapsed >= GROW_DURATION + WAIT_DURATION) {
        for (const f of flowers) {
          if (bloomRatio < f.bloomAt) continue;

          if (!f.sparked) {
            f.sparked = true;
            for (let s = 0; s < 3; s++) {
              const ang = Math.random() * Math.PI * 2;
              sparkles.push({
                x: f.x,
                y: f.y,
                vx: Math.cos(ang) * (0.4 + Math.random() * 0.9),
                vy: Math.sin(ang) * (0.4 + Math.random() * 0.9) - 0.3,
                life: 0,
                maxLife: 0.6 + Math.random() * 0.4,
                size: 1.5 + Math.random() * 2,
                color: f.type === 0 ? '#ffffff' : '#ffbad8'
              });
            }
          }

          const localP = Math.min(1, (bloomRatio - f.bloomAt) * 18);
          const popScale =
            localP < 0.7
              ? (localP / 0.7) * 1.15
              : 1.15 - ((localP - 0.7) / 0.3) * 0.15;
          const sway = Math.sin(elapsed * 1.6 + f.swayPhase) * 0.08;
          const drawSize = f.size * popScale;

          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rotation + sway);
          ctx.drawImage(
            sprites[f.type],
            -drawSize / 2,
            -drawSize / 2,
            drawSize,
            drawSize
          );
          ctx.restore();
        }
      }

      // 3. After full tree bloom -> reveal left romantic letter box + spawn gentle falling petals
      if (bloomRatio >= 1) {
        if (!letterTriggered) {
          letterTriggered = true;
          setShowLetterBox(true);
        }

        if (Math.random() < 0.14 && fallingPetals.length < 28 && flowers.length > 0) {
          const src = flowers[Math.floor(Math.random() * flowers.length)];
          fallingPetals.push({
            x: src.x,
            y: src.y,
            vx: -0.45 + (Math.random() - 0.5) * 0.6,
            vy: 0.6 + Math.random() * 0.75,
            rot: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.04,
            size: 5 + Math.random() * 5,
            color: Math.random() > 0.45 ? '#ffb8d8' : '#ffffff',
            alpha: 0.85
          });
        }
      }

      // Render ambient blooming sparkles
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparkles.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * (dt * 60);
        sp.y += sp.vy * (dt * 60);
        const alpha = 1 - sp.life / sp.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Render gentle falling petals
      for (let i = fallingPetals.length - 1; i >= 0; i--) {
        const p = fallingPetals[i];
        p.x += p.vx + Math.sin(elapsed * 2 + i) * 0.35;
        p.y += p.vy * (dt * 60);
        p.rot += p.spin;
        if (p.y > height + 20) {
          fallingPetals.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    const handleResize = () => {
      setupSize();
      treeCache.width = width;
      treeCache.height = height;
      cachedGrowProgress = -1;
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Fast, smooth typewriter effect after letter box appears
  useEffect(() => {
    if (!showLetterBox) return;
    let index = 0;
    const interval = window.setInterval(() => {
      index = Math.min(LETTER_TEXT.length, index + 1);
      setTypedLength(index);
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
      if (index >= LETTER_TEXT.length) {
        window.clearInterval(interval);
        setLetterDone(true);
      }
    }, 12);

    return () => window.clearInterval(interval);
  }, [showLetterBox]);

  const visibleText = LETTER_TEXT.slice(0, typedLength);
  const signatureStart = visibleText.indexOf(LETTER_SIGNATURE_START);
  const visibleLetterBody =
    signatureStart === -1 ? visibleText : visibleText.slice(0, signatureStart);
  const visibleSignature = signatureStart === -1 ? '' : visibleText.slice(signatureStart);

  return (
    <div
      className="relative min-h-dvh w-full overflow-hidden animate-fade-in-soft"
      style={{
        background:
          'radial-gradient(circle at 75% 42%, rgba(145, 22, 82, 0.55) 0%, transparent 55%), linear-gradient(155deg, #4f092c 0%, #38051e 50%, #240313 100%)'
      }}
    >
      {/* Full-screen Growing & Blooming Tree Canvas (Right side on desktop, upper half on mobile) */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      />

      {/* Left Side Romantic Letter Box (Appears ONLY after full tree finishes blooming) */}
      <div className="relative z-20 flex min-h-dvh w-full flex-col justify-end px-4 pt-[46dvh] pb-8 md:w-[54%] md:justify-center md:px-10 md:py-10 lg:px-14">
        {showLetterBox && (
          <div className="flex w-full max-w-xl flex-col items-center md:items-start animate-fade-in-up">
            <h2
              className="font-display mb-3 text-center text-lg font-semibold tracking-wide text-pink-100 sm:text-2xl md:text-left"
              style={{ textShadow: '0 0 18px rgba(255, 165, 210, 0.65)' }}
            >
              Some Feelings Are Too Beautiful for Words... 💌
            </h2>

            <div className="dark-rose-glass page4-letter-box relative w-full rounded-3xl">
              <div
                ref={scrollRef}
                className="romantic-scroll max-h-[42dvh] overflow-y-auto pr-2 md:max-h-[58dvh]"
              >
                <p className="font-letter whitespace-pre-wrap text-lg leading-[1.72] text-white sm:text-xl md:text-[22px]">
                  {visibleLetterBody}
                  {visibleSignature && (
                    <span className="font-script text-2xl font-semibold leading-none sm:text-3xl">
                      {visibleSignature}
                    </span>
                  )}
                  {!letterDone && (
                    <span className="animate-cursor ml-0.5 inline-block h-5 w-0.5 bg-pink-200 align-middle shadow-[0_0_8px_#ffffff]" />
                  )}
                </p>
              </div>
            </div>

            {/* Flower-Shaped NEXT Button — Revealed ONLY after complete letter finishes typing */}
            {letterDone && (
              <div className="mt-6 flex w-full flex-col items-center justify-center gap-2 animate-fade-in-up md:items-start md:pl-4">
                <FlowerButton
                  label="NEXT"
                  onClick={() => {
                    if (clickedNext || disabled) return;
                    setClickedNext(true);
                    onNext();
                  }}
                  disabled={clickedNext || disabled}
                  variant="pink"
                  size="md"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
