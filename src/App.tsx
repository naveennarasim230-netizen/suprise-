import { Component, ReactNode, Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { FlowerTransition } from './components/FlowerTransition';
import { MusicToggle } from './components/MusicToggle';
import { ParticleTransition } from './components/ParticleTransition';
import { Page1Welcome } from './pages/Page1Welcome';
import { Page2SecretGarden } from './pages/Page2SecretGarden';
import { PageNumber } from './types';

const Page3HeartArrowReveal = lazy(() =>
  import('./pages/Page3HeartArrowReveal').then((m) => ({ default: m.Page3HeartArrowReveal }))
);
const Page4FeelingTree = lazy(() =>
  import('./pages/Page4FeelingTree').then((m) => ({ default: m.Page4FeelingTree }))
);
const Page5Balloons = lazy(() =>
  import('./pages/Page5Balloons').then((m) => ({ default: m.Page5Balloons }))
);
const Page6CakeMagic = lazy(() =>
  import('./pages/Page6CakeMagic').then((m) => ({ default: m.Page6CakeMagic }))
);
const Page7ParticlePortrait = lazy(() =>
  import('./pages/Page7ParticlePortrait').then((m) => ({ default: m.Page7ParticlePortrait }))
);
const Page8SpecialVideo = lazy(() =>
  import('./pages/Page8SpecialVideo').then((m) => ({ default: m.Page8SpecialVideo }))
);
const Page9SecondVideo = lazy(() =>
  import('./pages/Page9SecondVideo').then((m) => ({ default: m.Page9SecondVideo }))
);
const Page10FinalLetter = lazy(() =>
  import('./pages/Page10FinalLetter').then((m) => ({ default: m.Page10FinalLetter }))
);

interface ErrorBoundaryState {
  hasError: boolean;
}

class SafeErrorBoundary extends Component<{ children: ReactNode; onRecover: () => void }, ErrorBoundaryState> {
  constructor(props: { children: ReactNode; onRecover: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Page render error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#ffd6e8] px-6 text-center text-[#8a194f]">
          <p className="font-display text-2xl font-bold">Let&apos;s refresh this magical moment ✨</p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onRecover();
            }}
            className="mt-4 cursor-pointer rounded-full bg-pink-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg"
          >
            Return to Start 🌸
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const [currentPage, setCurrentPage] = useState<PageNumber>(1);
  const [cycleKey, setCycleKey] = useState<number>(1);
  const [countdownStarted, setCountdownStarted] = useState<boolean>(false);

  // Local portrait preview URL until the selected image is saved into public/assets/
  const [customPortraitUrl, setCustomPortraitUrl] = useState<string | null>(null);

  const handleCountdownStart = useCallback(() => {
    setCountdownStarted(true);
  }, []);

  // Proactively preload the next page module so transitions are instantaneous
  useEffect(() => {
    if (currentPage === 1) void import('./pages/Page3HeartArrowReveal');
    else if (currentPage === 2) void import('./pages/Page3HeartArrowReveal');
    else if (currentPage === 3) void import('./pages/Page4FeelingTree');
    else if (currentPage === 4) void import('./pages/Page5Balloons');
    else if (currentPage === 5) void import('./pages/Page6CakeMagic');
    else if (currentPage === 6) {
      void import('./pages/Page7ParticlePortrait');
      // Preload Abi's portrait cleanly on Page 6 before Page 7 mounts
      const base = import.meta.env.BASE_URL || './';
      const img = new Image();
      img.src = `${base}assets/abi-portrait.png`;
    }
    else if (currentPage === 7) void import('./pages/Page8SpecialVideo');
    else if (currentPage === 8) void import('./pages/Page9SecondVideo');
    else if (currentPage === 9) void import('./pages/Page10FinalLetter');
  }, [currentPage]);

  // Transition overlays
  const [flowerTarget, setFlowerTarget] = useState<PageNumber | null>(null);
  const [particleTransition, setParticleTransition] = useState<{
    target: PageNumber;
    palette: 'white' | 'gold-pink' | 'dream';
    bg: string;
  } | null>(null);

  const isTransitioning = flowerTarget !== null || particleTransition !== null;

  const triggerFlowerTransitionTo = useCallback(
    (target: PageNumber) => {
      if (flowerTarget !== null || particleTransition !== null) return;
      setFlowerTarget(target);
    },
    [flowerTarget, particleTransition]
  );

  const triggerParticleTransitionTo = useCallback(
    (target: PageNumber, palette: 'white' | 'gold-pink' | 'dream', bg: string) => {
      if (flowerTarget !== null || particleTransition !== null) return;
      setParticleTransition({ target, palette, bg });
    },
    [flowerTarget, particleTransition]
  );

  const handleRestartToPage1 = useCallback(() => {
    setFlowerTarget(null);
    setParticleTransition(null);
    setCycleKey((k) => k + 1);
    setCurrentPage(1);
  }, []);

  const isDarkThemePage =
    currentPage === 3 ||
    currentPage === 4 ||
    currentPage === 6 ||
    currentPage === 7 ||
    currentPage === 8 ||
    currentPage === 9;

  const fallbackBg = isDarkThemePage ? '#0d060c' : '#ffd6e8';

  return (
    <SafeErrorBoundary onRecover={handleRestartToPage1}>
      <div
        className="relative min-h-dvh w-full overflow-x-hidden"
        style={{ backgroundColor: fallbackBg }}
      >
        <MusicToggle countdownStarted={countdownStarted} darkTheme={isDarkThemePage} />

        {/* 10-page connected flow: 1 -> ... -> 10 -> 1 */}
        <Suspense
          fallback={
            <div
              className="flex min-h-dvh w-full items-center justify-center"
              style={{ backgroundColor: fallbackBg }}
            />
          }
        >
          {currentPage === 1 && (
            <Page1Welcome
              key={`page1-${cycleKey}`}
              disabled={isTransitioning}
              onCountdownStart={handleCountdownStart}
              onNext={() => triggerFlowerTransitionTo(2)}
            />
          )}

          {currentPage === 2 && (
            <Page2SecretGarden
              disabled={isTransitioning}
              onContinue={() => triggerParticleTransitionTo(3, 'white', '#0d060c')}
            />
          )}

          {currentPage === 3 && (
            <Page3HeartArrowReveal
              onComplete={() => {
                setCurrentPage(4);
              }}
            />
          )}

          {currentPage === 4 && (
            <Page4FeelingTree
              disabled={isTransitioning}
              onNext={() => triggerParticleTransitionTo(5, 'dream', '#ffd6e9')}
            />
          )}

          {currentPage === 5 && (
            <Page5Balloons
              disabled={isTransitioning}
              onNext={() => triggerParticleTransitionTo(6, 'white', '#fdfcfb')}
            />
          )}

          {currentPage === 6 && (
            <Page6CakeMagic
              disabled={isTransitioning}
              onNext={() => triggerParticleTransitionTo(7, 'gold-pink', '#000000')}
            />
          )}

          {currentPage === 7 && (
            <Page7ParticlePortrait
              disabled={isTransitioning}
              onNext={() => triggerParticleTransitionTo(8, 'white', '#0a0408')}
              customPortraitUrl={customPortraitUrl}
              onSelectCustomPortrait={setCustomPortraitUrl}
            />
          )}

          {currentPage === 8 && (
            <Page8SpecialVideo
              disabled={isTransitioning}
              onNext={() => triggerFlowerTransitionTo(9)}
            />
          )}

          {currentPage === 9 && (
            <Page9SecondVideo
              disabled={isTransitioning}
              onNext={() => triggerFlowerTransitionTo(10)}
            />
          )}

          {currentPage === 10 && (
            <Page10FinalLetter onRestartToPage1={handleRestartToPage1} />
          )}
        </Suspense>

        {/* 2-second 3-flower full-screen transitions */}
        <FlowerTransition
          active={flowerTarget !== null}
          onCovered={() => {
            if (flowerTarget !== null) {
              setCurrentPage(flowerTarget);
            }
          }}
          onComplete={() => {
            setFlowerTarget(null);
          }}
        />

        {/* Cinematic Particle Transitions */}
        <ParticleTransition
          active={particleTransition !== null}
          palette={particleTransition?.palette ?? 'gold-pink'}
          targetBg={particleTransition?.bg ?? '#000000'}
          onCovered={() => {
            if (particleTransition) {
              setCurrentPage(particleTransition.target);
            }
          }}
          onComplete={() => {
            setParticleTransition(null);
          }}
        />
      </div>
    </SafeErrorBoundary>
  );
}

export default App;
