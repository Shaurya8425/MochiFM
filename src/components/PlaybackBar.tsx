import React from 'react';
import { PlaybackProgress } from './PlaybackProgress';

interface PlaybackBarProps {
  nowPlayingTitle: string;
  nowPlayingCredit: string;
  nowPlayingUrl: string;
  notice: string | null;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  canPlay: boolean;
  onSeek: (seconds: number) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
}

export const PlaybackBar: React.FC<PlaybackBarProps> = ({
  nowPlayingTitle,
  nowPlayingCredit,
  nowPlayingUrl,
  notice,
  isPlaying,
  isMuted,
  volume,
  currentTime,
  duration,
  canPlay,
  onSeek,
  onTogglePlay,
  onPrev,
  onNext,
  onVolumeChange,
  onToggleMute,
}) => (
  <div className="fixed inset-x-0 bottom-0 z-30 w-full px-gutter-md pb-gutter-md md:px-gutter-xl md:pb-gutter-xl">
    <nav
      aria-label="Playback controls"
      className="pointer-events-auto flex w-full max-w-5xl flex-col gap-gutter-sm rounded-xl border border-light-outline-variant bg-light-surface-container/95 p-gutter-md backdrop-blur-md dark:border-dark-outline-variant dark:bg-dark-surface-container/95 md:mx-auto md:flex-row md:items-center md:justify-between md:gap-gutter-lg md:rounded-full md:px-gutter-lg md:py-gutter-md"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
        <div className="flex items-center gap-gutter-xs">
          <span
            className={`h-2 w-2 shrink-0 rounded-full transition-colors duration-state-change ${
              isPlaying
                ? 'bg-light-primary dark:bg-dark-primary'
                : 'bg-light-outline dark:bg-dark-outline'
            }`}
            aria-hidden="true"
          />
          <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Now Playing
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-gutter-sm">
          <span className="truncate font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            {nowPlayingTitle}
          </span>
          {nowPlayingUrl ? (
            <a
              href={nowPlayingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 truncate font-label text-label-sm text-light-primary underline decoration-light-primary underline-offset-4 hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:text-dark-primary dark:decoration-dark-primary dark:hover:text-dark-on-surface dark:focus-visible:ring-dark-primary"
            >
              {nowPlayingCredit}
            </a>
          ) : nowPlayingCredit ? (
            <span className="shrink-0 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {nowPlayingCredit}
            </span>
          ) : null}
        </div>
        {notice && (
          <p
            role="status"
            className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            {notice}
          </p>
        )}
        <PlaybackProgress currentTime={currentTime} duration={duration} onSeek={onSeek} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-gutter-sm md:flex-nowrap">
        <div className="flex items-center gap-gutter-xs md:gap-gutter-sm">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous track"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-high text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-highest hover:text-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface dark:hover:bg-dark-surface-container-highest dark:hover:text-dark-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              skip_previous
            </span>
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={!canPlay}
            aria-label={isPlaying ? 'Pause stream' : 'Play stream'}
            className="inline-flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-light-primary text-light-on-primary transition-transform duration-state-change ease-state-change hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-on-surface disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 disabled:active:scale-100 dark:bg-dark-primary dark:text-dark-on-primary dark:focus-visible:ring-dark-on-surface"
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
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-high text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-highest hover:text-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface dark:hover:bg-dark-surface-container-highest dark:hover:text-dark-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              skip_next
            </span>
          </button>
        </div>

        <div className="flex min-w-[8rem] flex-1 items-center gap-gutter-sm rounded-full border border-light-outline-variant bg-light-surface-container-high px-gutter-sm py-gutter-xs dark:border-dark-outline-variant dark:bg-dark-surface-container-high md:flex-none md:gap-gutter-sm md:px-gutter-md md:py-gutter-sm">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full text-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:text-dark-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {isMuted || volume === 0 ? 'volume_off' : 'volume_up'}
            </span>
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={isMuted ? 0 : volume}
            step={1}
            onChange={(event) => onVolumeChange(Number(event.target.value))}
            aria-label="Volume"
            className="h-2 w-14 min-w-0 flex-1 cursor-pointer accent-vinyl-amber focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary md:w-24"
          />
          <span className="w-8 shrink-0 text-right font-mono text-mono-md tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {isMuted ? '0%' : `${volume}%`}
          </span>
        </div>
      </div>
    </nav>
  </div>
);
