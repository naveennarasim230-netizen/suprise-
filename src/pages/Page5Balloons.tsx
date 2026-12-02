import React, { useEffect, useRef, useState } from 'react';
import { AmbientMagicCanvas } from '../components/AmbientMagicCanvas';
import { FlowerButton } from '../components/FlowerButton';
import { soundEngine } from '../utils/soundEngine';

interface Page5BalloonsProps {
  onNext: () => void;
  disabled?: boolean;
}

interface BgBalloon {
  x: number;
  y: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  scale: number;
  colorIdx: number;
}

interface SpecialBalloonDef {
  id: number;
  message: string;
  gradientTop: string;
  gradientBottom: string;
  glow: string;
  bobDelay: string;
}

interface PopBurst {
  id: number;
  slotIndex: number;
  color: string;
}

const SPECIAL_BALLOONS: SpecialBalloonDef[] = [
  {
    id: 0,
    message: 'YOU 🥹',
    gradientTop: '#ff99c8',
    gradientBottom: '#ef478a',
    glow: 'rgba(255, 105, 165, 0.72)',
    bobDelay: '0s'
  },
  {
    id: 1,
    message: 'ARE 💗',
    gradientTop: '#e0b3ff',
    gradientBottom: '#a855f7',
    glow: 'rgba(180, 110, 255, 0.72)',
    bobDelay: '0.6s'
  },
  {
    id: 2,
    message: 'SO 🌸',
    gradientTop: '#a5e1ff',
    gradientBottom: '#38bdf8',
    glow: 'rgba(92, 195, 255, 0.72)',
    bobDelay: '1.2s'
  },
  {
    id: 3,
    message: 'SPECIAL 🎀',
    gradientTop: '#ffb3ba',
    gradientBottom: '#fb4d6d',
    glow: 'rgba(255, 95, 125, 0.72)',
    bobDelay: '0.35s'
  }
];

const BALLOON_PALETTE = [
  '#ff7eb6', // pink
  '#ffffff', // white
  '#ff5470', // red
  '#c084fc', // purple
  '#7dd3fc', // baby blue
  '#d8b4fe', // lavender
  '#ffb3d4', // pastel blush
  '#fda4af'  // rose pastel
];

function createBalloonSprite(color: string): HTMLCanvasElement {
  const w = 48;
  const h = 92;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const cx = w / 2;
  const cy = 22;

  // Hanging string
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 19);
  ctx.quadraticCurveTo(cx - 5, cy + 38, cx + 2, cy + 54);
  ctx.quadraticCurveTo(cx + 6, cy + 62, cx, h - 2);
  ctx.stroke();

  // Balloon body
  const grad = ctx.createRadialGradient(cx - 5, cy - 6, 3, cx, cy, 20);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, color);
  grad.addColorStop(1, color);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 14.5, 18.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Knot
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - 3, cy + 18);
  ctx.lineTo(cx + 3, cy + 18);
  ctx.lineTo(cx, cy + 21.5);
  ctx.closePath();
  ctx.fill();

  // Gloss specular dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.beginPath();
  ctx.ellipse(cx - 5.5, cy - 6.5, 3.2, 5.8, -0.35, 0, Math.PI * 2);
  ctx.fill();

  return c;
}

