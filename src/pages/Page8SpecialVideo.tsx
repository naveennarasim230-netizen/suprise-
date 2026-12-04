import React, { useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, RotateCcw } from 'lucide-react';
import { FlowerButton } from '../components/FlowerButton';

interface Page8SpecialVideoProps {
  onNext: () => void;
  disabled?: boolean;
}

const BASE = import.meta.env.BASE_URL || '/';
const VIDEO_SRC = `${BASE}assets/video1.mp4`;

export const Page8SpecialVideo: React.FC<Page8SpecialVideoProps> = ({
  onNext,
  disabled = false
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [hasFinishedOnce, setHasFinishedOnce] = useState<boolean>(false);
  const [videoEnded, setVideoEnded] = useState<boolean>(false);
  const [clickedNext, setClickedNext] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    setHasError(false);
    setIsLoading(true);

    // Detect a missing asset or SPA HTML fallback before showing an empty video player.
    const checkVideoAsset = async () => {
      try {
        const res = await fetch(VIDEO_SRC, { method: 'HEAD' });
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || ct.includes('text/html')) {
          if (!cancelled) {
            setIsLoading(false);
            setHasError(true);
          }
        }
      } catch {
        // The video element reports network errors if the asset cannot be fetched.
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
  }, []);

  const handleReplay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    setVideoEnded(false);
    vid.currentTime = 0;
    void vid.play().catch((playError: unknown) => {
      setPlaybackError('Video playback could not start. Use the play control to try again.');
      console.error('First video could not be replayed:', playError);
    });
  };

  const handleTogglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    setPlaybackError(null);
    if (video.paused) {
      void video.play().catch((playError: unknown) => {
        setPlaybackError('Video playback could not start. Try pressing Play again.');
        console.error('First video could not be played:', playError);
      });
    } else {
      video.pause();
    }
  };

  const handleRetry = () => {
    setHasError(false);
    setIsLoading(true);
    setRetryKey((key) => key + 1);
  };

  const handleVideoError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  return (
    <div
      className="relative h-dvh min-h-dvh w-full overflow-hidden bg-[#070305] text-center text-white"
      style={{
        background:
          'radial-gradient(circle at 50% 44%, #2a0d1c 0%, #12060c 60%, #070305 100%)'
      }}
    >
      {/* Top Heading */}
      <header className="absolute top-4 left-4 right-4 z-20 mx-auto max-w-3xl animate-fade-in-up sm:top-6">
        <h1
          className="font-display text-2xl font-bold tracking-wide text-pink-100 sm:text-4xl md:text-5xl"
          style={{
            textShadow: '0 0 24px rgba(255, 145, 195, 0.65), 0 2px 10px rgba(0,0,0,0.6)'
          }}
        >
          A LITTLE SOMETHING JUST FOR YOU, ABI 🥹💗
        </h1>
        <p className="mt-1 text-xs text-pink-200/75">
          Page 8 of 10 • A Memory Captured With Love ❤️
        </p>
      </header>

      {/* Center Cinematic Video Player */}
      <main className="absolute inset-0 z-10 h-full w-full">
        <div
          className="absolute inset-0 flex h-full w-full items-center justify-center overflow-hidden bg-black"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, #2a0d1c 0%, #12060c 60%, #070305 100%)'
          }}
        >
          {/* Loading Indicator */}
          {isLoading && !hasError && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/65">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-pink-300/30 border-t-pink-300" />
              <p className="text-sm font-medium text-pink-100/85">
                Preparing your special video, Abi... 🎬💗
              </p>
            </div>
          )}

          {/* Friendly Error & Retry UI */}
          {hasError ? (
            <div className="relative z-20 flex min-h-[260px] w-[min(90vw,34rem)] flex-col items-center justify-center gap-4 rounded-3xl border border-pink-200/30 bg-black/80 px-5 py-8 text-center backdrop-blur-md">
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
                    public/assets/video1.mp4
                  </code>{' '}
                  is included in the deployed site, then try again:
                </p>
              </div>
              <button
                type="button"
                onClick={handleRetry}
                className="cursor-pointer rounded-full border border-pink-300/60 bg-pink-500/30 px-5 py-2 text-xs font-semibold text-white transition hover:bg-pink-500/50 sm:text-sm"
              >
                Retry Video
              </button>
            </div>
          ) : (
            <video
              ref={videoRef}
              key={retryKey}
              src={VIDEO_SRC}
              autoPlay
              muted
              playsInline
              controls={false}
              preload="metadata"
              onLoadedMetadata={(event) => {
                setDuration(event.currentTarget.duration || 0);
                setIsLoading(false);
              }}
              onLoadedData={() => setIsLoading(false)}
              onCanPlay={() => setIsLoading(false)}
              onWaiting={() => setIsLoading(true)}
              onPlaying={() => {
                setIsLoading(false);
                setIsPlaying(true);
              }}
              onPause={() => setIsPlaying(false)}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
              onEnded={() => {
                setVideoEnded(true);
                setIsPlaying(false);
                setHasFinishedOnce(true);
              }}
              onError={handleVideoError}
              className={`h-full w-full object-contain ${
                isLoading ? 'hidden' : 'block'
              }`}
            />
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-black/50 via-transparent to-black/65"
          />

          {/* Replay control appears after the video finishes */}
          {!hasError && !isLoading && (
            <div className="absolute right-4 bottom-4 z-20 flex items-center gap-2 rounded-full border border-pink-200/30 bg-black/55 p-2 backdrop-blur-md sm:right-6 sm:bottom-6">
              <button
                type="button"
                onClick={handleTogglePlayback}
                aria-label={isPlaying ? 'Pause video' : 'Play video'}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-pink-500 text-white transition hover:bg-pink-600 active:scale-95"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={currentTime}
                aria-label="Seek video"
                onChange={(event) => {
                  const time = Number(event.target.value);
                  if (videoRef.current) videoRef.current.currentTime = time;
                  setCurrentTime(time);
                }}
                className="w-16 accent-pink-400 sm:w-28"
              />
            </div>
          )}
        </div>

        {/* Message Below Video */}
        <p className="font-body absolute right-4 bottom-[calc(9rem+env(safe-area-inset-bottom))] left-4 z-20 mx-auto max-w-2xl animate-fade-in-up text-base leading-relaxed text-pink-100/95 sm:text-lg">
          Every second of this little surprise was meant to bring a smile to your face. I hope you
          enjoy it as much as I enjoyed creating it for you. ❤️
        </p>

        {playbackError && (
          <p
            role="status"
            className="absolute right-4 bottom-32 z-30 max-w-[70vw] text-right text-xs text-pink-100 sm:right-6 sm:bottom-32"
          >
            {playbackError}
          </p>
        )}

        {videoEnded && (
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay video"
            className="absolute right-4 bottom-20 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-pink-200/45 bg-black/60 text-pink-100 backdrop-blur-md transition hover:bg-pink-500/45 active:scale-95 sm:right-6 sm:bottom-24"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}

        {/* Flower-Shaped NEXT Button — Strictly hidden until video finishes playing once */}
        <div className="absolute top-1/2 right-4 z-20 -translate-y-1/2">
          {hasFinishedOnce && (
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
              className="animate-fade-in-up"
            />
          )}
        </div>
      </main>

    </div>
  );
};
