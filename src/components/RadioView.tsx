import React from 'react';
import { RADIO_CHANNELS } from '../data/catalog';
import { VinylTurntable } from './VinylTurntable';

interface RadioViewProps {
  activeChannelKey: string;
  nowPlayingTitle: string;
  nowPlayingCredit: string;
  nowPlayingUrl: string;
  vinylShortLabel: string;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  onSelectChannel: (key: string) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
}

export const RadioView: React.FC<RadioViewProps> = ({
  activeChannelKey,
  nowPlayingTitle,
  nowPlayingCredit,
  nowPlayingUrl,
  vinylShortLabel,
  isPlaying,
  isMuted,
  volume,
  onSelectChannel,
  onTogglePlay,
  onPrev,
  onNext,
  onVolumeChange,
  onToggleMute,
}) => {
  return (
    <>
      {/* Center Hero: Vintage Vinyl Record Turntable */}
      <main
        className="relative z-10 flex-1 flex items-center justify-center py-gutter-sm md:py-gutter-lg"
        aria-label="Vintage vinyl record player"
      >
        <VinylTurntable isPlaying={isPlaying} labelShortTitle={vinylShortLabel} />
      </main>

      {/* Minimal Floating Bottom Controls & Chips */}
      <footer className="relative z-10 flex flex-col gap-gutter-sm max-w-5xl w-full mx-auto">
        {/* Tap-Friendly Mood & Profession Chips */}
        <section
          aria-label="Moods and profession playlists"
          className="no-scrollbar p-gutter-sm md:px-gutter-md md:py-gutter-sm rounded-full bg-light-surface-container/90 dark:bg-dark-surface-container/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant flex items-center md:flex-wrap md:justify-center gap-gutter-sm overflow-x-auto"
        >
          {RADIO_CHANNELS.map((ch) => {
            const isSelected = activeChannelKey === ch.key;
            return (
              <button
                key={ch.key}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectChannel(ch.key)}
                className={`shrink-0 inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-all duration-state-change ease-state-change active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary md:hover:scale-105'
                    : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-title-md ${
                    isSelected
                      ? ''
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                  aria-hidden="true"
                >
                  {ch.icon}
                </span>
                <span>{ch.chipLabel}</span>
              </button>
            );
          })}
        </section>

        {/* Minimal Floating Transport Dock */}
        <nav
          aria-label="Playback controls"
          className="p-gutter-md md:px-gutter-lg md:py-gutter-md rounded-xl md:rounded-full bg-light-surface-container/90 dark:bg-dark-surface-container/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-sm md:gap-gutter-lg"
        >
          {/* Left/Top: Now Playing Label + Title + Credit Link */}
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex items-center gap-gutter-xs">
              <span
                className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-state-change ${
                  isPlaying
                    ? 'bg-light-primary dark:bg-dark-primary'
                    : 'bg-light-outline dark:bg-dark-outline'
                }`}
                aria-hidden="true"
              />
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                Now Playing
              </span>
            </div>
            <div className="flex items-center justify-between md:justify-start gap-gutter-sm flex-wrap">
              <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                {nowPlayingTitle}
              </span>
              {nowPlayingCredit ? (
                nowPlayingUrl ? (
                  <a
                    href={nowPlayingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary dark:text-dark-primary underline decoration-light-primary dark:decoration-dark-primary underline-offset-4 hover:text-light-on-surface dark:hover:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-sm shrink-0"
                  >
                    <span>{nowPlayingCredit}</span>
                    <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                ) : (
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {nowPlayingCredit}
                  </span>
                )
              ) : null}
            </div>
          </div>

          {/* Mobile Transport + Mute Row / Desktop Center Transport + Right Volume Slider */}
          <div className="flex items-center justify-between md:contents gap-gutter-sm">
            {/* Transport Buttons */}
            <div className="flex items-center gap-gutter-sm md:gap-gutter-md shrink-0">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous track"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest hover:text-light-primary dark:hover:text-dark-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  skip_previous
                </span>
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause stream' : 'Play stream'}
                className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary transition-transform duration-state-change ease-state-change md:hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-on-surface dark:focus-visible:ring-dark-on-surface cursor-pointer"
              >
                <span
                  className="material-symbols-outlined material-symbols-filled text-headline-md"
                  aria-hidden="true"
                >
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
              </button>

              <button
                type="button"
                onClick={onNext}
                aria-label="Next track"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest hover:text-light-primary dark:hover:text-dark-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  skip_next
                </span>
              </button>
            </div>

            {/* Mobile Mute/Volume Quick Toggle */}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant transition-colors duration-state-change ease-state-change active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isMuted ? 'volume_off' : 'volume_up'}
              </span>
            </button>

            {/* Desktop Volume Slider */}
            <label className="hidden md:inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                className="inline-flex items-center justify-center text-light-primary dark:text-dark-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-full"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {isMuted || volume === 0 ? 'volume_off' : 'volume_up'}
                </span>
              </button>
              <span className="sr-only font-label text-label-md">Volume</span>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                step={1}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                aria-label="Volume"
                className="w-28 h-2 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest accent-vinyl-amber cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              />
              <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums w-9 text-right">
                {isMuted ? '0%' : `${volume}%`}
              </span>
            </label>
          </div>
        </nav>
      </footer>
    </>
  );
};