export const Page5Balloons: React.FC<Page5BalloonsProps> = ({
  onNext,
  disabled = false
}) => {
  const balloonCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeoutIdsRef = useRef<Set<number>>(new Set());
  const [poppedIds, setPoppedIds] = useState<number[]>([]);
  const [bursts, setBursts] = useState<PopBurst[]>([]);
  const [assembling, setAssembling] = useState<boolean>(false);
  const [showFinalBox, setShowFinalBox] = useState<boolean>(false);
  const [clickedNext, setClickedNext] = useState<boolean>(false);

  // Optimized ~1,000 floating background balloons with strings
  useEffect(() => {
    const canvas = balloonCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;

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

    const sprites = BALLOON_PALETTE.map((col) => createBalloonSprite(col));
    const BALLOON_COUNT = Math.min(260, Math.max(110, Math.round((width * height) / 3200)));

    const balloons: BgBalloon[] = Array.from({ length: BALLOON_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * (height + 160),
      speedY: 0.55 + Math.random() * 1.45,
      swayAmp: 6 + Math.random() * 18,
      swayFreq: 0.7 + Math.random() * 1.3,
      phase: Math.random() * Math.PI * 2,
      scale: 0.36 + Math.random() * 0.62,
      colorIdx: Math.floor(Math.random() * sprites.length)
    }));

    let rafId = 0;
    let last = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      for (const b of balloons) {
        b.y -= b.speedY * (dt * 60);
        if (b.y < -100) {
          b.y = height + 70 + Math.random() * 80;
          b.x = Math.random() * width;
        }
        const drawX = b.x + Math.sin(t * b.swayFreq + b.phase) * b.swayAmp;
        const sprite = sprites[b.colorIdx];
        const w = 48 * b.scale;
        const h = 92 * b.scale;
        ctx.globalAlpha = 0.55 + b.scale * 0.36;
        ctx.drawImage(sprite, drawX - w / 2, b.y - h * 0.25, w, h);
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
      timeoutIdsRef.current.clear();
    };
  }, []);

  const scheduleTimeout = (callback: () => void, delay: number) => {
    let timeoutId = 0;
    timeoutId = window.setTimeout(() => {
      timeoutIdsRef.current.delete(timeoutId);
      callback();
    }, delay);
    timeoutIdsRef.current.add(timeoutId);
  };

  const handlePopBalloon = (b: SpecialBalloonDef) => {
    if (poppedIds.includes(b.id)) return;
    soundEngine.playBalloonPop();

    const nextPopped = [...poppedIds, b.id];
    setPoppedIds(nextPopped);

    const burstId = Date.now() + Math.random();
    setBursts((prev) => [...prev, { id: burstId, slotIndex: b.id, color: b.gradientBottom }]);
    scheduleTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== burstId));
    }, 750);

    if (nextPopped.length === 4) {
      scheduleTimeout(() => {
        setAssembling(true);
        soundEngine.playChimeSuccess();
      }, 650);
      scheduleTimeout(() => {
        setShowFinalBox(true);
      }, 1300);
    }
  };

  const hasPoppedAtLeastOne = poppedIds.length >= 1;
  const canProceed = poppedIds.length === 4 && showFinalBox;

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden px-4 py-7 sm:px-6 sm:py-9"
      style={{
        background:
          'radial-gradient(circle at 20% 18%, rgba(255, 255, 255, 0.92) 0%, transparent 45%), radial-gradient(circle at 82% 24%, rgba(212, 238, 255, 0.72) 0%, transparent 48%), linear-gradient(155deg, #ffd1e6 0%, #fff7fb 50%, #ffe3f1 100%)'
      }}
    >
      {/* 1,000 Floating Background Balloons Layer */}
      <canvas
        ref={balloonCanvasRef}
        className="pointer-events-none fixed inset-0 z-10 h-full w-full"
        aria-hidden="true"
      />

      {/* Hearts, Heart-Wing Butterflies & Rocket Spark Trails */}
      <AmbientMagicCanvas mode="romantic" />

      {/* Header */}
      <header className="relative z-20 mt-6 max-w-2xl text-center animate-fade-in-up sm:mt-3">
        <h1
          className="font-display text-2xl font-bold text-[#9e1f59] sm:text-4xl"
          style={{
            textShadow: '0 2px 16px rgba(255, 255, 255, 0.95), 0 0 28px rgba(255, 140, 194, 0.42)'
          }}
        >
          Four Balloons, Four Little Surprises 🎈💗
        </h1>
        {!showFinalBox && (
          <p className="font-hand mt-2 text-lg text-[#7c2b52] sm:text-2xl">
            Touch each special balloon in the center to pop it, Abi! ({poppedIds.length}/4 popped) ✨
          </p>
        )}
      </header>

      {/* Center Stage: Either 2x2 Special Balloons OR Final Assembled Message Box */}
      <main className="relative z-20 my-5 flex w-full max-w-2xl flex-col items-center justify-center">
        {!showFinalBox ? (
          <div
            className={`grid grid-cols-2 gap-x-10 gap-y-6 transition-all duration-700 sm:gap-x-20 sm:gap-y-8 ${
              assembling ? 'scale-75 opacity-0' : 'scale-100 opacity-100'
            }`}
          >
            {SPECIAL_BALLOONS.map((b) => {
              const isPopped = poppedIds.includes(b.id);
              const activeBurst = bursts.find((item) => item.slotIndex === b.id);

              return (
                <div
                  key={b.id}
                  className="relative flex h-40 w-32 items-center justify-center sm:h-48 sm:w-40"
                >
                  {/* Pop Particle Burst */}
                  {activeBurst && (
                    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                      {['💗', '✨', '🌸', '💖', '🎀', '✨'].map((emoji, idx) => {
                        const angle = (Math.PI * 2 * idx) / 6;
                        return (
                          <span
                            key={idx}
                            className="absolute text-lg sm:text-xl transition-all duration-500"
                            style={{
                              transform: `translate(${Math.cos(angle) * 52}px, ${
                                Math.sin(angle) * 52
                              }px) scale(1.2)`,
                              opacity: 0
                            }}
                          >
                            {emoji}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {!isPopped ? (
                    <button
                      type="button"
                      onClick={() => handlePopBalloon(b)}
                      aria-label={`Pop special balloon ${b.id + 1}`}
                      className="group relative flex cursor-pointer flex-col items-center border-none bg-transparent outline-none animate-float-gentle transition-transform duration-300 hover:scale-110 active:scale-90"
                      style={{ animationDelay: b.bobDelay }}
                    >
                      {/* Special Balloon SVG with Visible Hanging String */}
                      <svg
                        viewBox="0 0 120 190"
                        className="h-36 w-24 sm:h-44 sm:w-32"
                        style={{ filter: `drop-shadow(0 8px 22px ${b.glow})` }}
                      >
                        <defs>
                          <radialGradient id={`spBalloon-${b.id}`} cx="35%" cy="30%" r="70%">
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="28%" stopColor={b.gradientTop} />
                            <stop offset="100%" stopColor={b.gradientBottom} />
                          </radialGradient>
                        </defs>
                        {/* Curving String */}
                        <path
                          d="M60 118 Q48 144 62 162 T58 188"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        {/* Knot */}
                        <polygon points="54,116 66,116 60,123" fill={b.gradientBottom} />
                        {/* Main Balloon */}
                        <ellipse
                          cx="60"
                          cy="62"
                          rx="42"
                          ry="52"
                          fill={`url(#spBalloon-${b.id})`}
                          stroke="rgba(255,255,255,0.72)"
                          strokeWidth="1.5"
                        />
                        {/* Gloss Shine */}
                        <ellipse
                          cx="42"
                          cy="40"
                          rx="9"
                          ry="17"
                          transform="rotate(-22 42 40)"
                          fill="rgba(255,255,255,0.65)"
                        />
                        {/* Subtle Heart Emblem */}
                        <text
                          x="60"
                          y="68"
                          textAnchor="middle"
                          fontSize="22"
                          fill="rgba(255,255,255,0.9)"
                        >
                          ♡
                        </text>
                      </svg>
                    </button>
                  ) : (
                    <div className="pink-glass flex flex-col items-center justify-center rounded-2xl px-4 py-3 text-center animate-countdown-pop">
                      <span
                        className="font-display text-xl font-extrabold tracking-wider text-[#a21c58] sm:text-2xl"
                        style={{ textShadow: '0 0 16px rgba(255, 138, 193, 0.7)' }}
                      >
                        {b.message}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Final Assembled Romantic Glass Message Box */
          <div className="pink-glass animate-heartbeat relative w-full max-w-xl rounded-[2rem] border-2 border-pink-200 px-6 py-7 text-center sm:px-9 sm:py-9">
            <span className="pointer-events-none absolute -top-4 left-6 text-2xl animate-pulse">
              ✨
            </span>
            <span className="pointer-events-none absolute -top-4 right-6 text-2xl animate-pulse">
              🌸
            </span>
            <span className="pointer-events-none absolute -bottom-4 left-8 text-2xl animate-pulse">
              💗
            </span>
            <span className="pointer-events-none absolute -bottom-4 right-8 text-2xl animate-pulse">
              ✨
            </span>

            <h2
              className="font-display animate-fade-in-up text-2xl font-extrabold tracking-wide text-[#a61c59] sm:text-4xl"
              style={{ textShadow: '0 2px 16px rgba(255, 255, 255, 0.95)' }}
            >
              YOU ARE SO SPECIAL, ABI! 🥹💗
            </h2>

            <p
              className="font-hand mt-5 animate-fade-in-up text-xl leading-relaxed text-[#702045] sm:text-2xl"
              style={{ animationDelay: '0.25s' }}
            >
              You make ordinary moments feel extraordinary, and your presence makes every little
              thing a little more beautiful.
            </p>

            <p
              className="font-hand mt-4 animate-fade-in-up text-xl leading-relaxed text-[#702045] sm:text-2xl"
              style={{ animationDelay: '0.5s' }}
            >
              Today is your day, and I hope it brings you a thousand reasons to smile! 🎂🌸
            </p>
          </div>
        )}

        {/* NEXT Button — Visible immediately after 1st balloon pop, DISABLED until all 4 popped & message appeared */}
        <div className="mt-7 flex min-h-[156px] flex-col items-center justify-center gap-2">
          {hasPoppedAtLeastOne && (
            <div className="flex flex-col items-center gap-2.5 animate-fade-in-up">
              {canProceed ? (
                <p className="font-hand text-xl font-bold text-[#9c1d57] sm:text-2xl">
                  Ready for another little surprise, Abi? 🥹💕
                </p>
              ) : (
                <p className="text-xs font-semibold text-[#9e3c69] sm:text-sm">
                  Pop all 4 special balloons to unlock NEXT ({poppedIds.length}/4) 🎈
                </p>
              )}
              <FlowerButton
                label="NEXT"
                onClick={() => {
                  if (!canProceed || clickedNext || disabled) return;
                  setClickedNext(true);
                  onNext();
                }}
                disabled={!canProceed || clickedNext || disabled}
                variant="pink"
                size="md"
              />
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-20 text-center text-xs font-medium text-[#9f466e]/85">
        Page 5 of 9 • Four Little Pieces of Happiness 🎀
      </footer>
    </div>
  );
};
