import React, { useRef, useState } from 'react';
import { Film, Pause, Play, RotateCcw } from 'lucide-react';
import { FlowerButton } from '../components/FlowerButton';

interface Page9SecondVideoProps {
  onNext: () => void;
  disabled?: boolean;
}

const VIDEO_SRC = `${import.meta.env.BASE_URL || '/'}assets/video2.mp4`;

export const Page9SecondVideo: React.FC<Page9SecondVideoProps> = ({
  onNext,
  disabled = false
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [hasFinishedOnce, setHasFinishedOnce] = useState(false);
  const [clickedNext, setClickedNext] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    setVideoEnded(false);
    video.currentTime = 0;
    void video.play().catch((playError: unknown) => {
      setPlaybackError('Video playback could not start. Use the play control to try again.');
      console.error('Second video could not be replayed:', playError);
    });
  };

  const handleTogglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    setPlaybackError(null);
    if (video.paused) {
      void video.play().catch((playError: unknown) => {
        setPlaybackError('Video playback could not start. Try pressing Play again.');
        console.error('Second video could not be played:', playError);
      });
    } else {
      video.pause();
    }
  };

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-x-hidden px-4 py-8 text-center text-white sm:px-6 sm:py-10"
      style={{
        background:
          'radial-gradient(circle at 50% 44%, #2a0d1c 0%, #12060c 60%, #070305 100%)'
      }}
    >
      <header className="relative z-10 mt-6 max-w-3xl animate-fade-in-up sm:mt-4">
        <h1
          className="font-display text-2xl font-bold tracking-wide text-pink-100 sm:text-4xl md:text-5xl"
          style={{
            textShadow: '0 0 24px rgba(255, 145, 195, 0.65), 0 2px 10px rgba(0,0,0,0.6)'
          }}
        >
          ONE MORE MEMORY, JUST FOR YOU 💗
        </h1>
      </header>

      <main className="relative z-10 my-5 flex w-full max-w-4xl flex-col items-center">
        <div
          className="relative flex min-h-[220px] w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-pink-200/40 bg-black/80 p-2 sm:min-h-[280px] sm:p-3"
          style={{
            boxShadow:
              '0 0 42px rgba(255, 118, 179, 0.28), 0 20px 55px rgba(0, 0, 0, 0.72)'
          }}
        >
          {hasError ? (
            <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-4 px-5 py-8 text-center">
              <Film className="h-8 w-8 text-pink-200" aria-hidden="true" />
              <div className="max-w-md space-y-2">
                <h2 className="font-display text-lg font-bold text-pink-100 sm:text-xl">
                  Video Couldn&apos;t Load Right Now 🎬
                </h2>
                <p className="text-xs leading-relaxed text-pink-100/80 sm:text-sm">
                  Make sure <code className="text-pink-200">public/assets/video2.mp4</code> is
                  included in the deployed site, then try again.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHasError(false);
                  setIsLoading(true);
                  setRetryKey((key) => key + 1);
                }}
                className="cursor-pointer rounded-full border border-pink-300/60 bg-pink-500/30 px-5 py-2 text-xs font-semibold text-white transition hover:bg-pink-500/50 sm:text-sm"
              >
                Retry Video
              </button>
            </div>
          ) : (
            <>
              {isLoading && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/80">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-pink-300/30 border-t-pink-300" />
                  <p className="text-sm font-medium text-pink-100/85">
                    Preparing your second video... 🎬
                  </p>
                </div>
              )}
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
                onCanPlay={() => setIsLoading(false)}
                onPlaying={() => {
                  setIsLoading(false);
                  setIsPlaying(true);
                }}
                onPause={() => setIsPlaying(false)}
                onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                onWaiting={() => setIsLoading(true)}
                onEnded={() => {
                  setVideoEnded(true);
                  setIsPlaying(false);
                  setHasFinishedOnce(true);
                }}
                onError={() => {
                  setIsLoading(false);
                  setHasError(true);
                }}
                className="max-h-[58dvh] max-w-full rounded-2xl object-contain"
                style={{ width: 'auto' }}
              />
            </>
          )}
        </div>

        {!hasError && !isLoading && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleTogglePlayback}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-pink-200/45 bg-white/12 px-4 py-2 text-xs font-semibold text-pink-50 backdrop-blur-md transition hover:bg-white/22 active:scale-95 sm:text-sm"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{isPlaying ? 'Pause Video' : 'Play Video'}</span>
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
              className="w-32 accent-pink-400"
            />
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
        {playbackError && <p role="status" className="mt-2 text-xs text-pink-100">{playbackError}</p>}

        <p className="font-hand mt-5 max-w-2xl animate-fade-in-up text-xl leading-relaxed text-pink-100/95 sm:text-2xl">
          One more little memory to keep close to your heart. ❤️
        </p>

        <div className="mt-6 flex min-h-[140px] items-center justify-center">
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
            />
          )}
        </div>
      </main>

      <footer className="relative z-10 text-xs text-pink-200/60">
        Page 9 of 10 • A Memory Captured With Love ❤️
      </footer>
    </div>
  );
};
