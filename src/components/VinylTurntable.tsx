import React, { useEffect, useRef } from 'react';

interface VinylTurntableProps {
  isPlaying: boolean;
  labelShortTitle: string;
}

export const VinylTurntable: React.FC<VinylTurntableProps> = ({
  isPlaying,
  labelShortTitle,
}) => {
  const discRef = useRef<SVGGElement | null>(null);
  const angleRef = useRef<number>(0);

  useEffect(() => {
    if (!isPlaying) return;

    let rafId = 0;
    let lastTime: number | null = null;

    const tick = (now: number) => {
      if (lastTime !== null) {
        const dt = Math.min(now - lastTime, 100);
        // ~39 deg/sec (~0.65 deg per 16.67ms frame) for realistic 33⅓ RPM feel
        angleRef.current = (angleRef.current + (dt / 1000) * 39) % 360;
      }
      lastTime = now;

      if (discRef.current) {
        discRef.current.setAttribute('transform', `rotate(${angleRef.current.toFixed(3)} 180 180)`);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying]);

  return (
    <div className="relative flex items-center justify-center w-[310px] h-[310px] md:w-[400px] md:h-[400px] rounded-xl bg-light-surface-container-low/90 dark:bg-dark-surface-container-low/80 border border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
      {/* Turntable Platter & Spinning Vinyl Disc */}
      <svg
        viewBox="0 0 360 360"
        className="w-[270px] h-[270px] md:w-[340px] md:h-[340px]"
        role="img"
        aria-label={isPlaying ? 'Spinning vinyl record' : 'Paused vinyl record'}
      >
        <defs>
          <radialGradient id="vinyl-sheen" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1C1A22" />
            <stop offset="65%" stopColor="#0B0A0E" />
            <stop offset="100%" stopColor="#16151B" />
          </radialGradient>
          <linearGradient id="light-wedge" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F3F0EA" stopOpacity="0.09" />
            <stop offset="50%" stopColor="#F3F0EA" stopOpacity="0" />
            <stop offset="100%" stopColor="#F3F0EA" stopOpacity="0.07" />
          </linearGradient>
        </defs>

        {/* Outer Platter Rim */}
        <circle cx="180" cy="180" r="168" fill="#16151B" stroke="#383442" strokeWidth="2" />
        <circle cx="180" cy="180" r="160" fill="url(#vinyl-sheen)" />

        {/* Rotating Vinyl Group */}
        <g ref={discRef}>
          {/* Subtle Vinyl Micro-Grooves */}
          <circle cx="180" cy="180" r="148" fill="none" stroke="#25232D" strokeWidth="1" />
          <circle cx="180" cy="180" r="134" fill="none" stroke="#1C1A22" strokeWidth="1" />
          <circle cx="180" cy="180" r="120" fill="none" stroke="#25232D" strokeWidth="1" />
          <circle cx="180" cy="180" r="106" fill="none" stroke="#1C1A22" strokeWidth="1" />
          <circle cx="180" cy="180" r="92" fill="none" stroke="#25232D" strokeWidth="1" />
          <circle cx="180" cy="180" r="78" fill="none" stroke="#1C1A22" strokeWidth="1" />

          {/* Groove Index Markers */}
          <path
            d="M 180 34 A 146 146 0 0 1 224 41"
            fill="none"
            stroke="#383442"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 180 326 A 146 146 0 0 1 136 319"
            fill="none"
            stroke="#383442"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Vintage Center Paper Label */}
          <circle cx="180" cy="180" r="56" fill="#E8A849" />
          <circle
            cx="180"
            cy="180"
            r="52"
            fill="none"
            stroke="#111015"
            strokeWidth="1"
            strokeOpacity="0.25"
          />
          <text
            x="180"
            y="162"
            textAnchor="middle"
            fill="#111015"
            fontFamily="Nunito, sans-serif"
            fontSize="9"
            fontWeight="800"
            letterSpacing="1.5"
          >
            MOCHIFM
          </text>
          <text
            x="180"
            y="198"
            textAnchor="middle"
            fill="#111015"
            fontFamily="Nunito, sans-serif"
            fontSize="10"
            fontWeight="700"
          >
            {labelShortTitle}
          </text>
          <text
            x="180"
            y="212"
            textAnchor="middle"
            fill="#111015"
            fontFamily="Source Code Pro, monospace"
            fontSize="8"
            fontWeight="500"
            opacity="0.75"
          >
            33⅓ RPM
          </text>

          {/* Center Spindle Hole */}
          <circle cx="180" cy="180" r="7" fill="#111015" stroke="#383442" strokeWidth="1.5" />
        </g>

        {/* Fixed Specular Sheen Overlay */}
        <circle cx="180" cy="180" r="158" fill="url(#light-wedge)" pointerEvents="none" />
      </svg>

      {/* Vintage Tonearm */}
      <svg
        viewBox="0 0 120 280"
        className="absolute right-2 top-4 w-20 h-44 md:right-3 md:top-6 md:w-24 md:h-56 pointer-events-none overflow-visible"
        aria-hidden="true"
      >
        <g
          className="transition-transform duration-surface-enter ease-surface-enter"
          style={{
            transformBox: 'view-box',
            transformOrigin: '84px 36px',
            transform: isPlaying ? 'rotate(0deg)' : 'rotate(-22deg)',
          }}
        >
          <circle cx="84" cy="36" r="18" fill="#25232D" stroke="#7E7A89" strokeWidth="1.5" />
          <circle cx="84" cy="36" r="8" fill="#E8A849" />
          <rect
            x="74"
            y="6"
            width="20"
            height="14"
            rx="4"
            fill="#302D3A"
            stroke="#7E7A89"
            strokeWidth="1"
          />
          <path
            d="M 84 44 L 80 148 L 48 214"
            fill="none"
            stroke="#C4BED0"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="34"
            y="208"
            width="20"
            height="10"
            rx="3"
            transform="rotate(-26 44 213)"
            fill="#E8A849"
          />
        </g>
      </svg>
    </div>
  );
};
