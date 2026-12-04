import React, { useEffect, useRef, useState } from 'react';
import { AmbientMagicCanvas } from '../components/AmbientMagicCanvas';
import { FlowerButton } from '../components/FlowerButton';

interface Page10FinalLetterProps {
  onRestartToPage1: () => void;
}

type EnvelopePhase = 'sealed' | 'opening' | 'reading' | 'finale';

const FINAL_LETTER_TEXT = `To My Special Abi mah, 🤍💙🦋✨

Before this little journey ends, there is thing I want to tell you.

Sometimes I wonder... what if life had brought us together a little differently? What if we had met in another universe, in another lifetime, under a different sky?

Maybe in that universe, I would have found you first.sometimes naan yosippen mah ... indha universe-la nee enna vida rendu vayasu munnadi porandhutta... aana innoru universe irundha, anga naan unakku munnadiye porandhiruppen nu aasai paduren mah ✨.indha universe-la solla mudiyama pona ellaa feelings-aiyum anga unakku solliruppen mah. 🥺💗

Not because I wanted to own your world, but because I would have wanted to be the person who gets to share all those beautiful little moments with you mah 🥹❤️.

Maybe andha universe-la nee en love-ah accept panniruppa... maybe anga naan unakku innum neraya love kuduthiruppen   mah... aana edhu eppadi irundhaalum, un feelings-um un choice-um enakku eppovume mukkiyam dhaan. ❤️

Oruvela innoru universe-la unakku munnadi naan porandhirundha, unna meet panna enakku innum konjam neram kidaichirukkum... unna innum adhigama purinjikka, un happiness-la sirikka, un kashtathula unakku support-ah irukka, unakku thevaiyana nerathula care panna... ippadi un life-la oru beautiful part-ah irundhiruppen mah🦋🥺💗

And if there really are a thousand universes out there, I hope that in every single one of them, I somehow get to find you , and en uyir irukkura varaikkum unna respect panni, care panni, unakku nalladhu nadakkanum nu manasara wish pannite iruppen mah🥹❤️.

Maybe in one universe, we meet earlier.
Maybe in another, we meet under the stars.
And maybe in this universe, we get to create a thousand beautiful memories together. ✨

Whatever the universe has planned, I hope you never forget this:

You are a beautiful part of my story, Abi. And if I could write one little wish for every universe, it would always be to find my way to you. 🦋

Happy Birthday once again, my special girl! 🎂💗

Keep smiling, keep shining, and keep being the wonderful person you are.

And one last thing...

If I ever get another chance to choose, in any universe, in any lifetime...

I'll still look for you first. ✨❤️

With all the feelings I couldn't fit into these little pages,
Someone who is really glad to have you in this universe. 🥹💗`;
const FINAL_LETTER_SIGNATURE_START = 'Someone who is really glad';

interface FinaleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  kind: 'dot' | 'heart';
}

