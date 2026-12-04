import React, { useEffect, useState } from 'react';
import { AmbientMagicCanvas } from '../components/AmbientMagicCanvas';
import { FlowerButton } from '../components/FlowerButton';

interface Page1WelcomeProps {
  onNext: () => void;
  onCountdownStart: () => void;
  disabled?: boolean;
}

export const Page1Welcome: React.FC<Page1WelcomeProps> = ({
  onNext,
  onCountdownStart,
  disabled = false
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(10);
  const [clicked, setClicked] = useState<boolean>(false);

  useEffect(() => {
    setSecondsLeft(10);
    setClicked(false);
    onCountdownStart();
    const startTime = performance.now();

    const interval = window.setInterval(() => {
      const elapsedSec = Math.floor((performance.now() - startTime) / 1000);
      const remaining = Math.max(0, 10 - elapsedSec);
      setSecondsLeft((prev) => (prev === remaining ? prev : remaining));
      if (remaining <= 0) {
        window.clearInterval(interval);
      }
    }, 200);

    return () => window.clearInterval(interval);
  }, [onCountdownStart]);

  const isFinished = secondsLeft === 0;

  const handleNextClick = () => {
    if (!isFinished || clicked || disabled) return;
    setClicked(true);
    onNext();
  };

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden px-4 py-8 sm:px-6 sm:py-10 animate-fade-in-soft"
      style={{
        background:
          'radial-gradient(circle at 18% 18%, rgba(255, 255, 255, 0.92) 0%, transparent 45%), radial-gradient(circle at 84% 22%, rgba(190, 230, 255, 0.72) 0%, transparent 48%), radial-gradient(circle at 50% 85%, rgba(255, 192, 224, 0.78) 0%, transparent 55%), linear-gradient(155deg, #ffd6e9 0%, #fff7fb 46%, #d9efff 100%)'
      }}
    >
      {/* Floating Hearts & Heart-Wing Butterflies with Rocket Trails */}
      <AmbientMagicCanvas mode="romantic" />

      {/* Top Romantic Heading */}
      <header className="relative z-20 mt-6 flex max-w-3xl flex-col items-center text-center animate-fade-in-up sm:mt-4">
        <div className="mb-3 flex items-center gap-2 rounded-full bg-white/65 px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#b83b72] shadow-[0_4px_18px_rgba(255,130,185,0.28)] backdrop-blur-md">
          <span>🌸</span>
          <span>Made With Pure Love For Abi</span>
          <span>🎀</span>
        </div>

        <h1
          className="font-display text-3xl font-bold leading-tight tracking-wide text-[#9e1f59] sm:text-5xl md:text-6xl"
          style={{
            textShadow:
              '0 2px 16px rgba(255, 255, 255, 0.95), 0 0 32px rgba(255, 138, 193, 0.45)'
          }}
        >
          Happy Birthday, My Beautiful Abi! 🎂💖
        </h1>

        <p className="font-hand mt-4 max-w-2xl text-xl leading-relaxed text-[#7c2b52] sm:text-2xl md:text-3xl">
          Today is not just your birthday... it&apos;s the day my favourite person came into this
          world. 🦋
        </p>

        <div className="mt-3 flex items-center justify-center gap-3 text-lg sm:text-xl opacity-90">
          <span>💗</span>
          <span>🥹</span>
          <span>✨</span>
          <span>💕</span>
          <span>🌸</span>
        </div>
      </header>

      {/* Center Glowing Pink Glass Countdown Box */}
      <main className="relative z-20 my-6 flex w-full max-w-lg flex-col items-center">
        <div className="pink-glass relative w-full rounded-[2rem] px-6 py-7 text-center sm:px-9 sm:py-9 animate-fade-in-up">
          {/* Corner Cute Emojis */}
          <span className="pointer-events-none absolute -top-4 -left-3 text-2xl sm:text-3xl animate-float-gentle">
            🎀
          </span>
          <span
            className="pointer-events-none absolute -top-4 -right-3 text-2xl sm:text-3xl animate-float-gentle"
            style={{ animationDelay: '1.2s' }}
          >
            🦋
          </span>

          <h2 className="font-display text-xl font-bold text-[#a2205b] sm:text-2xl">
            A Little Surprise Is Waiting For You, Abi! 🎁💕
          </h2>

          {/* Animated Countdown Display */}
          <div className="my-6 flex flex-col items-center justify-center">
            <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-white/95 via-pink-100/90 to-sky-100/85 shadow-[0_0_45px_rgba(255,112,178,0.55),inset_0_2px_10px_rgba(255,255,255,0.95)] ring-4 ring-white/80 sm:h-36 sm:w-36">
              <div
                className="pointer-events-none absolute -inset-2 rounded-full border-2 border-dashed border-pink-300/80 animate-flower-spin"
                aria-hidden="true"
              />
              <span
                key={secondsLeft}
                className="font-display animate-countdown-pop text-5xl font-extrabold text-[#c21f68] sm:text-6xl"
                style={{
                  textShadow: '0 4px 18px rgba(255, 118, 179, 0.45)'
                }}
              >
                {secondsLeft}
              </span>
            </div>
            <span className="mt-2.5 text-xs font-semibold tracking-widest uppercase text-[#b84a7c]">
              {isFinished ? 'Your Surprise Is Ready ✨' : 'Seconds Remaining'}
            </span>
          </div>

          <p className="text-sm font-medium leading-relaxed text-[#7c2e53] sm:text-base">
            Every second brings you closer to a little world of love, made especially for you. 🥹💗
          </p>
        </div>

        {/* Flower NEXT Button - Strictly Hidden Until Countdown Reaches 0 */}
        <div className="mt-7 flex min-h-[144px] items-center justify-center">
          {isFinished && (
            <div className="flex flex-col items-center gap-2 animate-fade-in-up">
              <FlowerButton
                label="NEXT"
                onClick={handleNextClick}
                disabled={clicked || disabled}
                variant="pink"
                size="lg"
              />
              <span className="text-xs font-semibold tracking-wide text-[#9e2c61] sm:text-sm">
                Tap the glowing flower to enter 🌸✨
              </span>
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-20 text-center text-xs font-medium text-[#9f466e]/85 sm:text-sm">
        Page 1 of 10 • Crafted with endless affection for Abi 💕
      </footer>
    </div>
  );
};
