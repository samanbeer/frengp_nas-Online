import React from 'react';
import Snowfall from 'react-snowfall';

const BULB_PALETTE = [
  { color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.7)' }, // warm gold
  { color: '#f87171', glow: 'rgba(248, 113, 113, 0.65)' }, // soft ruby
  { color: '#34d399', glow: 'rgba(52, 211, 153, 0.6)' }, // pine emerald
  { color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.65)' }, // frost ice
];

const BULB_SLOTS = Array.from({ length: 24 }, (_, idx) => {
  const palette = BULB_PALETTE[idx % BULB_PALETTE.length];
  return {
    id: idx,
    color: palette.color,
    glow: palette.glow,
    delay: `${((idx * 0.37) % 2.6).toFixed(2)}s`,
    duration: `${(2.2 + (idx % 4) * 0.4).toFixed(2)}s`,
    mobileHidden: idx % 2 === 1,
  };
});

/**
 * Full-viewport subtle winter glow and falling snow overlay.
 */
export function FestiveEffects({ enabled = true }) {
  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none">
      {/* Subtle winter night ambient glow at top of viewport */}
      <div className="fixed inset-x-0 top-0 h-52 z-10 pointer-events-none festive-ambient-glow" />

      {/* Falling snow overlay (always active when enabled; toggleable via UI button) */}
      <Snowfall
        snowflakeCount={240}
        color="rgba(228, 228, 231, 0.78)"
        radius={[1.0, 3.2]}
        speed={[0.5, 1.6]}
        wind={[0, 0.7]}
        style={{
          position: 'fixed',
          width: '100vw',
          height: '100vh',
          top: 0,
          left: 0,
          zIndex: 40,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}

/**
 * Minimalist scalloped string of softly twinkling Christmas lights.
 */
export function ChristmasLights({ enabled = true, className = '' }) {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-x-clip pb-2.5 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-6 flex items-start justify-between">
        {BULB_SLOTS.map((bulb) => (
          <div
            key={bulb.id}
            className={`flex-1 flex flex-col items-center relative ${
              bulb.mobileHidden ? 'hidden sm:flex' : 'flex'
            }`}
          >
            {/* Delicate scalloped dark wire segment */}
            <svg
              viewBox="0 0 60 10"
              preserveAspectRatio="none"
              className="w-full h-2.5 overflow-visible"
            >
              <path
                d="M 0 0 Q 30 9 60 0"
                fill="none"
                stroke="rgba(63, 63, 70, 0.85)"
                strokeWidth="1"
              />
            </svg>

            {/* Socket + glowing miniature bulb */}
            <div className="-mt-1 flex flex-col items-center">
              <span className="w-1.5 h-1 rounded-t-[2px] bg-zinc-700 border-t border-zinc-600/60" />
              <span
                className="w-2 h-2.5 rounded-b-full rounded-t-[3px] festive-bulb"
                style={{
                  backgroundColor: bulb.color,
                  color: bulb.glow,
                  boxShadow: `0 0 7px ${bulb.glow}, 0 2px 10px ${bulb.glow}`,
                  animationDelay: bulb.delay,
                  animationDuration: bulb.duration,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Tiny crisp Santa hat accent for brand icon badges.
 */
export function SantaHatAccent({ enabled = true, className = '' }) {
  if (!enabled) return null;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
    >
      {/* Red cap body */}
      <path
        d="M4 15.5C5.2 9.5 10.5 5.5 16.5 6.8C18.2 7.2 19.6 8.3 20.5 9.8C17.8 9.2 15.2 10.6 14.8 13.8L4 15.5Z"
        fill="#dc2626"
      />
      {/* Subtle highlight */}
      <path
        d="M7 13.5C8.3 9.7 11.8 7.5 15.5 7.9"
        stroke="#f87171"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.65"
      />
      {/* White fur trim */}
      <rect
        x="2.8"
        y="14.2"
        width="13"
        height="3.4"
        rx="1.7"
        transform="rotate(-8 2.8 14.2)"
        fill="#f4f4f5"
      />
      {/* Pom-pom */}
      <circle cx="20.4" cy="10.2" r="2.1" fill="#f4f4f5" />
    </svg>
  );
}