export const Page10FinalLetter: React.FC<Page10FinalLetterProps> = ({ onRestartToPage1 }) => {
  const [phase, setPhase] = useState<EnvelopePhase>('sealed');
  const [sealBroken, setSealBroken] = useState<boolean>(false);
  const [flapOpen, setFlapOpen] = useState<boolean>(false);
  const [letterRising, setLetterRising] = useState<boolean>(false);

  const [typedLength, setTypedLength] = useState<number>(0);
  const [letterDone, setLetterDone] = useState<boolean>(false);

  const letterScrollRef = useRef<HTMLDivElement | null>(null);
  const finaleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeoutIdsRef = useRef<Set<number>>(new Set());
  const onRestartRef = useRef(onRestartToPage1);
  onRestartRef.current = onRestartToPage1;
  const visibleLetter = FINAL_LETTER_TEXT.slice(0, typedLength);

  const scheduleTimeout = (callback: () => void, delay: number) => {
    let timeoutId = 0;
    timeoutId = window.setTimeout(() => {
      timeoutIdsRef.current.delete(timeoutId);
      callback();
    }, delay);
    timeoutIdsRef.current.add(timeoutId);
  };

  const signatureStart = visibleLetter.indexOf(FINAL_LETTER_SIGNATURE_START);
  const visibleLetterBody =
    signatureStart === -1 ? visibleLetter : visibleLetter.slice(0, signatureStart);
  const visibleSignature =
    signatureStart === -1 ? '' : visibleLetter.slice(signatureStart);

  useEffect(
    () => () => {
      timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
      timeoutIdsRef.current.clear();
    },
    []
  );

  // Envelope opening choreography on Abi's click/touch
  const handleOpenEnvelope = () => {
    if (phase !== 'sealed') return;
    setPhase('opening');
    // 1. Heart wax seal cracks & breaks into glowing particles
    setSealBroken(true);

    // 2. Envelope flap opens slowly
    scheduleTimeout(() => {
      setFlapOpen(true);
    }, 420);

    // 3. Cream letter emerges from pocket & unfolds
    scheduleTimeout(() => {
      setLetterRising(true);
    }, 950);

    // 4. Letter card expands into full readable view & begins typing
    scheduleTimeout(() => {
      setPhase('reading');
    }, 1650);
  };

  // Typewriter reveal for complete letter
  useEffect(() => {
    if (phase !== 'reading') return;
    let index = 0;
    const interval = window.setInterval(() => {
      index = Math.min(FINAL_LETTER_TEXT.length, index + 1);
      setTypedLength(index);
      if (letterScrollRef.current) {
        letterScrollRef.current.scrollTop = letterScrollRef.current.scrollHeight;
      }
      if (index >= FINAL_LETTER_TEXT.length) {
        window.clearInterval(interval);
        setLetterDone(true);
      }
    }, 11);

    return () => window.clearInterval(interval);
  }, [phase]);

  // Final FINISH ✨ grand particle celebration & smooth navigation back to Page 1
  const handleFinish = () => {
    if (phase === 'finale') return;
    setPhase('finale');
  };

  useEffect(() => {
    if (phase !== 'finale') return;
    const canvas = finaleCanvasRef.current;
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

    const colors = ['#ff7eb6', '#ffd166', '#ffb8d8', '#fff4b8', '#ffffff'];
    // Thousands of pink and golden particles + floating mini hearts
    const particleCount = width < 640 ? 700 : 1300;
    const particles: FinaleParticle[] = Array.from({ length: particleCount }, (_, i) => {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 10.5;
      return {
        x: width / 2 + (Math.random() - 0.5) * width * 0.25,
        y: height / 2 + (Math.random() - 0.5) * height * 0.25,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - Math.random() * 2.2,
        size: i % 15 === 0 ? 5 + Math.random() * 5 : 1.3 + Math.random() * 3.1,
        color: colors[i % colors.length],
        alpha: 0.65 + Math.random() * 0.35,
        kind: i % 15 === 0 ? 'heart' : 'dot'
      };
    });

    const start = performance.now();
    let last = start;
    let rafId = 0;

    const drawMiniHeart = (x: number, y: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x - s, y - s * 0.4, x - s, y - s * 1.2, x, y - s * 0.6);
      ctx.bezierCurveTo(x + s, y - s * 1.2, x + s, y - s * 0.4, x, y + s * 0.3);
      ctx.fill();
    };

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const stepScale = dt * 60;
      const elapsed = now - start;
      const p = Math.min(1, elapsed / 3800);

      ctx.clearRect(0, 0, width, height);

      // Gentle blush-white fade near end so returning to Page 1 is seamless
      if (p > 0.72) {
        const fade = (p - 0.72) / 0.28;
        ctx.fillStyle = `rgba(255, 224, 238, ${fade})`;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const pt of particles) {
        pt.x += pt.vx * stepScale;
        pt.y += pt.vy * stepScale;
        pt.vx *= Math.pow(0.985, stepScale);
        pt.vy = pt.vy * Math.pow(0.985, stepScale) + 0.025 * stepScale;

        ctx.globalAlpha = pt.alpha * (1 - Math.pow(p, 1.8));
        ctx.fillStyle = pt.color;
        if (pt.kind === 'heart') {
          drawMiniHeart(pt.x, pt.y, pt.size);
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      if (p < 1) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        onRestartRef.current();
      }
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase]);

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden px-4 py-8 sm:px-6 sm:py-10"
      style={{
        background:
          'radial-gradient(circle at 22% 20%, #fffaf7 0%, transparent 48%), radial-gradient(circle at 80% 78%, rgba(255, 212, 229, 0.75) 0%, transparent 52%), linear-gradient(155deg, #ffe2ee 0%, #fff8f4 48%, #ffdce9 100%)'
      }}
    >
      {/* Floating Pink & White Hearts, Gentle Butterflies, Rose Petals & Sparkles */}
      <AmbientMagicCanvas mode="final-letter" />

      {/* SEALED & OPENING ENVELOPE PHASE */}
      {(phase === 'sealed' || phase === 'opening') && (
        <div className="relative z-20 flex w-full max-w-lg flex-col items-center text-center animate-fade-in-up">
          <h1
            className="font-display text-2xl font-bold text-[#9e1f59] sm:text-4xl"
            style={{ textShadow: '0 2px 14px rgba(255,255,255,0.95)' }}
          >
            ONE LAST LITTLE THING, ABI... 🥹💗
          </h1>

          {/* Interactive 3D Envelope */}
          <div className="my-8 flex items-center justify-center">
            <button
              type="button"
              onClick={handleOpenEnvelope}
              aria-label="Touch the sealed envelope to open your letter"
              className="group relative cursor-pointer border-none bg-transparent outline-none animate-float-gentle focus:outline-none"
            >
              {/* Soft Luminous Glow Behind Envelope */}
              <div
                className="pointer-events-none absolute -inset-6 rounded-3xl blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255, 138, 193, 0.55) 0%, transparent 72%)'
                }}
              />

              <div
                className="relative h-52 w-80 sm:h-60 sm:w-96"
                style={{ perspective: '1000px' }}
              >
                {/* Emerging Cream Letter Preview */}
                <div
                  className="absolute right-4 left-4 rounded-xl border border-rose-200/80 bg-[#fffaf3] p-4 shadow-md transition-all duration-700"
                  style={{
                    top: letterRising ? '-72px' : '16px',
                    height: '150px',
                    zIndex: letterRising ? 15 : 4,
                    opacity: letterRising ? 1 : 0.88,
                    transform: letterRising ? 'scale(1.04)' : 'scale(0.96)'
                  }}
                >
                  <div className="h-full w-full rounded-lg border border-dashed border-pink-200/80 p-3 text-left">
                    <p className="font-script text-lg font-semibold text-[#8f2d58]">
                      To My Special Abi mah... 💗
                    </p>
                    <div className="mt-2 space-y-1.5 opacity-55">
                      <div className="h-1.5 w-4/5 rounded bg-pink-200" />
                      <div className="h-1.5 w-3/5 rounded bg-pink-200" />
                      <div className="h-1.5 w-4/6 rounded bg-pink-200" />
                    </div>
                  </div>
                </div>

                {/* Envelope Back Body */}
                <div
                  className="absolute inset-0 rounded-2xl border border-pink-200 bg-gradient-to-b from-[#fff5f8] to-[#ffe4ef]"
                  style={{
                    zIndex: 2,
                    boxShadow:
                      '0 20px 45px rgba(212, 92, 146, 0.32), 0 0 28px rgba(255, 165, 208, 0.45)'
                  }}
                />

                {/* Envelope Front Lower & Side Flaps */}
                <div
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
                  style={{ zIndex: 12 }}
                >
                  <svg viewBox="0 0 400 240" className="h-full w-full" preserveAspectRatio="none">
                    <polygon points="0,0 200,130 0,240" fill="#ffd9e8" opacity="0.88" />
                    <polygon points="400,0 200,130 400,240" fill="#ffd9e8" opacity="0.88" />
                    <polygon points="0,240 200,115 400,240" fill="#ffeaf2" />
                    <path
                      d="M0 240 L200 115 L400 240"
                      fill="none"
                      stroke="rgba(255, 165, 205, 0.65)"
                      strokeWidth="2"
                    />
                  </svg>

                  {/* Delicate Floral Corner Sprigs */}
                  <span className="absolute bottom-2 left-3 text-xl opacity-85">🌸</span>
                  <span className="absolute right-3 bottom-2 text-xl opacity-85">💮</span>
                </div>

                {/* Envelope Top Triangular Flap (rotates open in 3D) */}
                <div
                  className="pointer-events-none absolute top-0 right-0 left-0 h-32 origin-top transition-transform duration-700 ease-in-out"
                  style={{
                    zIndex: flapOpen ? 3 : 16,
                    transform: flapOpen ? 'rotateX(-175deg)' : 'rotateX(0deg)'
                  }}
                >
                  <svg viewBox="0 0 400 130" className="h-full w-full drop-shadow-sm" preserveAspectRatio="none">
                    <polygon
                      points="0,0 400,0 200,126"
                      fill="#fff0f6"
                      stroke="rgba(244, 160, 198, 0.75)"
                      strokeWidth="2"
                    />
                  </svg>
                </div>

                {/* Heart-Shaped Pink Wax Seal (cracks into particles on click) */}
                <div
                  className="pointer-events-none absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-500"
                  style={{
                    zIndex: 20,
                    transform: sealBroken
                      ? 'translate(-50%, -50%) scale(1.65)'
                      : 'translate(-50%, -50%) scale(1)',
                    opacity: sealBroken ? 0 : 1
                  }}
                >
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#ff7eb6] via-[#f0478a] to-[#c41c5d] shadow-[0_6px_18px_rgba(196,28,93,0.55),inset_0_2px_6px_rgba(255,255,255,0.55)]">
                    <span className="text-2xl text-pink-50 drop-shadow">💗</span>
                  </div>
                </div>

                {/* Wax Seal Shatter Sparkles */}
                {sealBroken && (
                  <div
                    className="pointer-events-none absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2"
                    style={{ zIndex: 22 }}
                  >
                    {['✨', '💗', '🌸', '✨', '💖', '✨'].map((em, i) => {
                      const a = (Math.PI * 2 * i) / 6;
                      return (
                        <span
                          key={i}
                          className="absolute text-base transition-all duration-700"
                          style={{
                            transform: `translate(${Math.cos(a) * 58}px, ${
                              Math.sin(a) * 58
                            }px) scale(0.9)`,
                            opacity: 0
                          }}
                        >
                          {em}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </button>
          </div>

          <p className="font-script text-2xl font-semibold text-[#8c2754] sm:text-3xl">
            I saved something special just for you. ✨
          </p>
          <p className="mt-2 animate-pulse rounded-full bg-white/70 px-5 py-1.5 text-sm font-bold text-[#a6225c] shadow-sm backdrop-blur-sm">
            Touch the letter to open it 💌
          </p>
        </div>
      )}

      {/* UNFOLDED COMPLETE LETTER PHASE */}
      {phase === 'reading' && (
        <div className="relative z-20 flex w-full max-w-2xl flex-col items-center animate-fade-in-up">
          <div
            className="page9-final-letter-box relative w-full rounded-[2rem] border-2 border-pink-200/90"
            style={{
              background:
                'linear-gradient(160deg, rgba(255, 252, 248, 0.94) 0%, rgba(255, 240, 246, 0.92) 100%)',
              boxShadow:
                '0 24px 60px rgba(226, 110, 166, 0.28), 0 0 42px rgba(255, 175, 212, 0.48)'
            }}
          >
            {/* Delicate Corner Sparkles */}
            <span className="pointer-events-none absolute -top-3 left-6 text-2xl animate-pulse">
              ✨
            </span>
            <span className="pointer-events-none absolute -top-3 right-6 text-2xl animate-pulse">
              🌸
            </span>

            {/* Continuous Scrollable Handwritten Letter (no horizontal scroll) */}
            <div
              ref={letterScrollRef}
              className="romantic-scroll max-h-[56dvh] overscroll-contain overflow-y-auto overflow-x-hidden pr-2 text-left sm:max-h-[60dvh]"
            >
              <p className="font-letter whitespace-pre-wrap break-words text-lg leading-[1.72] text-[#5c1b39] sm:text-xl md:text-[22px]">
                {visibleLetterBody}
                {visibleSignature && (
                  <span className="font-script text-2xl font-semibold leading-none sm:text-3xl">
                    {visibleSignature}
                  </span>
                )}
                {!letterDone && (
                  <span className="animate-cursor ml-0.5 inline-block h-5 w-0.5 bg-pink-500 align-middle" />
                )}
              </p>
            </div>
          </div>

          {/* Final Glowing Message & FINISH ✨ Button */}
          {letterDone && (
            <div className="mt-6 flex flex-col items-center gap-4 text-center animate-fade-in-up">
              <p
                className="font-display max-w-xl text-lg font-bold text-[#9c1d57] sm:text-2xl"
                style={{
                  textShadow:
                    '0 2px 14px rgba(255, 255, 255, 0.95), 0 0 24px rgba(255, 138, 193, 0.45)'
                }}
              >
                Maybe this universe was not the first one... but I&apos;m glad it is the one where
                I found you. ✨🥹
              </p>

              <FlowerButton label="FINISH ✨" onClick={handleFinish} variant="pink" size="lg" />
            </div>
          )}
        </div>
      )}

      {/* GRAND FINALE PARTICLES & MESSAGE BEFORE RETURNING TO PAGE 1 */}
      {phase === 'finale' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center px-6 text-center">
          <canvas
            ref={finaleCanvasRef}
            className="pointer-events-none fixed inset-0 z-30 h-full w-full"
          />
          <div className="pink-glass relative z-40 max-w-2xl rounded-[2rem] px-7 py-9 animate-countdown-pop sm:px-10">
            <h2
              className="font-display text-2xl font-extrabold leading-snug tracking-wide text-[#9e1c57] sm:text-4xl"
              style={{ textShadow: '0 2px 16px rgba(255, 255, 255, 0.95)' }}
            >
              THE END OF THIS LITTLE SURPRISE... BUT NOT THE END OF OUR MEMORIES. ❤️✨
            </h2>
          </div>
        </div>
      )}
    </div>
  );
};
