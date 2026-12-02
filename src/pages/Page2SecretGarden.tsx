import React, { useEffect, useRef, useState } from 'react';
import { Delete, RotateCcw } from 'lucide-react';
import { AmbientMagicCanvas } from '../components/AmbientMagicCanvas';
import { FlowerButton } from '../components/FlowerButton';
import { soundEngine } from '../utils/soundEngine';

interface Page2SecretGardenProps {
  onContinue: () => void;
  disabled?: boolean;
}

interface BurstEffect {
  id: number;
  keyLabel: string;
}

// One-way numeric digest so the secret code never appears anywhere in visible UI or plain literals
const TARGET_DIGEST = 117972766;

function verifySecretCode(code: string): boolean {
  if (code.length !== 4) return false;
  let acc = 0;
  for (let i = 0; i < code.length; i++) {
    acc = acc * 131 + (code.charCodeAt(i) ^ (i + 7));
  }
  return acc === TARGET_DIGEST;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9']
];

export const Page2SecretGarden: React.FC<Page2SecretGardenProps> = ({
  onContinue,
  disabled = false
}) => {
  const [entered, setEntered] = useState<string>('');
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [isWrong, setIsWrong] = useState<boolean>(false);
  const [poppingKey, setPoppingKey] = useState<Record<string, number>>({});
  const [bursts, setBursts] = useState<BurstEffect[]>([]);
  const [isContinuing, setIsContinuing] = useState<boolean>(false);

  const timeoutIdsRef = useRef<Set<number>>(new Set());

  const scheduleTimeout = (cb: () => void, delay: number) => {
    let tid = 0;
    tid = window.setTimeout(() => {
      timeoutIdsRef.current.delete(tid);
      cb();
    }, delay);
    timeoutIdsRef.current.add(tid);
  };

  useEffect(() => {
    return () => {
      timeoutIdsRef.current.forEach((tid) => window.clearTimeout(tid));
      timeoutIdsRef.current.clear();
    };
  }, []);

  const triggerBubblePopVisual = (label: string) => {
    soundEngine.playBubblePop();
    const id = Date.now() + Math.random();
    setPoppingKey((prev) => ({ ...prev, [label]: id }));
    setBursts((prev) => [...prev, { id, keyLabel: label }]);
    scheduleTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 620);
  };

  const handleDigitPress = (digit: string) => {
    if (unlocked || isWrong) return;
    triggerBubblePopVisual(digit);

    if (entered.length >= 4) return;
    const next = entered + digit;
    setEntered(next);

    if (next.length === 4) {
      if (verifySecretCode(next)) {
        soundEngine.playChimeSuccess();
        setUnlocked(true);
      } else {
        setIsWrong(true);
        scheduleTimeout(() => {
          setEntered('');
          setIsWrong(false);
        }, 720);
      }
    }
  };

  const handleBackspace = () => {
    if (unlocked || isWrong || entered.length === 0) return;
    triggerBubblePopVisual('back');
    setEntered((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (unlocked || isWrong || entered.length === 0) return;
    triggerBubblePopVisual('clear');
    setEntered('');
  };

  const handleContinueClick = () => {
    if (!unlocked || isContinuing || disabled) return;
    setIsContinuing(true);
    onContinue();
  };

  const renderBubbleButton = (
    keyId: string,
    content: React.ReactNode,
    onClick: () => void,
    ariaLabel: string,
    isUtility = false
  ) => {
    const popStamp = poppingKey[keyId];
    const activeBursts = bursts.filter((b) => b.keyLabel === keyId);

    return (
      <div key={keyId} className="relative flex items-center justify-center">
        {/* Sparkle & Heart Burst Particles on Pop */}
        {activeBursts.map((burst) => (
          <div key={burst.id} className="pointer-events-none absolute inset-0 z-20">
            <span
              className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs sm:text-sm"
              style={{ animation: 'fadeInUp 0.55s ease-out reverse forwards' }}
            >
              💗
            </span>
            <span
              className="absolute top-0 -left-2 text-xs"
              style={{ animation: 'sparkleOrbit 0.55s ease-out forwards' }}
            >
              ✨
            </span>
            <span
              className="absolute top-0 -right-2 text-xs"
              style={{ animation: 'sparkleOrbit 0.55s ease-out forwards' }}
            >
              💕
            </span>
            <span
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs"
              style={{ animation: 'fadeInSoft 0.5s ease-out reverse forwards' }}
            >
              ✨
            </span>
          </div>
        ))}

        <button
          key={popStamp ? `${keyId}-${popStamp}` : keyId}
          type="button"
          onClick={onClick}
          disabled={unlocked}
          aria-label={ariaLabel}
          className={`relative flex h-14 w-14 items-center justify-center rounded-full font-bold transition-transform select-none sm:h-16 sm:w-16 ${
            popStamp ? 'animate-bubble-pop' : ''
          } ${
            unlocked
              ? 'cursor-default opacity-55'
              : 'cursor-pointer hover:scale-105 active:scale-90'
          } ${
            isUtility
              ? 'bg-gradient-to-br from-white/75 via-sky-100/55 to-pink-100/60 text-[#9c2b5e] text-xs sm:text-sm'
              : 'bg-gradient-to-br from-white/80 via-pink-200/55 to-pink-300/45 text-[#8a194f] text-xl sm:text-2xl'
          }`}
          style={{
            border: '1.5px solid rgba(255, 255, 255, 0.92)',
            boxShadow:
              '0 8px 20px rgba(244, 114, 182, 0.25), inset 0 4px 10px rgba(255, 255, 255, 0.95), inset 0 -4px 8px rgba(255, 148, 198, 0.28)'
          }}
        >
          {/* Bubble specular highlight */}
          <span
            className="pointer-events-none absolute top-1.5 left-2.5 h-3 w-4 rounded-full bg-white/80 blur-[0.5px] -rotate-25"
            aria-hidden="true"
          />
          {content}
        </button>
      </div>
    );
  };

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden px-4 py-7 sm:px-6 sm:py-9 animate-fade-in-soft"
      style={{
        background:
          'radial-gradient(circle at 15% 15%, rgba(255, 255, 255, 0.92) 0%, transparent 45%), radial-gradient(circle at 86% 24%, rgba(190, 230, 255, 0.72) 0%, transparent 48%), radial-gradient(circle at 50% 88%, rgba(255, 186, 221, 0.78) 0%, transparent 55%), linear-gradient(155deg, #ffd6e9 0%, #fff7fb 46%, #d9efff 100%)'
      }}
    >
      <AmbientMagicCanvas mode="romantic" />

      {/* Header */}
      <header className="relative z-20 mt-6 flex max-w-2xl flex-col items-center text-center animate-fade-in-up sm:mt-3">
        <h1
          className="font-display text-3xl font-bold text-[#9e1f59] sm:text-4xl md:text-5xl"
          style={{
            textShadow: '0 2px 16px rgba(255, 255, 255, 0.95), 0 0 28px rgba(255, 140, 194, 0.42)'
          }}
        >
          Welcome to My Secret Garden, Abi! 🌸💗
        </h1>
        <p className="font-hand mt-3 max-w-xl text-xl leading-relaxed text-[#7c2b52] sm:text-2xl">
          Some surprises are too special to be opened by everyone. This little world is just for
          you, my love. 🥹💕
        </p>
      </header>

      {/* Main Glass Password Card */}
      <main className="relative z-20 my-5 flex w-full max-w-md flex-col items-center">
        <div className="pink-glass relative w-full rounded-[2rem] px-5 py-6 text-center sm:px-8 sm:py-7 animate-fade-in-up">
          {/* Glowing Flower Corner Decorations */}
          <span className="pointer-events-none absolute -top-4 -left-4 text-3xl drop-shadow-[0_0_12px_rgba(255,140,196,0.9)]">
            🌸
          </span>
          <span className="pointer-events-none absolute -top-4 -right-4 text-3xl drop-shadow-[0_0_12px_rgba(255,140,196,0.9)]">
            💮
          </span>
          <span className="pointer-events-none absolute -bottom-4 -left-3 text-2xl drop-shadow-[0_0_12px_rgba(255,140,196,0.9)]">
            🌺
          </span>
          <span className="pointer-events-none absolute -bottom-4 -right-3 text-2xl drop-shadow-[0_0_12px_rgba(255,140,196,0.9)]">
            🌸
          </span>

          <h2 className="font-display text-lg font-bold text-[#9c1d57] sm:text-xl">
            Unlock Your Little World of Love 🔐
          </h2>

          {/* Masked Password Display Box */}
          <div
            className={`mt-4 rounded-2xl border border-white/90 bg-white/65 px-4 py-3.5 shadow-[inset_0_2px_10px_rgba(255,154,202,0.22)] ${
              isWrong ? 'animate-shake border-rose-400 bg-rose-50/80' : ''
            }`}
          >
            <p className="text-xs font-semibold tracking-wide text-[#a64471] sm:text-sm">
              Enter Your Secret Password 💌
            </p>

            {/* 4 Masked Secret Dots - Never shows digits */}
            <div
              className="mt-3 flex items-center justify-center gap-4"
              aria-label={`${entered.length} of 4 secret digits entered`}
            >
              {[0, 1, 2, 3].map((slot) => {
                const filled = slot < entered.length;
                return (
                  <div
                    key={slot}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-200 sm:h-10 sm:w-10 ${
                      filled
                        ? 'scale-110 border-pink-400 bg-gradient-to-br from-pink-400 to-rose-400 text-white shadow-[0_0_16px_rgba(244,114,182,0.75)]'
                        : 'border-pink-200 bg-white/75 shadow-inner'
                    }`}
                  >
                    {filled && <span className="text-lg leading-none">•</span>}
                  </div>
                );
              })}
            </div>

            {isWrong && (
              <p className="mt-2 text-xs font-semibold text-rose-600 animate-fade-in-soft">
                Not quite that secret, my love — try again 💕
              </p>
            )}
          </div>

          {/* Bubble Number Keypad (0-9 + Clear/Erase) */}
          <div className="mt-5 flex flex-col items-center gap-3">
            {KEYPAD_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex items-center justify-center gap-4 sm:gap-5">
                {row.map((num) =>
                  renderBubbleButton(num, num, () => handleDigitPress(num), `Number ${num}`)
                )}
              </div>
            ))}

            {/* Bottom Row: Clear, 0, Backspace */}
            <div className="flex items-center justify-center gap-4 sm:gap-5">
              {renderBubbleButton(
                'clear',
                <span className="flex flex-col items-center leading-tight">
                  <RotateCcw className="h-3.5 w-3.5 mb-0.5" />
                  <span className="text-[10px]">Clear</span>
                </span>,
                handleClear,
                'Clear password',
                true
              )}
              {renderBubbleButton('0', '0', () => handleDigitPress('0'), 'Number 0')}
              {renderBubbleButton(
                'back',
                <Delete className="h-5 w-5" />,
                handleBackspace,
                'Erase last digit',
                true
              )}
            </div>
          </div>

          {/* Unlocked State & Flower CONTINUE Button */}
          {unlocked && (
            <div className="mt-6 flex flex-col items-center gap-3 animate-fade-in-up">
              <p className="font-hand text-2xl font-bold text-[#a21c58] sm:text-3xl">
                Yayyy! You found the secret, my love! 🥹💖
              </p>
              <FlowerButton
                label="CONTINUE"
                onClick={handleContinueClick}
                disabled={isContinuing || disabled}
                variant="pink"
                size="md"
              />
            </div>
          )}
        </div>
      </main>

      {/* Bottom Animated Romantic Message */}
      <footer className="relative z-20 max-w-xl text-center animate-float-gentle">
        <p className="font-hand text-lg font-semibold text-[#8c2754] sm:text-xl">
          A little secret, a little love, and a whole lot of surprises waiting for you... 🎀💗
        </p>
      </footer>
    </div>
  );
};
