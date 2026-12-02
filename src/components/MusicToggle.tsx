import React from 'react';
import { Music, VolumeX } from 'lucide-react';

interface MusicToggleProps {
  isPlaying: boolean;
  onToggle: () => void;
  darkTheme?: boolean;
}

export const MusicToggle: React.FC<MusicToggleProps> = ({
  isPlaying,
  onToggle,
  darkTheme = false
}) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
      className={`fixed top-4 right-4 z-40 flex items-center gap-2 rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer active:scale-95 ${
        darkTheme
          ? 'bg-white/12 text-white border border-white/25 backdrop-blur-md shadow-[0_0_20px_rgba(255,255,255,0.18)] hover:bg-white/20'
          : 'bg-white/75 text-[#8c2754] border border-pink-200/90 backdrop-blur-md shadow-[0_6px_24px_rgba(236,104,162,0.28)] hover:bg-white/95'
      }`}
    >
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full ${
          isPlaying
            ? 'bg-gradient-to-tr from-pink-400 to-rose-300 text-white animate-pulse'
            : darkTheme
              ? 'bg-white/15 text-white/80'
              : 'bg-pink-100 text-pink-500'
        }`}
      >
        {isPlaying ? <Music className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
      </span>
      <span className="tracking-wide">{isPlaying ? 'Music On 🎵' : 'Music Off'}</span>
    </button>
  );
};
