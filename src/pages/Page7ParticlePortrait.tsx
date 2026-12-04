import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { FlowerButton } from '../components/FlowerButton';

interface Page7ParticlePortraitProps {
  onNext: () => void;
  disabled?: boolean;
  customPortraitUrl: string | null;
  onSelectCustomPortrait: (url: string) => void;
}

interface PortraitParticle {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  size: number;
  alpha: number;
  delay: number; // 0..0.55 so contours arrive in 0-1s, details in 1-2s, shading in 2-3s
}

interface AmbientWhiteParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

const BASE = import.meta.env.BASE_URL || '/';
const PORTRAIT_ASSET_CANDIDATES = [
  `${BASE}assets/abi-portrait.png`,
  `${BASE}assets/abi-portrait.jpg`,
  `${BASE}assets/abi-portrait.jpeg`,
  `${BASE}assets/abi-portrait.webp`,
  `${BASE}abi-portrait.jpg`,
  `${BASE}abi-portrait.png`,
  `${BASE}abi-portrait.webp`
];

interface ProcessedPortrait {
  portraitCanvas: HTMLCanvasElement;
  particles: PortraitParticle[];
  displayW: number;
  displayH: number;
}

function preprocessPortraitImage(
  img: HTMLImageElement,
  viewportW: number,
  viewportH: number
): ProcessedPortrait {
  const maxBoxW = Math.min(img.naturalWidth, viewportW * 0.96, 1400);
  const maxBoxH = Math.min(img.naturalHeight, viewportH * 0.58, 900);
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);

  let displayW = maxBoxW;
  let displayH = displayW / aspect;
  if (displayH > maxBoxH) {
    displayH = maxBoxH;
    displayW = displayH * aspect;
  }
  displayW = Math.max(1, Math.round(displayW));
  displayH = Math.max(1, Math.round(displayH));

  // Work canvas for exact image pixel processing
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = displayW;
  srcCanvas.height = displayH;
  const sctx = srcCanvas.getContext('2d')!;
  sctx.drawImage(img, 0, 0, displayW, displayH);
  const srcData = sctx.getImageData(0, 0, displayW, displayH).data;

  const lum = new Float32Array(displayW * displayH);
  for (let i = 0; i < displayW * displayH; i++) {
    const idx = i * 4;
    const r = srcData[idx];
    const g = srcData[idx + 1];
    const b = srcData[idx + 2];
    const a = srcData[idx + 3] / 255;
    lum[i] = ((0.299 * r + 0.587 * g + 0.114 * b) / 255) * a;
  }

  // Output B&W 3D charcoal/pencil portrait canvas
  const outCanvas = document.createElement('canvas');
  outCanvas.width = displayW;
  outCanvas.height = displayH;
  const octx = outCanvas.getContext('2d')!;
  const outImg = octx.createImageData(displayW, displayH);
  const outData = outImg.data;

  const edgeStrength = new Float32Array(displayW * displayH);
  const tonalStrength = new Float32Array(displayW * displayH);

  const cx = displayW / 2;
  const cy = displayH / 2;

  for (let y = 0; y < displayH; y++) {
    for (let x = 0; x < displayW; x++) {
      const i = y * displayW + x;
      const nx = (x - cx) / (displayW * 0.52);
      const ny = (y - cy) / (displayH * 0.52);
      const radialDist = Math.hypot(nx, ny);
      const vignette = Math.max(0, Math.min(1, 1 - Math.pow(Math.max(0, radialDist - 0.62) / 0.45, 1.8)));

      // Sobel edge detection for fine pencil strokes preserving exact facial identity
      let gx = 0;
      let gy = 0;
      if (x > 0 && x < displayW - 1 && y > 0 && y < displayH - 1) {
        const tl = lum[(y - 1) * displayW + (x - 1)];
        const tc = lum[(y - 1) * displayW + x];
        const tr = lum[(y - 1) * displayW + (x + 1)];
        const ml = lum[y * displayW + (x - 1)];
        const mr = lum[y * displayW + (x + 1)];
        const bl = lum[(y + 1) * displayW + (x - 1)];
        const bc = lum[(y + 1) * displayW + x];
        const br = lum[(y + 1) * displayW + (x + 1)];

        gx = -tl - 2 * ml - bl + tr + 2 * mr + br;
        gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      }

      const grad = Math.min(1, Math.hypot(gx, gy) * 1.65);
      // Contrast-enhanced grayscale luminance with subtle diagonal pencil hatch grain
      const hatch = 0.94 + 0.06 * Math.sin((x + y) * 1.45);
      const baseTone = Math.pow(lum[i], 1.12) * hatch;
      // Combine realistic shading + luminous pencil strokes
      const finalVal = Math.min(1, (baseTone * 0.82 + grad * 0.52) * vignette);

      edgeStrength[i] = grad * vignette;
      tonalStrength[i] = finalVal;

      const gray = Math.round(finalVal * 255);
      const pIdx = i * 4;
      outData[pIdx] = gray;
      outData[pIdx + 1] = gray;
      outData[pIdx + 2] = Math.min(255, Math.round(gray * 1.03)); // crisp cool silver-white tint
      outData[pIdx + 3] = Math.round(Math.min(255, finalVal * 290));
    }
  }
  octx.putImageData(outImg, 0, 0);

  // Sample thousands of particles directly from Abi's processed portrait pixels
  const particles: PortraitParticle[] = [];
  const originX = (viewportW - displayW) / 2;
  const originY = Math.max(12, (viewportH * 0.62 - displayH) / 2);
  const stride = viewportW < 640 ? 4 : 3;
  const maxParticles = viewportW < 640 ? 3200 : 4800;

  for (let y = 0; y < displayH; y += stride) {
    for (let x = 0; x < displayW; x += stride) {
      if (particles.length >= maxParticles) break;
      const i = y * displayW + x;
      const edge = edgeStrength[i];
      const tone = tonalStrength[i];
      const prob = edge * 0.95 + tone * 0.58;

      if (prob > 0.14 && Math.random() < Math.min(0.96, prob * 1.25)) {
        // Particles start scattered across the entire dark screen
        const sx = Math.random() * viewportW;
        const sy = Math.random() * viewportH;

        // Edge/contour particles arrive first (0-1s), mid-features (1-2s), fine shading (2-3s)
        const delay = edge > 0.25 ? Math.random() * 0.14 : 0.14 + Math.random() * 0.34;

        particles.push({
          sx,
          sy,
          tx: originX + x + (Math.random() - 0.5) * 1.5,
          ty: originY + y + (Math.random() - 0.5) * 1.5,
          size: edge > 0.28 ? 1.4 + Math.random() * 1.3 : 1.0 + Math.random() * 1.1,
          alpha: Math.min(1, 0.38 + tone * 0.72),
          delay
        });
      }
    }
    if (particles.length >= maxParticles) break;
  }

  return {
    portraitCanvas: outCanvas,
    particles,
    displayW,
    displayH
  };
}

