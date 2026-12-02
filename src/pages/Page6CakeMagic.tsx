import React, { useEffect, useRef, useState } from 'react';
import { Cake3D } from '../components/Cake3D';
import { FlowerButton } from '../components/FlowerButton';
import { soundEngine } from '../utils/soundEngine';

interface Page6CakeMagicProps {
  onNext: () => void;
  disabled?: boolean;
}

interface BurnSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  type: 'flame' | 'ember' | 'smoke' | 'ash';
}

export const Page6CakeMagic: React.FC<Page6CakeMagicProps> = ({
  onNext,
  disabled = false
}) => {
  const [stage, setStage] = useState<'paper' | 'burning' | 'cake'>('paper');
  const [cakeAssembled, setCakeAssembled] = useState<boolean>(false);
  const [isLit, setIsLit] = useState<boolean>(false);
  const [clickedNext, setClickedNext] = useState<boolean>(false);

  const paperCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Render realistic delicate white tissue paper + noise-based digital burn effect (~75% burn)
  useEffect(() => {
    if (stage === 'cake') return;
    const canvas = paperCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // Pre-generate delicate white tissue paper texture on offscreen canvas
    const tissue = document.createElement('canvas');
    tissue.width = width;
    tissue.height = height;
    const tctx = tissue.getContext('2d')!;

    tctx.fillStyle = '#fdfcfb';
    tctx.fillRect(0, 0, width, height);

    // Subtle tissue paper crinkles & diagonal delicate fibers
    for (let i = 0; i < 38; i++) {
      const x0 = Math.random() * width;
      const y0 = Math.random() * height;
      const len = 90 + Math.random() * 240;
      const ang = Math.random() * Math.PI * 2;
      const grad = tctx.createLinearGradient(
        x0,
        y0,
        x0 + Math.cos(ang) * len,
        y0 + Math.sin(ang) * len
      );
      grad.addColorStop(0, 'rgba(232, 228, 224, 0)');
      grad.addColorStop(0.5, 'rgba(222, 216, 212, 0.32)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      tctx.strokeStyle = grad;
      tctx.lineWidth = 1.2 + Math.random() * 2.5;
      tctx.beginPath();
      tctx.moveTo(x0, y0);
      tctx.quadraticCurveTo(
        x0 + Math.cos(ang + 0.3) * len * 0.5,
        y0 + Math.sin(ang + 0.3) * len * 0.5,
        x0 + Math.cos(ang) * len,
        y0 + Math.sin(ang) * len
      );
      tctx.stroke();
    }

    // Fine tissue fiber speckles
    tctx.fillStyle = 'rgba(218, 214, 210, 0.25)';
    for (let i = 0; i < 900; i++) {
      tctx.fillRect(Math.random() * width, Math.random() * height, 1.5, 1.5);
    }

    // Draw initial crisp white tissue paper
    ctx.drawImage(tissue, 0, 0);

    if (stage !== 'burning') return;

    // Cellular organic burn mask grid (approx 90x60 cells)
    const cols = 92;
    const rows = Math.max(48, Math.round((cols * height) / width));
    const cellW = width / cols;
    const cellH = height / rows;
    const totalCells = cols * rows;

    // Assign organic multi-frequency threshold per cell for jagged realistic burn front
    const igniteTime = new Float32Array(totalCells);
    const seedX = width * 0.86;
    const seedY = height * 0.84;
    const maxDist = Math.hypot(seedX, seedY);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = (c + 0.5) * cellW;
        const py = (r + 0.5) * cellH;
        const dist = Math.hypot(px - seedX, py - seedY) / maxDist;
        const wave =
          Math.sin(c * 0.32 + r * 0.18) * 0.07 +
          Math.cos(c * 0.14 - r * 0.29) * 0.06 +
          (Math.random() - 0.5) * 0.085;
        igniteTime[r * cols + c] = Math.max(0.02, dist * 0.88 + wave);
      }
    }

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = width;
    maskCanvas.height = height;
    const mctx = maskCanvas.getContext('2d')!;
    mctx.fillStyle = '#ffffff';
    mctx.fillRect(0, 0, width, height);

    const compositeCanvas = document.createElement('canvas');
    compositeCanvas.width = width;
    compositeCanvas.height = height;
    const cctx = compositeCanvas.getContext('2d')!;

    const carved = new Uint8Array(totalCells);
    let burnedCount = 0;

    const sparks: BurnSpark[] = [];
    const start = performance.now();
    let rafId = 0;
    let last = start;
    let finished = false;
    let fadeOutStart = 0;

    const animateBurn = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const elapsed = (now - start) / 1000;

      // Burn progress advances naturally over ~3.4 seconds to consume 75%
      const front = elapsed * 0.29;

      // Incrementally carve ONLY newly ignited cells (100x faster than full grid redraw)
      mctx.save();
      mctx.globalCompositeOperation = 'destination-out';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          if (!carved[idx] && front > igniteTime[idx]) {
            carved[idx] = 1;
            burnedCount++;
            const px = (c + 0.5) * cellW;
            const py = (r + 0.5) * cellH;
            const rad = Math.max(cellW, cellH) * 0.94;
            mctx.beginPath();
            mctx.arc(px, py, rad, 0, Math.PI * 2);
            mctx.fill();
          }
        }
      }
      mctx.restore();

      const burnedFraction = burnedCount / totalCells;

      // Start fading remaining ~25% once 75% is burned away
      let remainingAlpha = 1;
      if (burnedFraction >= 0.75 && !finished) {
        finished = true;
        fadeOutStart = now;
      }
      if (finished) {
        const fadeP = Math.min(1, (now - fadeOutStart) / 480);
        remainingAlpha = 1 - fadeP;
        if (fadeP >= 1) {
          setStage('cake');
          return;
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Composite remaining tissue paper texture using persistent carve mask
      cctx.clearRect(0, 0, width, height);
      cctx.globalCompositeOperation = 'source-over';
      cctx.drawImage(maskCanvas, 0, 0);
      cctx.globalCompositeOperation = 'source-in';
      cctx.drawImage(tissue, 0, 0);

      ctx.save();
      ctx.globalAlpha = remainingAlpha;
      ctx.drawImage(compositeCanvas, 0, 0);

      // Charred edge & glowing ember front around cells actively burning
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const thr = igniteTime[r * cols + c];
          const delta = front - thr;
          if (delta > -0.022 && delta < 0.042) {
            const px = (c + 0.5) * cellW;
            const py = (r + 0.5) * cellH;
            const rad = Math.max(cellW, cellH) * 0.9;

            // Dark charred crisp rim
            ctx.strokeStyle = 'rgba(42, 22, 12, 0.82)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(px, py, rad, 0, Math.PI * 2);
            ctx.stroke();

            // Glowing molten orange/red edge
            ctx.strokeStyle = 'rgba(255, 115, 24, 0.92)';
            ctx.lineWidth = 2.2;
            ctx.stroke();

            // Emit flames, embers & smoke along burn front
            if (Math.random() < 0.14 && sparks.length < 240) {
              const kind = Math.random();
              sparks.push({
                x: px + (Math.random() - 0.5) * cellW,
                y: py + (Math.random() - 0.5) * cellH,
                vx: (Math.random() - 0.5) * 0.9,
                vy: kind < 0.72 ? -(1.4 + Math.random() * 2.6) : 0.7 + Math.random() * 1.1,
                size: kind < 0.5 ? 5 + Math.random() * 8 : 2 + Math.random() * 3,
                life: 0,
                maxLife: 0.35 + Math.random() * 0.45,
                type:
                  kind < 0.48
                    ? 'flame'
                    : kind < 0.74
                      ? 'ember'
                      : kind < 0.9
                        ? 'smoke'
                        : 'ash'
              });
            }
          }
        }
      }
      ctx.restore();

      // Draw rising realistic flames, embers, smoke & falling ash
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * (dt * 60);
        sp.y += sp.vy * (dt * 60);
        const p = sp.life / sp.maxLife;
        const alpha = (1 - p) * remainingAlpha;

        ctx.save();
        ctx.globalAlpha = alpha;
        if (sp.type === 'flame') {
          ctx.globalCompositeOperation = 'lighter';
          const g = ctx.createRadialGradient(sp.x, sp.y, 1, sp.x, sp.y, sp.size);
          g.addColorStop(0, '#fff7b2');
          g.addColorStop(0.45, '#ff8c1a');
          g.addColorStop(1, 'rgba(230, 40, 10, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (sp.type === 'ember') {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = '#ffbb33';
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else if (sp.type === 'smoke') {
          ctx.fillStyle = `rgba(95, 85, 82, ${0.26 * (1 - p)})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * (1.8 + p * 2.5), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(48, 42, 40, 0.72)';
          ctx.fillRect(sp.x, sp.y, sp.size, sp.size * 0.6);
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(animateBurn);
    };

    rafId = window.requestAnimationFrame(animateBurn);
    return () => window.cancelAnimationFrame(rafId);
  }, [stage]);

  const handleLightUp = () => {
    if (isLit) return;
    soundEngine.playChimeSuccess();
    setIsLit(true);
  };

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-x-hidden px-4 py-7 sm:px-6 sm:py-9"
      style={{
        background:
          'radial-gradient(circle at 50% 40%, #5c163a 0%, #33091f 58%, #1a0410 100%)'
      }}
    >
      {/* SCENE 2–6: Cake Stage (mounts cleanly once burning completes 75%) */}
      {stage === 'cake' && (
        <div className="relative z-10 flex w-full max-w-3xl flex-1 flex-col items-center justify-center text-center animate-fade-in-soft">
          {/* Heading Above Cake */}
          {cakeAssembled && (
            <header className="mb-1 flex flex-col items-center animate-fade-in-up">
              <h1
                className="font-display text-xl font-extrabold tracking-wide text-white sm:text-3xl md:text-4xl"
                style={{
                  textShadow:
                    '0 0 22px rgba(255, 165, 210, 0.75), 0 2px 10px rgba(0,0,0,0.4)'
                }}
              >
                A LITTLE CAKE, MADE WITH A LOT OF LOVE 🎂
              </h1>
              <p className="font-hand mt-2 max-w-xl text-lg text-pink-200 sm:text-2xl">
                Because someone as special as you deserves the sweetest celebration, Abi! 🥹💗
              </p>
            </header>
          )}

          {/* 3D Falling & Assembled Pink Birthday Cake */}
          <div className="w-full max-w-lg">
            <Cake3D isLit={isLit} onAssembled={() => setCakeAssembled(true)} />
          </div>

          {/* SCENE 4: Interactive LIGHT UP Button (when assembled and unlit) */}
          {cakeAssembled && !isLit && (
            <div className="mt-2 flex flex-col items-center gap-3 animate-fade-in-up">
              <button
                type="button"
                onClick={handleLightUp}
                className="relative cursor-pointer rounded-full border-2 border-pink-200/90 bg-gradient-to-r from-pink-500 via-rose-400 to-pink-500 px-9 py-4 text-lg font-extrabold tracking-wider text-white shadow-[0_0_32px_rgba(255,105,175,0.85)] transition-all duration-300 hover:scale-105 active:scale-95 animate-pulse sm:text-xl"
              >
                LIGHT UP 🕯️
              </button>
              <span className="text-xs font-medium text-pink-200/85 sm:text-sm">
                Tap to light the birthday candle ✨
              </span>
            </div>
          )}

          {/* SCENE 4 & 5: Wish Prompt + Birthday Wishes + NEXT Button (ONLY after lit) */}
          {isLit && (
            <div className="mt-3 flex w-full max-w-2xl flex-col items-center gap-5 animate-fade-in-up">
              <div className="flex flex-col items-center">
                <h2
                  className="font-display text-2xl font-bold text-amber-200 sm:text-3xl"
                  style={{ textShadow: '0 0 24px rgba(255, 200, 100, 0.75)' }}
                >
                  Make a wish, my birthday girl! 🌟
                </h2>
                <p className="font-hand mt-1.5 text-lg text-pink-100 sm:text-2xl">
                  May every little dream in your heart find its way to becoming something beautiful.
                  💗
                </p>
              </div>

              {/* Birthday Wishes Card */}
              <div className="dark-rose-glass relative w-full rounded-3xl px-5 py-6 text-center sm:px-8 sm:py-7">
                <span className="pointer-events-none absolute -top-3 left-5 text-xl animate-pulse">
                  ✨
                </span>
                <span className="pointer-events-none absolute -top-3 right-5 text-xl animate-pulse">
                  ✨
                </span>
                <span className="pointer-events-none absolute -bottom-3 left-6 text-xl animate-pulse">
                  ✨
                </span>
                <span className="pointer-events-none absolute -bottom-3 right-6 text-xl animate-pulse">
                  ✨
                </span>

                <div className="space-y-3 text-sm leading-relaxed text-white/95 sm:text-base">
                  <p className="font-display text-lg font-bold text-pink-200 sm:text-xl">
                    Happy Birthday, Abi! 🎂💖
                  </p>
                  <p>
                    May your days always be filled with endless smiles, beautiful surprises, genuine
                    happiness, and unforgettable memories.
                  </p>
                  <p>
                    May you always find reasons to laugh, dreams to chase, and people who make you
                    feel as special as you truly are.
                  </p>
                  <p>
                    Never stop shining, because the world feels a little brighter with your smile.
                  </p>
                  <p className="font-medium text-pink-200">
                    Today, tomorrow, and every day, you deserve all the beautiful things life has
                    to offer. 🥹🌸
                  </p>
                </div>
              </div>

              {/* SCENE 6: Flower-Inspired NEXT Button */}
              <div className="mt-2 pb-4">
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
            </div>
          )}
        </div>
      )}

      {/* SCENE 1: Full-Viewport Delicate White Tissue Paper & Digital Burn Overlay */}
      {stage !== 'cake' && (
        <div className="fixed inset-0 z-30">
          <canvas
            ref={paperCanvasRef}
            className="block h-full w-full"
          />

          {stage === 'paper' && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playSparkle(520);
                setStage('burning');
              }}
              className="fixed right-6 bottom-8 z-40 cursor-pointer rounded-full border-2 border-amber-300 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 px-6 py-3.5 text-base font-extrabold tracking-wider text-white shadow-[0_0_28px_rgba(255,115,35,0.65)] transition-all duration-300 hover:scale-105 active:scale-95 animate-pulse sm:right-10 sm:bottom-10 sm:px-7 sm:py-4 sm:text-lg"
            >
              BURN IT 🔥
            </button>
          )}
        </div>
      )}
    </div>
  );
};
