import React from 'react';

interface PlaybackProgressProps {
  currentTime: number;
  duration: number;
  onSeek: (seconds: number) => void;
}

function formatTime(seconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const remainingSeconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  }
  return `${Math.floor(totalSeconds / 60)}:${String(remainingSeconds).padStart(2, '0')}`;
}

export const PlaybackProgress: React.FC<PlaybackProgressProps> = ({
  currentTime,
  duration,
  onSeek,
}) => {
  const safeDuration = Number.isFinite(duration) ? Math.max(0, duration) : 0;
  const safeCurrentTime = Number.isFinite(currentTime)
    ? Math.min(Math.max(0, currentTime), safeDuration)
    : 0;

  return (
    <div
      role="group"
      aria-label="Playback progress"
      className="flex w-full min-w-0 items-center gap-gutter-xs"
    >
      <span className="shrink-0 text-right font-mono text-mono-md tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {formatTime(safeCurrentTime)}
      </span>
      <input
        type="range"
        min={0}
        max={safeDuration || 1}
        value={safeCurrentTime}
        step={1}
        onChange={(event) => onSeek(Number(event.target.value))}
        aria-label="Seek"
        aria-valuetext={`${formatTime(safeCurrentTime)} of ${formatTime(safeDuration)}`}
        disabled={safeDuration <= 0}
        className="h-2 min-w-0 flex-1 cursor-pointer accent-vinyl-amber disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
      />
      <span className="shrink-0 font-mono text-mono-md tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {formatTime(safeDuration)}
      </span>
    </div>
  );
};
