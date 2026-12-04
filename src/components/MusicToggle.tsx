import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';

interface MusicToggleProps {
  darkTheme?: boolean;
}

const BASE = import.meta.env.BASE_URL || '/';
const TRACKS = [
  { name: 'Song 1', src: `${BASE}assets/song1.mp3` },
  { name: 'Song 2', src: `${BASE}assets/song2.mp3` },
  { name: 'Song 3', src: `${BASE}assets/song3.mp3` }
];

export const MusicToggle: React.FC<MusicToggleProps> = ({ darkTheme = false }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const resumeAfterTrackChangeRef = useRef(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.load();

    if (resumeAfterTrackChangeRef.current) {
      resumeAfterTrackChangeRef.current = false;
      void audio.play().then(
        () => setIsPlaying(true),
        (playError: unknown) => {
          setIsPlaying(false);
          setError('Music could not be played. Try pressing Play again.');
          console.error('Background music could not be played:', playError);
        }
      );
    }
  }, [trackIndex]);

  const handlePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    setError(null);
    try {
      await audio.play();
      setIsPlaying(true);
    } catch (playError) {
      setIsPlaying(false);
      setError('Music could not be played. Try pressing Play again.');
      console.error('Background music could not be played:', playError);
    }
  };

  const selectTrack = (nextIndex: number) => {
    if (nextIndex === trackIndex) return;
    const audio = audioRef.current;
    resumeAfterTrackChangeRef.current = isPlaying;
    audio?.pause();
    setIsPlaying(false);
    setError(null);
    setTrackIndex(nextIndex);
  };

  const handleMuteToggle = () => {
    const nextMuted = !isMuted;
    if (audioRef.current) audioRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const moveTrack = (offset: number) => {
    selectTrack((trackIndex + offset + TRACKS.length) % TRACKS.length);
  };

  return (
    <div
      className={`fixed top-3 right-3 z-40 w-[min(19rem,calc(100vw-1.5rem))] rounded-2xl border p-3 shadow-xl backdrop-blur-xl sm:top-4 sm:right-4 ${
        darkTheme
          ? 'border-white/20 bg-[#1a0b14]/90 text-white'
          : 'border-pink-200/90 bg-white/90 text-[#8c2754]'
      }`}
    >
      <audio
        ref={audioRef}
        src={TRACKS[trackIndex].src}
        preload="none"
        muted={isMuted}
        onEnded={() => moveTrack(1)}
        onError={() => {
          setIsPlaying(false);
          setError(`${TRACKS[trackIndex].name} could not be loaded.`);
        }}
      />
      <div className="flex items-center justify-between gap-2">
        <label className="flex min-w-0 items-center gap-2 text-xs font-semibold">
          <Music className="h-4 w-4 shrink-0 text-pink-500" aria-hidden="true" />
          <span className="sr-only">Select background music</span>
          <select
            value={trackIndex}
            onChange={(event) => selectTrack(Number(event.target.value))}
            className={`min-w-0 cursor-pointer rounded-lg border px-2 py-1.5 outline-none ${
              darkTheme
                ? 'border-white/20 bg-[#25121d] text-white'
                : 'border-pink-200 bg-white text-[#8c2754]'
            }`}
            aria-label="Select background music"
          >
            {TRACKS.map((track, index) => (
              <option key={track.src} value={index}>
                {track.name}
              </option>
            ))}
          </select>
        </label>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => moveTrack(-1)}
            aria-label="Previous song"
            className="rounded-full p-2 transition hover:bg-pink-500/15"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handlePlayPause}
            aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
            className="rounded-full bg-pink-500 p-2 text-white transition hover:bg-pink-600"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => moveTrack(1)}
            aria-label="Next song"
            className="rounded-full p-2 transition hover:bg-pink-500/15"
          >
            <SkipForward className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleMuteToggle}
            aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
            className="rounded-full p-2 transition hover:bg-pink-500/15"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {error && (
        <p role="status" className="mt-2 text-xs text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
};