export const Page7ParticlePortrait: React.FC<Page7ParticlePortraitProps> = ({
  onNext,
  disabled = false,
  customPortraitUrl,
  onSelectCustomPortrait
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [needsUpload, setNeedsUpload] = useState<boolean>(false);
  const [revealDone, setRevealDone] = useState<boolean>(false);
  const [showMsg1, setShowMsg1] = useState<boolean>(false);
  const [showMsg2, setShowMsg2] = useState<boolean>(false);
  const [showNext, setShowNext] = useState<boolean>(false);
  const [clickedNext, setClickedNext] = useState<boolean>(false);
  const [viewportRevision, setViewportRevision] = useState<number>(0);

  useEffect(() => {
    let resizeTimer = 0;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        setViewportRevision((revision) => revision + 1);
      }, 120);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Load actual project asset (or custom preview photo if chosen)
  useEffect(() => {
    let cancelled = false;

    const tryLoadUrl = (url: string): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (img.naturalWidth > 0) resolve(img);
          else reject(new Error('Empty image'));
        };
        img.onerror = () => reject(new Error('Failed to load'));
        img.src = url;
      });

    const loadFirstAvailable = async () => {
      if (customPortraitUrl) {
        try {
          const img = await tryLoadUrl(customPortraitUrl);
          if (!cancelled) {
            setNeedsUpload(false);
            setLoadedImg(img);
          }
          return;
        } catch {
          // Fall through to asset probe
        }
      }

      for (const candidate of PORTRAIT_ASSET_CANDIDATES) {
        try {
          const img = await tryLoadUrl(candidate);
          if (!cancelled) {
            setNeedsUpload(false);
            setLoadedImg(img);
          }
          return;
        } catch {
          // Try next candidate
        }
      }

      if (!cancelled) {
        setNeedsUpload(true);
      }
    };

    void loadFirstAvailable();
    return () => {
      cancelled = true;
    };
  }, [customPortraitUrl]);

  // Pre-process portrait and execute EXACT 3-second particle assembly animation
  useEffect(() => {
    if (!loadedImg) return;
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

    // Pre-process immediately before starting reveal timer so zero delay occurs during animation
    const processed = preprocessPortraitImage(loadedImg, width, height);
    const originX = (width - processed.displayW) / 2;
    const originY = Math.max(12, (height * 0.62 - processed.displayH) / 2);
    const centerX = originX + processed.displayW / 2;
    const centerY = originY + processed.displayH / 2;

    // Gentle floating white ambient particles around final portrait
    const ambient: AmbientWhiteParticle[] = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.25 - Math.random() * 0.4,
      size: 1 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2
    }));

    const REVEAL_MS = 3000; // STRICT 3-second maximum reveal duration
    const startTime = performance.now();
    let lastTime = startTime;
    let doneNotified = false;
    let rafId = 0;

    const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsedMs = now - startTime;
      const progress = Math.min(1, elapsedMs / REVEAL_MS);
      const t = now / 1000;

      // Completely pure black background
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // Subtle cinematic spotlight behind the portrait
      const spotOpacity = Math.min(1, progress * 1.4);
      const spotlight = ctx.createRadialGradient(
        centerX,
        centerY,
        15,
        centerX,
        centerY,
        Math.max(processed.displayW, processed.displayH) * 0.88
      );
      spotlight.addColorStop(0, `rgba(255, 255, 255, ${0.14 * spotOpacity})`);
      spotlight.addColorStop(0.55, `rgba(255, 255, 255, ${0.04 * spotOpacity})`);
      spotlight.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = spotlight;
      ctx.fillRect(0, 0, width, height);

      // 2.0s - 3.0s: Fade in crisp high-detail 3D pencil/charcoal portrait seamlessly
      if (progress > 0.56) {
        const imgAlpha = Math.min(1, (progress - 0.56) / 0.44);
        ctx.save();
        ctx.globalAlpha = imgAlpha;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.42)';
        ctx.shadowBlur = 28;
        ctx.drawImage(
          processed.portraitCanvas,
          originX,
          originY,
          processed.displayW,
          processed.displayH
        );
        ctx.restore();
      }

      // Draw assembling white particles (fade slightly as solid portrait locks in at 3.0s)
      const particleFadeAfterLock =
        progress > 0.82 ? Math.max(0.18, 1 - ((progress - 0.82) / 0.18) * 0.82) : 1;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const p of processed.particles) {
        const localP = Math.max(
          0,
          Math.min(1, (progress - p.delay) / Math.max(0.2, 0.92 - p.delay))
        );
        const eased = easeOutCubic(localP);
        const x = p.sx + (p.tx - p.sx) * eased;
        const y = p.sy + (p.ty - p.sy) * eased;

        ctx.globalAlpha = p.alpha * particleFadeAfterLock * (0.25 + 0.75 * localP);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, p.size, p.size);
      }

      // Tiny glowing white particles gently floating around portrait
      for (const a of ambient) {
        a.x += a.vx * (dt * 60);
        a.y += a.vy * (dt * 60);
        if (a.y < -10) {
          a.y = height + 10;
          a.x = Math.random() * width;
        }
        if (a.x < 0) a.x = width;
        if (a.x > width) a.x = 0;

        const twinkle = 0.35 + 0.65 * Math.sin(t * 2.4 + a.phase);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = twinkle * 0.24;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.size * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = twinkle * 0.68;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (progress >= 1 && !doneNotified) {
        doneNotified = true;
        setRevealDone(true);
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, [loadedImg, viewportRevision]);

  // Sequential fade-in of emotional messages & white flower NEXT button after 3s reveal completes
  useEffect(() => {
    if (!revealDone) return;
    const t1 = window.setTimeout(() => setShowMsg1(true), 220);
    const t2 = window.setTimeout(() => setShowMsg2(true), 1100);
    const t3 = window.setTimeout(() => setShowNext(true), 1950);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [revealDone]);

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    onSelectCustomPortrait(objectUrl);
  };

  return (
    <div className="relative flex min-h-dvh w-full flex-col items-center justify-end overflow-x-hidden bg-black px-4 pb-8 pt-6 text-center text-white">
      {/* Black Canvas Portrait Stage */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      />

      {/* Fallback prompt shown ONLY if project asset photo isn't placed yet */}
      {needsUpload && (
        <div className="relative z-30 my-auto flex max-w-md flex-col items-center rounded-3xl border border-white/20 bg-white/8 px-6 py-8 text-center backdrop-blur-md">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/12 text-white">
            <ImagePlus className="h-7 w-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-white">
            Abi&apos;s Photograph Not Attached Yet 🤍
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-white/80 sm:text-sm">
            Place Abi&apos;s photo at{' '}
            <code className="rounded bg-white/15 px-1.5 py-0.5 text-white">
              public/assets/abi-portrait.png
            </code>{' '}
            (or <code className="rounded bg-white/15 px-1.5 py-0.5">.png</code>), or select her
            photograph below to launch the 3-second particle portrait reveal now:
          </p>
          <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-bold text-black shadow-[0_0_24px_rgba(255,255,255,0.4)] transition hover:scale-105 active:scale-95">
            <ImagePlus className="h-4 w-4" />
            <span>Select Abi&apos;s Photo</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleLocalFileChange}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              if (clickedNext || disabled) return;
              setClickedNext(true);
              onNext();
            }}
            disabled={clickedNext || disabled}
            className="mt-4 cursor-pointer text-xs font-medium text-white/65 underline underline-offset-4 transition hover:text-white"
          >
            Continue to next surprise →
          </button>
        </div>
      )}

      {/* Emotional Messages & White Flower NEXT Button below portrait */}
      {!needsUpload && (
        <div className="relative z-20 mt-auto flex max-w-2xl flex-col items-center gap-3 pt-[61dvh]">
          {showMsg1 && (
            <p
              className="font-display animate-fade-in-up text-base font-medium leading-relaxed text-white/95 sm:text-xl"
              style={{ textShadow: '0 0 18px rgba(255, 255, 255, 0.48)' }}
            >
              Some pictures capture a face, but some faces become a beautiful part of our memories.
              🥹
            </p>
          )}

          {showMsg2 && (
            <p
              className="font-script animate-fade-in-up text-2xl font-semibold text-white sm:text-3xl"
              style={{ textShadow: '0 0 22px rgba(255, 255, 255, 0.6)' }}
            >
              You&apos;re one of my favourite sights in this little world. 🤍
            </p>
          )}

          {showNext && (
            <div className="mt-3 animate-fade-in-up">
              <FlowerButton
                label="NEXT"
                onClick={() => {
                  if (clickedNext || disabled) return;
                  setClickedNext(true);
                  onNext();
                }}
                disabled={clickedNext || disabled}
                variant="white"
                size="md"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
