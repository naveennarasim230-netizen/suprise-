import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, SkipForward } from 'lucide-react';

interface MusicToggleProps {
  countdownStarted: boolean;
  darkTheme?: boolean;
}

const BASE = import.meta.env.BASE_URL || '/';
const TRACKS = [
  `${BASE}assets/song1.mp3`,
  `${BASE}assets/song2.mp3`,
  `${BASE}assets/song3.mp3`
];

export const MusicToggle: React.FC<MusicToggleProps> = ({
  countdownStarted,
  darkTheme = false
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoplayAttemptedRef = useRef(false);
  const resumeAfterTrackChangeRef = useRef(false);
  const playRequestRef = useRef(0);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [needsPlayPrompt, setNeedsPlayPrompt] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playCurrentTrack = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    const requestId = ++playRequestRef.current;
    setError(null);
    try {
      await audio.play();
      if (requestId === playRequestRef.current) {
        setIsPlaying(true);
        setNeedsPlayPrompt(false);
      }
    } catch (playError) {
      if (requestId !== playRequestRef.current) return;
      setIsPlaying(false);
      if (playError instanceof DOMException && playError.name === 'NotAllowedError') {
        setNeedsPlayPrompt(true);
        return;
      }
      setError('Music could not be played. Try pressing Play.');
      console.error('Background music could not be played:', playError);
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.load();

    if (resumeAfterTrackChangeRef.current) {
      resumeAfterTrackChangeRef.current = false;
      void playCurrentTrack();
    }
  }, [playCurrentTrack, trackIndex]);

  useEffect(() => {
    if (!countdownStarted || autoplayAttemptedRef.current) return;
    autoplayAttemptedRef.current = true;
    void playCurrentTrack();
  }, [countdownStarted, playCurrentTrack]);

  const handlePause = () => {
    playRequestRef.current += 1;
    resumeAfterTrackChangeRef.current = false;
    audioRef.current?.pause();
    setIsPlaying(false);
    setNeedsPlayPrompt(false);
  };

  const advanceTrack = (resumePlayback: boolean) => {
    const audio = audioRef.current;
    resumeAfterTrackChangeRef.current = resumePlayback;
    audio?.pause();
    if (audio && audio.readyState > 0) audio.currentTime = 0;
    setIsPlaying(false);
    setError(null);
    setTrackIndex((index) => (index + 1) % TRACKS.length);
  };

  return (
    <div
      className={`fixed bottom-4 left-4 z-40 rounded-full border p-1.5 shadow-lg backdrop-blur-xl sm:bottom-6 sm:left-6 ${
        darkTheme
          ? 'border-white/20 bg-[#1a0b14]/85 text-white'
          : 'border-pink-200/90 bg-white/90 text-[#8c2754]'
      }`}
      style={{
        bottom: 'calc(1rem + env(safe-area-inset-bottom))',
        left: 'calc(1rem + env(safe-area-inset-left))'
      }}
    >
      <audio
        ref={audioRef}
        src={TRACKS[trackIndex]}
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => advanceTrack(true)}
        onError={() => {
          setIsPlaying(false);
          setError('A background music file could not be loaded.');
          console.error(`Background music failed to load: ${TRACKS[trackIndex]}`);
        }}
      />
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => void playCurrentTrack()}
          disabled={isPlaying}
          aria-label="Play background music"
          title="Play"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-pink-500 text-white shadow-sm transition hover:bg-pink-600 active:scale-95 disabled:cursor-default disabled:opacity-45 sm:h-12 sm:w-12"
        >
          <Play className="h-5 w-5" fill="currentColor" />
        </button>
        <button
          type="button"
          onClick={handlePause}
          disabled={!isPlaying}
          aria-label="Pause background music"
          title="Pause"
          className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition active:scale-95 disabled:cursor-default disabled:opacity-45 sm:h-12 sm:w-12 ${
            darkTheme ? 'hover:bg-white/15' : 'hover:bg-pink-100'
          }`}
        >
          <Pause className="h-5 w-5" fill="currentColor" />
        </button>
        <button
          type="button"
          onClick={() => advanceTrack(isPlaying)}
          aria-label="Next song"
          title="Next song"
          className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition hover:bg-pink-500/15 active:scale-95 sm:h-12 sm:w-12 ${
            darkTheme ? 'text-white' : 'text-[#8c2754]'
          }`}
        >
          <SkipForward className="h-5 w-5" fill="currentColor" />
        </button>
      </div>
      {(needsPlayPrompt || error) && (
        <p
          role={error ? 'alert' : 'status'}
          className={`absolute bottom-full left-0 mb-2 max-w-56 rounded-xl px-3 py-2 text-xs shadow-lg backdrop-blur-xl ${
            darkTheme
              ? 'border border-white/15 bg-[#1a0b14]/90 text-pink-100'
              : 'border border-pink-200 bg-white/95 text-[#8c2754]'
          }`}
        >
          {error ?? 'Tap Play to enable music.'}
        </p>
      )}
    </div>
  );
};
