import React, { useEffect, useRef, useState } from 'react';
import { Film, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { FlowerButton } from '../components/FlowerButton';

interface Page8SpecialVideoProps {
  onNext: () => void;
  disabled?: boolean;
  customVideoUrl: string | null;
  onSelectCustomVideo: (url: string) => void;
}

const BASE = import.meta.env.BASE_URL || '/';
const VIDEO_CANDIDATES = [`${BASE}assets/abi-special-video.mp4`, `${BASE}abi-special-video.mp4`];

export const Page8SpecialVideo: React.FC<Page8SpecialVideoProps> = ({
  onNext,
  disabled = false,
  customVideoUrl,
  onSelectCustomVideo
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [candidateIdx, setCandidateIdx] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [hasFinishedOnce, setHasFinishedOnce] = useState<boolean>(false);
  const [videoEnded, setVideoEnded] = useState<boolean>(false);
  const [clickedNext, setClickedNext] = useState<boolean>(false);

  const activeSrc = customVideoUrl || VIDEO_CANDIDATES[candidateIdx];

  useEffect(() => {
    let cancelled = false;
    setHasError(false);
    setIsLoading(true);

    if (customVideoUrl) return;

    // Verify candidate exists and is not an SPA HTML fallback before letting <video> hang
    const checkVideoAsset = async () => {
      try {
        const res = await fetch(VIDEO_CANDIDATES[candidateIdx], { method: 'HEAD' });
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || ct.includes('text/html')) {
          if (!cancelled) {
            if (candidateIdx < VIDEO_CANDIDATES.length - 1) {
              setCandidateIdx((prev) => prev + 1);
            } else {
              setIsLoading(false);
              setHasError(true);
            }
          }
        }
      } catch {
        // Fallback to <video> element error/timeout handling
      }
    };
    void checkVideoAsset();

    const stallTimer = window.setTimeout(() => {
      if (!cancelled) {
        setIsLoading((stillLoading) => {
          if (stillLoading) setHasError(true);
          return false;
        });
      }
    }, 6000);

    return () => {
      cancelled = true;
      window.clearTimeout(stallTimer);
    };
  }, [activeSrc, candidateIdx, customVideoUrl]);

  const handleToggleSound = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const nextMuted = !isMuted;
    vid.muted = nextMuted;
    setIsMuted(nextMuted);
    if (vid.paused && !videoEnded) {
      void vid.play().catch(() => {});
    }
  };

  const handleReplay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    setVideoEnded(false);
    vid.currentTime = 0;
    void vid.play().catch(() => {});
  };

  const handleRetry = () => {
    setHasError(false);
    setIsLoading(true);
    setCandidateIdx(0);
    if (videoRef.current) {
      videoRef.current.load();
    }
  };

  const handleVideoError = () => {
    if (!customVideoUrl && candidateIdx < VIDEO_CANDIDATES.length - 1) {
      setCandidateIdx((prev) => prev + 1);
      return;
    }
    setIsLoading(false);
    setHasError(true);
  };

  const handleLocalVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onSelectCustomVideo(url);
  };

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-x-hidden px-4 py-8 text-center text-white sm:px-6 sm:py-10"
      style={{
        background:
          'radial-gradient(circle at 50% 44%, #2a0d1c 0%, #12060c 60%, #070305 100%)'
      }}
    >
      {/* Top Heading */}
      <header className="relative z-10 mt-6 max-w-3xl animate-fade-in-up sm:mt-4">
        <h1
          className="font-display text-2xl font-bold tracking-wide text-pink-100 sm:text-4xl md:text-5xl"
          style={{
            textShadow: '0 0 24px rgba(255, 145, 195, 0.65), 0 2px 10px rgba(0,0,0,0.6)'
          }}
        >
          A LITTLE SOMETHING JUST FOR YOU, ABI 🥹💗
        </h1>
      </header>

      {/* Center Cinematic Video Player */}
      <main className="relative z-10 my-5 flex w-full max-w-3xl flex-col items-center">
        <div
          className="relative flex w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-pink-200/40 bg-black/80 p-2 sm:p-3"
          style={{
            boxShadow:
              '0 0 42px rgba(255, 118, 179, 0.28), 0 20px 55px rgba(0, 0, 0, 0.72)'
          }}
        >
          {/* Loading Indicator */}
          {isLoading && !hasError && (
            <div className="flex min-h-[240px] w-full flex-col items-center justify-center gap-3 py-10">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-pink-300/30 border-t-pink-300" />
              <p className="text-sm font-medium text-pink-100/85">
                Preparing your special video, Abi... 🎬💗
              </p>
            </div>
          )}

          {/* Friendly Error & Retry UI */}
          {hasError ? (
            <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-4 px-5 py-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-pink-500/20 text-pink-200">
                <Film className="h-7 w-7" />
              </div>
              <div className="max-w-md space-y-2">
                <h2 className="font-display text-lg font-bold text-pink-100 sm:text-xl">
                  Video Couldn&apos;t Load Right Now 🎬
                </h2>
                <p className="text-xs leading-relaxed text-pink-100/80 sm:text-sm">
                  Make sure{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-pink-200">
                    public/assets/abi-special-video.mp4
                  </code>{' '}
                  is attached, or click retry / select a local video to preview:
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="cursor-pointer rounded-full border border-pink-300/60 bg-pink-500/30 px-5 py-2 text-xs font-semibold text-white transition hover:bg-pink-500/50 sm:text-sm"
                >
                  Retry Video
                </button>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 px-5 py-2 text-xs font-bold text-white shadow-lg transition hover:scale-105 sm:text-sm">
                  <Film className="h-4 w-4" />
                  <span>Select abi-special-video.mp4</span>
                  <input
                    type="file"
                    accept="video/mp4,video/*"
                    onChange={handleLocalVideoSelect}
                    className="hidden"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (clickedNext || disabled) return;
                  setClickedNext(true);
                  onNext();
                }}
                disabled={clickedNext || disabled}
                className="mt-1 cursor-pointer text-xs font-medium text-pink-200/75 underline underline-offset-4 transition hover:text-white"
              >
                Continue to final letter →
              </button>
            </div>
          ) : (
            <video
              ref={videoRef}
              key={activeSrc}
              src={activeSrc}
              autoPlay
              muted={isMuted}
              playsInline
              controls={false}
              preload="metadata"
              onLoadedData={() => setIsLoading(false)}
              onCanPlay={() => setIsLoading(false)}
              onWaiting={() => setIsLoading(true)}
              onPlaying={() => setIsLoading(false)}
              onEnded={() => {
                setVideoEnded(true);
                setHasFinishedOnce(true);
              }}
              onError={handleVideoError}
              className={`max-h-[56dvh] w-auto max-w-full rounded-2xl object-contain ${
                isLoading ? 'hidden' : 'block'
              }`}
            />
          )}

          {/* Video Controls Bar (Sound Toggle + Replay when finished) */}
          {!hasError && !isLoading && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 pb-1">
              <button
                type="button"
                onClick={handleToggleSound}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-pink-200/45 bg-white/12 px-4 py-2 text-xs font-semibold text-pink-50 backdrop-blur-md transition hover:bg-white/22 active:scale-95 sm:text-sm"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="h-4 w-4 text-pink-300" />
                    <span>Sound Off — Tap to Unmute</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4 text-pink-300" />
                    <span>Sound On</span>
                  </>
                )}
              </button>

              {videoEnded && (
                <button
                  type="button"
                  onClick={handleReplay}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-pink-300/60 bg-pink-500/30 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-pink-500/45 active:scale-95 animate-fade-in-soft sm:text-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Replay Video</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Message Below Video */}
        <p className="font-hand mt-5 max-w-2xl animate-fade-in-up text-xl leading-relaxed text-pink-100/95 sm:text-2xl">
          Every second of this little surprise was meant to bring a smile to your face. I hope you
          enjoy it as much as I enjoyed creating it for you. ❤️
        </p>

        {/* Flower-Shaped NEXT Button — Strictly hidden until video finishes playing once */}
        <div className="mt-6 flex min-h-[140px] items-center justify-center">
          {hasFinishedOnce && (
            <div className="flex flex-col items-center gap-2 animate-fade-in-up">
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
      </main>

      <footer className="relative z-10 text-xs text-pink-200/60">
        Page 8 of 9 • A Memory Captured With Love ❤️
      </footer>
    </div>
  );
};
