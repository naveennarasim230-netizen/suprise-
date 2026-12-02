import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

interface Page3HeartArrowRevealProps {
  onComplete: () => void;
}

type ScenePhase = 'white-heart' | 'exploding-heart' | 'bow-arrow' | 'birthday-reveal';

interface NanoParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  z: number;
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface RedRevealParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export const Page3HeartArrowReveal: React.FC<Page3HeartArrowRevealProps> = ({ onComplete }) => {
  const [scene, setScene] = useState<ScenePhase>('white-heart');
  const [missHint, setMissHint] = useState<boolean>(false);
  const [flashOpacity, setFlashOpacity] = useState<number>(0);
  const [sweepParticlesActive, setSweepParticlesActive] = useState<boolean>(false);

  const explosionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bowCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sweepCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // SCENE 1 -> Nano-particle disintegration of the giant white heart
  const handleHeartClick = () => {
    if (scene !== 'white-heart') return;
    soundEngine.playSparkle(660);
    setScene('exploding-heart');
  };

  useEffect(() => {
    if (scene !== 'exploding-heart') return;
    const canvas = explosionCanvasRef.current;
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

    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const octx = off.getContext('2d')!;
    const cx = width / 2;
    const cy = height / 2;
    const heartRadius = Math.min(width * 0.42, height * 0.38, 250);

    octx.save();
    octx.translate(cx, cy);
    octx.fillStyle = '#ffffff';
    octx.beginPath();
    const s = heartRadius;
    octx.moveTo(0, s * 0.42);
    octx.bezierCurveTo(-s * 1.18, -s * 0.35, -s * 1.24, -s * 1.35, 0, -s * 0.68);
    octx.bezierCurveTo(s * 1.24, -s * 1.35, s * 1.18, -s * 0.35, 0, s * 0.42);
    octx.closePath();
    octx.fill();
    octx.restore();

    const imgData = octx.getImageData(0, 0, width, height).data;
    const particles: NanoParticle[] = [];
    const step = width < 640 ? 8 : 10; // fewer particles for performance

    for (let py = 0; py < height; py += step) {
      for (let px = 0; px < width; px += step) {
        const idx = (py * width + px) * 4;
        if (imgData[idx + 3] > 128) {
          const dx = px - cx;
          const dy = py - cy;
          const dist = Math.hypot(dx, dy) || 1;
          const dirX = dx / dist;
          const dirY = dy / dist;
          const speed = 1.6 + Math.random() * 6.8 + (dist / heartRadius) * 2.8;
          const swirl = (Math.random() - 0.5) * 2.2;
          particles.push({
            x: px,
            y: py,
            vx: dirX * speed - dirY * swirl,
            vy: dirY * speed + dirX * swirl - Math.random() * 1.2,
            size: 1.1 + Math.random() * 2.4,
            alpha: 0.85 + Math.random() * 0.15,
            decay: 0.0085 + Math.random() * 0.011,
            z: 0.6 + Math.random() * 0.8
          });
        }
      }
    }

    // Pre-rendered white nano-particle glow sprite (avoids costly CPU shadowBlur on 1600 particles)
    const sparkSprite = document.createElement('canvas');
    sparkSprite.width = 24;
    sparkSprite.height = 24;
    const sctx = sparkSprite.getContext('2d')!;
    const sg = sctx.createRadialGradient(12, 12, 0, 12, 12, 12);
    sg.addColorStop(0, 'rgba(255,255,255,1)');
    sg.addColorStop(0.38, 'rgba(255,255,255,0.65)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 24, 24);

    // Hard cap to stay silky smooth 60fps on mobile & desktop
    if (particles.length > 1500) particles.splice(1500);

    // Time-scaled 2.7s disintegration + 3.0s hard safety cap so it always finishes in <= 3s
    let rafId = 0;
    let finished = false;
    const startExp = performance.now();
    let lastExp = startExp;

    const finishExplosion = () => {
      if (finished) return;
      finished = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(hardTimeout);
      setScene('bow-arrow');
    };

    const hardTimeout = window.setTimeout(finishExplosion, 3000);

    const animateExplosion = (now: number) => {
      if (finished) return;
      const dt = Math.min((now - lastExp) / 1000, 0.05);
      lastExp = now;
      const elapsed = (now - startExp) / 1000;
      const stepScale = dt * 60;

      // Trail smear for realistic nano-particle light streaks
      ctx.fillStyle = 'rgba(13, 6, 12, 0.25)';
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      let alive = 0;

      for (const p of particles) {
        if (p.alpha <= 0.015) continue;
        alive++;
        p.x += p.vx * p.z * stepScale;
        p.y += p.vy * p.z * stepScale;
        p.vx *= Math.pow(0.988, stepScale);
        p.vy *= Math.pow(0.988, stepScale);
        p.vy -= 0.015 * stepScale; // subtle buoyant star drift
        // Accelerate fade slightly near 2.4s so particles dissolve smoothly within 3s
        const decayBoost = elapsed > 1.8 ? 1.8 : 1.0;
        p.alpha -= p.decay * stepScale * decayBoost;

        if (p.alpha > 0.015) {
          ctx.globalAlpha = Math.max(0, p.alpha);
          const dim = p.size * p.z * 3.8;
          ctx.drawImage(sparkSprite, p.x - dim / 2, p.y - dim / 2, dim, dim);
        }
      }
      ctx.restore();

      if (alive > 0 && elapsed < 2.9) {
        rafId = window.requestAnimationFrame(animateExplosion);
      } else {
        finishExplosion();
      }
    };

    ctx.fillStyle = '#0d060c';
    ctx.fillRect(0, 0, width, height);
    rafId = window.requestAnimationFrame(animateExplosion);
    return () => {
      finished = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(hardTimeout);
    };
  }, [scene]);

  // SCENE 2 -> Interactive Bow and Arrow Challenge
  useEffect(() => {
    if (scene !== 'bow-arrow') return;
    const canvas = bowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    const getAnchor = () => ({
      x: Math.max(104, width * 0.19),
      y: Math.min(height - 135, height * 0.76)
    });

    const getTarget = () => ({
      x: Math.min(width - 82, width * 0.83),
      y: Math.max(96, height * 0.19),
      radius: width < 640 ? 44 : 58
    });

    let isPulling = false;
    let pullX = getAnchor().x;
    let pullY = getAnchor().y;
    let arrowState: 'ready' | 'flying' | 'hit' = 'ready';
    let arrowPos = { x: getAnchor().x, y: getAnchor().y };
    let arrowVel = { x: 0, y: 0 };
    let arrowAngle = -Math.PI / 4;
    let hitTime = 0;

    const trails: TrailSpark[] = [];
    const hitParticles: TrailSpark[] = [];

    const clampPull = (clientX: number, clientY: number) => {
      const anchor = getAnchor();
      const dx = clientX - anchor.x;
      const dy = clientY - anchor.y;
      const maxPull = Math.min(130, width * 0.24);
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > maxPull) {
        return {
          x: anchor.x + (dx / dist) * maxPull,
          y: anchor.y + (dy / dist) * maxPull
        };
      }
      return { x: clientX, y: clientY };
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (arrowState !== 'ready') return;
      const anchor = getAnchor();
      const dist = Math.hypot(e.clientX - anchor.x, e.clientY - anchor.y);
      if (dist < 130) {
        isPulling = true;
        canvas.setPointerCapture(e.pointerId);
        const clamped = clampPull(e.clientX, e.clientY);
        pullX = clamped.x;
        pullY = clamped.y;
        setMissHint(false);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isPulling || arrowState !== 'ready') return;
      const clamped = clampPull(e.clientX, e.clientY);
      pullX = clamped.x;
      pullY = clamped.y;
    };

    const handlePointerUp = () => {
      if (!isPulling || arrowState !== 'ready') return;
      isPulling = false;
      const anchor = getAnchor();
      const dx = anchor.x - pullX;
      const dy = anchor.y - pullY;
      const pullDist = Math.hypot(dx, dy);

      if (pullDist > 22) {
        const power = Math.min(28, 12 + pullDist * 0.16);
        arrowVel = {
          x: (dx / pullDist) * power,
          y: (dy / pullDist) * power
        };
        arrowPos = { x: anchor.x, y: anchor.y };
        arrowAngle = Math.atan2(arrowVel.y, arrowVel.x);
        arrowState = 'flying';
        soundEngine.playBowRelease();
      } else {
        pullX = anchor.x;
        pullY = anchor.y;
      }
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);

    const drawGlowingRedHeart = (x: number, y: number, r: number, t: number) => {
      const pulse = 1 + 0.05 * Math.sin(t * 3.5);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(pulse, pulse);

      // Outer crimson aura
      const aura = ctx.createRadialGradient(0, -r * 0.2, r * 0.2, 0, -r * 0.1, r * 2.1);
      aura.addColorStop(0, 'rgba(255, 34, 72, 0.55)');
      aura.addColorStop(0.6, 'rgba(255, 20, 60, 0.16)');
      aura.addColorStop(1, 'rgba(255, 20, 60, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Crisp bright red heart
      ctx.shadowColor = '#ff2a55';
      ctx.shadowBlur = 24;
      const heartGrad = ctx.createLinearGradient(0, -r, 0, r * 0.6);
      heartGrad.addColorStop(0, '#ff4d6d');
      heartGrad.addColorStop(0.55, '#e6002e');
      heartGrad.addColorStop(1, '#9e001f');
      ctx.fillStyle = heartGrad;

      ctx.beginPath();
      ctx.moveTo(0, r * 0.45);
      ctx.bezierCurveTo(-r * 1.15, -r * 0.35, -r * 1.25, -r * 1.32, 0, -r * 0.65);
      ctx.bezierCurveTo(r * 1.25, -r * 1.32, r * 1.15, -r * 0.35, 0, r * 0.45);
      ctx.closePath();
      ctx.fill();

      // Gloss highlight
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.38, -r * 0.55, r * 0.18, r * 0.1, -0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawArrow = (x: number, y: number, angle: number, len = 82) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      // Arrow shaft
      ctx.strokeStyle = '#f8e5c8';
      ctx.lineWidth = 3.2;
      ctx.shadowColor = 'rgba(255, 224, 178, 0.7)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(-len * 0.55, 0);
      ctx.lineTo(len * 0.45, 0);
      ctx.stroke();

      // Heart-inspired golden/crimson arrowhead
      ctx.fillStyle = '#ff4d6d';
      ctx.shadowColor = '#ff4d6d';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(len * 0.58, 0);
      ctx.lineTo(len * 0.36, -8.5);
      ctx.lineTo(len * 0.41, 0);
      ctx.lineTo(len * 0.36, 8.5);
      ctx.closePath();
      ctx.fill();

      // Feathers
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(-len * 0.55, 0);
      ctx.lineTo(-len * 0.72, -8);
      ctx.lineTo(-len * 0.48, -1);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-len * 0.55, 0);
      ctx.lineTo(-len * 0.72, 8);
      ctx.lineTo(-len * 0.48, 1);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    let flashTimer = 0;
    let rafId = 0;
    let last = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      const anchor = getAnchor();
      const target = getTarget();

      // Draw Target Red Heart (unless already exploded)
      if (arrowState !== 'hit') {
        drawGlowingRedHeart(target.x, target.y, target.radius, t);
      }

      // Calculate bow aim angle & pull tension
      let aimAngle = -Math.PI / 4;
      let tension = 0;
      let nockX = anchor.x;
      let nockY = anchor.y;

      if (isPulling) {
        const dx = anchor.x - pullX;
        const dy = anchor.y - pullY;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
          aimAngle = Math.atan2(dy, dx);
        }
        tension = Math.min(1, dist / 120);
        nockX = pullX;
        nockY = pullY;

        // Subtle aiming guide arc so Abi can genuinely aim clearly on mobile/desktop
        if (dist > 22) {
          const power = Math.min(28, 12 + dist * 0.16);
          const simVx = (dx / dist) * power;
          const simVy = (dy / dist) * power;
          ctx.save();
          for (let step = 1; step <= 11; step++) {
            const st = step * 2.2;
            const px = anchor.x + simVx * st;
            const py = anchor.y + simVy * st + 0.5 * 0.22 * st * st;
            ctx.fillStyle = `rgba(255, 224, 236, ${0.52 - step * 0.04})`;
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // Draw Romantic Bow at bottom-left
      const bowRadius = 56;
      const limbFlex = tension * 10;
      const topTip = {
        x: anchor.x + Math.cos(aimAngle - Math.PI / 2) * (bowRadius - limbFlex) - Math.cos(aimAngle) * (8 + limbFlex),
        y: anchor.y + Math.sin(aimAngle - Math.PI / 2) * (bowRadius - limbFlex) - Math.sin(aimAngle) * (8 + limbFlex)
      };
      const botTip = {
        x: anchor.x + Math.cos(aimAngle + Math.PI / 2) * (bowRadius - limbFlex) - Math.cos(aimAngle) * (8 + limbFlex),
        y: anchor.y + Math.sin(aimAngle + Math.PI / 2) * (bowRadius - limbFlex) - Math.sin(aimAngle) * (8 + limbFlex)
      };

      // Bowstring
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 240, 246, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(topTip.x, topTip.y);
      ctx.lineTo(arrowState === 'ready' ? nockX : anchor.x, arrowState === 'ready' ? nockY : anchor.y);
      ctx.lineTo(botTip.x, botTip.y);
      ctx.stroke();

      // Bow Limbs (rose-gold & ivory wood curve)
      ctx.strokeStyle = '#f3c68f';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(255, 200, 140, 0.55)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(topTip.x, topTip.y);
      ctx.quadraticCurveTo(
        anchor.x + Math.cos(aimAngle) * 38,
        anchor.y + Math.sin(aimAngle) * 38,
        botTip.x,
        botTip.y
      );
      ctx.stroke();

      // Center grip highlight
      ctx.strokeStyle = '#ff6b9d';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(
        anchor.x + Math.cos(aimAngle) * 18 - Math.cos(aimAngle + Math.PI / 2) * 8,
        anchor.y + Math.sin(aimAngle) * 18 - Math.sin(aimAngle + Math.PI / 2) * 8
      );
      ctx.lineTo(
        anchor.x + Math.cos(aimAngle) * 18 + Math.cos(aimAngle + Math.PI / 2) * 8,
        anchor.y + Math.sin(aimAngle) * 18 + Math.sin(aimAngle + Math.PI / 2) * 8
      );
      ctx.stroke();
      ctx.restore();

      // Ready arrow nocked on bow
      if (arrowState === 'ready') {
        const ax = (isPulling ? nockX : anchor.x) + Math.cos(aimAngle) * 28;
        const ay = (isPulling ? nockY : anchor.y) + Math.sin(aimAngle) * 28;
        drawArrow(ax, ay, aimAngle);

        if (!isPulling) {
          // Gentle invitation pulse ring on arrow grip
          ctx.save();
          ctx.strokeStyle = `rgba(255, 180, 210, ${0.35 + 0.35 * Math.sin(t * 4)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(anchor.x, anchor.y, 26 + 6 * Math.sin(t * 4), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Flying arrow physics
      if (arrowState === 'flying') {
        const stepsPerFrame = 2;
        const stepScale = (dt * 60) / stepsPerFrame;

        for (let s = 0; s < stepsPerFrame; s++) {
          arrowPos.x += arrowVel.x * stepScale;
          arrowPos.y += arrowVel.y * stepScale;
          arrowVel.y += 0.22 * stepScale;
          arrowAngle = Math.atan2(arrowVel.y, arrowVel.x);

          // Glowing arrow trail
          for (let k = 0; k < 2; k++) {
            trails.push({
              x: arrowPos.x - Math.cos(arrowAngle) * 20 + (Math.random() - 0.5) * 4,
              y: arrowPos.y - Math.sin(arrowAngle) * 20 + (Math.random() - 0.5) * 4,
              vx: (Math.random() - 0.5) * 0.8,
              vy: (Math.random() - 0.5) * 0.8,
              size: 2 + Math.random() * 2.5,
              life: 0,
              maxLife: 0.38,
              color: Math.random() > 0.45 ? '#ffd166' : '#ff4d6d'
            });
          }

          // Check hit at arrowhead tip
          const tipX = arrowPos.x + Math.cos(arrowAngle) * 40;
          const tipY = arrowPos.y + Math.sin(arrowAngle) * 40;
          const distToTarget = Math.hypot(tipX - target.x, tipY - (target.y - target.radius * 0.15));

          if (distToTarget < target.radius * 0.92) {
            arrowState = 'hit';
            hitTime = now;
            setFlashOpacity(0.85);
            flashTimer = window.setTimeout(() => setFlashOpacity(0), 260);
            soundEngine.playChimeSuccess();

            // Red & white particle burst
            for (let p = 0; p < 160; p++) {
              const ang = Math.random() * Math.PI * 2;
              const spd = 2 + Math.random() * 12;
              hitParticles.push({
                x: target.x,
                y: target.y - target.radius * 0.15,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: 2 + Math.random() * 5,
                life: 0,
                maxLife: 0.95 + Math.random() * 0.55,
                color:
                  p % 3 === 0 ? '#ffffff' : p % 3 === 1 ? '#ff2a55' : '#ffd166'
              });
            }
            break;
          }
        }

        if (arrowState === 'flying') {
          drawArrow(arrowPos.x, arrowPos.y, arrowAngle);
          // Missed -> reset cleanly
          if (
            arrowPos.x > width + 120 ||
            arrowPos.x < -120 ||
            arrowPos.y > height + 120 ||
            arrowPos.y < -220
          ) {
            arrowState = 'ready';
            pullX = anchor.x;
            pullY = anchor.y;
            setMissHint(true);
          }
        }
      }

      // Render arrow trails & explosion particles (no costly shadowBlur per particle)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = trails.length - 1; i >= 0; i--) {
        const sp = trails[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          trails.splice(i, 1);
          continue;
        }
        const alpha = 1 - sp.life / sp.maxLife;
        ctx.globalAlpha = alpha * 0.45;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * alpha * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = hitParticles.length - 1; i >= 0; i--) {
        const hp = hitParticles[i];
        hp.life += dt;
        if (hp.life >= hp.maxLife) {
          hitParticles.splice(i, 1);
          continue;
        }
        hp.x += hp.vx * (dt * 60);
        hp.y += hp.vy * (dt * 60);
        hp.vx *= 0.96;
        hp.vy *= 0.96;
        const alpha = 1 - hp.life / hp.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = hp.color;
        if (i % 5 === 0) {
          // Tiny heart burst particles on arrow impact
          const hs = hp.size * 1.45;
          ctx.beginPath();
          ctx.moveTo(hp.x, hp.y + hs * 0.3);
          ctx.bezierCurveTo(hp.x - hs, hp.y - hs * 0.4, hp.x - hs, hp.y - hs * 1.2, hp.x, hp.y - hs * 0.6);
          ctx.bezierCurveTo(hp.x + hs, hp.y - hs * 1.2, hp.x + hs, hp.y - hs * 0.4, hp.x, hp.y + hs * 0.3);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(hp.x, hp.y, hp.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      if (arrowState === 'hit' && now - hitTime > 1050) {
        setScene('birthday-reveal');
        return;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(flashTimer);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [scene]);

  // SCENE 3 -> Exactly 4 seconds Big Birthday Reveal, then particle sweep to Page 4
  useEffect(() => {
    if (scene !== 'birthday-reveal') return;
    soundEngine.playChimeSuccess();

    const sweepTimer = window.setTimeout(() => {
      setSweepParticlesActive(true);
    }, 3350);

    const navTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, 4000);

    return () => {
      window.clearTimeout(sweepTimer);
      window.clearTimeout(navTimer);
    };
  }, [scene]);

  useEffect(() => {
    if (!sweepParticlesActive) return;
    const canvas = sweepCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles: RedRevealParticle[] = Array.from({ length: 180 }, () => ({
      x: width * (0.2 + Math.random() * 0.6),
      y: height * (0.3 + Math.random() * 0.4),
      vx: 3 + Math.random() * 14,
      vy: (Math.random() - 0.5) * 6,
      size: 1.8 + Math.random() * 3.8,
      alpha: 0.7 + Math.random() * 0.3
    }));

    let rafId = 0;
    const start = performance.now();
    let last = start;
    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const p = Math.min(1, (now - start) / 650);
      ctx.clearRect(0, 0, width, height);

      // Deep dark pink fade matching Page 4 opening
      ctx.fillStyle = `rgba(56, 5, 30, ${Math.min(1, p * 1.15)})`;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const stepScale = dt * 60;
      for (const pt of particles) {
        pt.x += pt.vx * stepScale;
        pt.y += pt.vy * stepScale;
        ctx.globalAlpha = pt.alpha * (1 - p * 0.6) * 0.45;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = pt.alpha * (1 - p * 0.6);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (p < 1) {
        rafId = window.requestAnimationFrame(animate);
      }
    };
    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, [sweepParticlesActive]);

  // Render Scene 3: Deep Red Birthday Reveal (ZERO pink gradients, ZERO floating hearts/butterflies)
  if (scene === 'birthday-reveal') {
    return (
      <div
        className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-4 text-center"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, #a8001d 0%, #820015 58%, #59000d 100%)'
        }}
      >
        <div
          className={`relative z-10 flex flex-col items-center transition-all duration-500 ${
            sweepParticlesActive ? 'opacity-25 scale-105 blur-sm' : 'opacity-100'
          }`}
        >
          <div className="mb-5 flex items-center gap-4 text-3xl sm:text-4xl animate-fade-in-soft">
            <span>🎂</span>
            <span>🥹</span>
          </div>

          <div className="animate-red-reveal flex flex-col items-center gap-2 sm:gap-4">
            <h1
              className="font-display text-4xl font-extrabold tracking-widest text-white sm:text-6xl md:text-7xl lg:text-8xl"
              style={{
                textShadow:
                  '0 0 24px rgba(255, 255, 255, 0.85), 0 0 54px rgba(255, 210, 218, 0.6)'
              }}
            >
              HAPPY BIRTHDAY
            </h1>
            <h2
              className="font-display text-3xl font-extrabold tracking-wider text-white sm:text-5xl md:text-6xl lg:text-7xl"
              style={{
                textShadow:
                  '0 0 24px rgba(255, 255, 255, 0.85), 0 0 54px rgba(255, 210, 218, 0.6)'
              }}
            >
              TO MY LOVE ❤️
            </h2>
          </div>

          <div className="mt-6 flex items-center gap-4 text-3xl sm:text-4xl animate-fade-in-soft">
            <span>💖</span>
            <span>🫶</span>
          </div>
        </div>

        {sweepParticlesActive && (
          <canvas
            ref={sweepCanvasRef}
            className="pointer-events-none fixed inset-0 z-30 h-full w-full"
            aria-hidden="true"
          />
        )}
      </div>
    );
  }

  // Render Scene 1 & Scene 2 (Minimal Dark Velvet Backdrop, NO floating hearts/butterflies)
  return (
    <div
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden"
      style={{
        background: 'radial-gradient(circle at 50% 45%, #230d1d 0%, #11060e 65%, #070206 100%)'
      }}
    >
      {/* SCENE 1: Giant White Heart */}
      {scene === 'white-heart' && (
        <div className="relative z-20 flex flex-col items-center justify-center px-4 animate-fade-in-soft">
          <button
            type="button"
            onClick={handleHeartClick}
            aria-label="Touch the giant white heart to start the surprise"
            className="group relative flex cursor-pointer items-center justify-center border-none bg-transparent outline-none animate-heartbeat focus:outline-none"
          >
            {/* Outer soft white glow */}
            <div
              className="pointer-events-none absolute h-64 w-64 rounded-full blur-3xl transition-transform duration-500 group-hover:scale-110 sm:h-96 sm:w-96"
              style={{
                background: 'radial-gradient(circle, rgba(255,255,255,0.42) 0%, transparent 72%)'
              }}
            />

            <svg
              viewBox="0 0 320 290"
              className="h-72 w-72 drop-shadow-[0_0_40px_rgba(255,255,255,0.72)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95 sm:h-[400px] sm:w-[440px]"
            >
              <defs>
                <radialGradient id="giantWhiteHeart" cx="45%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="75%" stopColor="#f8f6fa" />
                  <stop offset="100%" stopColor="#e5dde8" />
                </radialGradient>
              </defs>
              <path
                d="M160 264 C160 264 20 174 20 88 C20 38 60 12 102 12 C131 12 150 28 160 48 C170 28 189 12 218 12 C260 12 300 38 300 88 C300 174 160 264 160 264 Z"
                fill="url(#giantWhiteHeart)"
              />
            </svg>

            <span className="font-display pointer-events-none absolute top-[43%] w-[72%] -translate-y-1/2 text-center text-sm font-extrabold tracking-wider text-[#54102c] sm:text-xl md:text-2xl">
              TEXT TO START THE SURPRISE
            </span>
          </button>
        </div>
      )}

      {/* SCENE 1 EXPLOSION CANVAS */}
      {scene === 'exploding-heart' && (
        <canvas
          ref={explosionCanvasRef}
          className="pointer-events-none fixed inset-0 z-20 h-full w-full"
        />
      )}

      {/* SCENE 2: Interactive Bow & Arrow Challenge */}
      {scene === 'bow-arrow' && (
        <div className="relative h-dvh w-full select-none">
          <canvas
            ref={bowCanvasRef}
            className="block h-full w-full cursor-crosshair touch-none"
          />

          {/* Bottom-Right Instruction Box */}
          <div className="pointer-events-none fixed right-4 bottom-5 z-20 max-w-[235px] rounded-2xl border border-rose-200/35 bg-[#2a0a18]/75 px-4 py-3 text-right text-white shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-md sm:right-7 sm:bottom-7 sm:max-w-xs sm:px-5 sm:py-4">
            <p className="font-display text-base font-bold text-rose-200 sm:text-lg">
              Pull &amp; Release 💘
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/90 sm:text-sm">
              Can you hit my heart, Abi? 🥹❤️
            </p>
            {missHint && (
              <p className="mt-1.5 text-[11px] font-semibold text-amber-200 animate-fade-in-soft">
                So close! Pull back and aim again 🎯
              </p>
            )}
          </div>

          {/* Cinematic impact flash */}
          {flashOpacity > 0 && (
            <div
              className="pointer-events-none fixed inset-0 z-30 bg-white transition-opacity duration-300"
              style={{ opacity: flashOpacity }}
            />
          )}
        </div>
      )}
    </div>
  );
};
