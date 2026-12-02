import React from 'react';

interface FlowerButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'pink' | 'white';
  size?: 'md' | 'lg';
  className?: string;
}

export const FlowerButton: React.FC<FlowerButtonProps> = ({
  label,
  onClick,
  disabled = false,
  variant = 'pink',
  size = 'md',
  className = ''
}) => {
  const isWhite = variant === 'white';
  const dim = size === 'lg' ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-28 h-28 sm:w-32 sm:h-32';

  const petals = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-label={label}
      className={`group relative inline-flex items-center justify-center select-none transition-all duration-500 ${dim} ${
        disabled
          ? 'opacity-45 grayscale-[35%] cursor-not-allowed scale-95'
          : 'cursor-pointer animate-flower-pulse hover:scale-110 active:scale-95'
      } ${className}`}
    >
      {/* Ambient Sparkles orbiting around the flower */}
      {!disabled && (
        <div className="pointer-events-none absolute -inset-4">
          <span
            className="absolute top-1 left-3 text-sm sm:text-base"
            style={{ animation: 'sparkleOrbit 2.1s ease-in-out infinite' }}
          >
            ✨
          </span>
          <span
            className="absolute top-2 right-1 text-xs sm:text-sm"
            style={{ animation: 'sparkleOrbit 2.6s ease-in-out infinite 0.5s' }}
          >
            🌸
          </span>
          <span
            className="absolute bottom-2 left-1 text-xs sm:text-sm"
            style={{ animation: 'sparkleOrbit 2.4s ease-in-out infinite 1s' }}
          >
            ✨
          </span>
          <span
            className="absolute bottom-1 right-3 text-sm sm:text-base"
            style={{ animation: 'sparkleOrbit 2.2s ease-in-out infinite 0.3s' }}
          >
            💗
          </span>
        </div>
      )}

      {/* Outer Soft Glow Aura */}
      <span
        className={`pointer-events-none absolute inset-2 rounded-full blur-xl transition-opacity duration-500 ${
          disabled ? 'opacity-20' : 'opacity-80 group-hover:opacity-100'
        }`}
        style={{
          background: isWhite
            ? 'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.12) 70%)'
            : 'radial-gradient(circle, rgba(255,140,196,0.88) 0%, rgba(255,192,223,0.15) 75%)'
        }}
      />

      {/* Flower Petals SVG */}
      <svg
        viewBox="0 0 200 200"
        className={`h-full w-full drop-shadow-lg ${
          disabled ? '' : 'transition-transform duration-700 group-hover:rotate-12'
        }`}
      >
        <defs>
          <radialGradient id={`petalGrad-${variant}`} cx="50%" cy="35%" r="65%">
            {isWhite ? (
              <>
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="65%" stopColor="#f5f5ff" />
                <stop offset="100%" stopColor="#dcdcf0" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#fff0f6" />
                <stop offset="48%" stopColor="#ff9ecb" />
                <stop offset="100%" stopColor="#f85c9e" />
              </>
            )}
          </radialGradient>

          <radialGradient id={`centerGrad-${variant}`} cx="45%" cy="40%" r="60%">
            {isWhite ? (
              <>
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="70%" stopColor="#eef2ff" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#fff9fb" />
                <stop offset="45%" stopColor="#ffcae2" />
                <stop offset="100%" stopColor="#ff68aa" />
              </>
            )}
          </radialGradient>
        </defs>

        {/* Back layer petals rotated 22.5deg */}
        <g transform="rotate(22.5 100 100)">
          {petals.map((angle) => (
            <ellipse
              key={`back-${angle}`}
              cx="100"
              cy="42"
              rx="25"
              ry="38"
              fill={`url(#petalGrad-${variant})`}
              opacity="0.78"
              transform={`rotate(${angle} 100 100)`}
            />
          ))}
        </g>

        {/* Front layer petals */}
        <g>
          {petals.map((angle) => (
            <ellipse
              key={`front-${angle}`}
              cx="100"
              cy="44"
              rx="24"
              ry="37"
              fill={`url(#petalGrad-${variant})`}
              stroke={isWhite ? 'rgba(255,255,255,0.95)' : 'rgba(255,240,247,0.9)'}
              strokeWidth="1.5"
              transform={`rotate(${angle} 100 100)`}
            />
          ))}
        </g>

        {/* Glowing Center */}
        <circle
          cx="100"
          cy="100"
          r="38"
          fill={`url(#centerGrad-${variant})`}
          stroke={isWhite ? '#ffffff' : '#fff5f9'}
          strokeWidth="2.5"
        />
        <circle
          cx="100"
          cy="100"
          r="32"
          fill="none"
          stroke={isWhite ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.8)'}
          strokeDasharray="3 4"
          strokeWidth="1.5"
        />
      </svg>

      {/* Center Label */}
      <span
        className={`pointer-events-none absolute inset-0 flex items-center justify-center text-center font-bold tracking-wider ${
          label.length > 6 ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm'
        } ${
          isWhite
            ? 'text-slate-900 drop-shadow-[0_1px_4px_rgba(255,255,255,0.9)]'
            : 'text-[#73163e] drop-shadow-[0_1px_6px_rgba(255,255,255,0.95)]'
        }`}
      >
        {label}
      </span>
    </button>
  );
};
