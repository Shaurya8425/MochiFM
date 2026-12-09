import React, { useEffect, useState } from 'react';
import type { ChannelTrack, CreatorChannel } from '../data/catalog';

interface ChannelAvatarProps {
  src: string;
  alt: string;
  initials: string;
  className?: string;
}

export const ChannelAvatar: React.FC<ChannelAvatarProps> = ({
  src,
  alt,
  initials,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-headline font-bold ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={112}
      height={112}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

interface ChannelModalProps {
  channel: CreatorChannel | null;
  nowPlayingTitle: string;
  isPlaying: boolean;
  onClose: () => void;
  onPlayTrack: (
    track: ChannelTrack,
    channel: CreatorChannel,
    queue: ChannelTrack[]
  ) => void;
}

export const ChannelModal: React.FC<ChannelModalProps> = ({
  channel,
  nowPlayingTitle,
  isPlaying,
  onClose,
  onPlayTrack,
}) => {
  useEffect(() => {
    if (!channel) return;

    const bodyOverflow = document.body.style.overflow;
    const documentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = documentOverflow;
    };
  }, [channel, onClose]);

  if (!channel) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-channel-name"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-40 flex items-end md:items-center justify-center p-gutter-md md:p-gutter-xl bg-dark-surface/75 backdrop-blur-md"
    >
      <div className="w-full max-w-2xl rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md md:gap-gutter-lg max-h-[88vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-gutter-sm md:gap-gutter-md">
          <div className="flex items-center gap-gutter-md md:gap-gutter-lg">
            <ChannelAvatar
              src={channel.avatar}
              alt={`${channel.name} profile picture`}
              initials={channel.initials}
              className="w-20 h-20 md:w-28 md:h-28 rounded-full object-cover border-2 border-light-primary dark:border-dark-primary shrink-0"
            />
            <div className="flex flex-col gap-gutter-xs">
              <h3
                id="modal-channel-name"
                className="font-headline text-title-lg md:text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                {channel.name}
              </h3>
              <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {channel.countLabel}
              </span>
              <a
                href={channel.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs font-label text-label-sm md:text-label-md text-light-primary dark:text-dark-primary underline decoration-light-primary dark:decoration-dark-primary underline-offset-4 hover:text-light-on-surface dark:hover:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-sm"
              >
                <span>Visit channel on YouTube</span>
                <span className="material-symbols-outlined text-label-sm md:text-label-md" aria-hidden="true">
                  open_in_new
                </span>
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close channel page"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:text-light-primary dark:hover:text-dark-primary shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Tracklist Bar & Play All */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
          <span className="hidden md:inline font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Tracklist
          </span>
          <button
            type="button"
            onClick={() => {
              if (channel.tracks.length > 0) {
                onPlayTrack(channel.tracks[0], channel, channel.tracks);
                onClose();
              }
            }}
            className="w-full md:w-auto inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-transform duration-state-change ease-state-change md:hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span
              className="material-symbols-outlined material-symbols-filled text-title-md"
              aria-hidden="true"
            >
              play_arrow
            </span>
            <span>Play all</span>
          </button>
        </div>

        {/* Tracklist Rows */}
        <div className="flex max-h-[320px] flex-col divide-y divide-light-outline-variant overflow-y-auto overscroll-contain rounded-lg border border-light-outline-variant bg-light-surface-container-low dark:divide-dark-outline-variant dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
          {channel.tracks.map((tr, idx) => {
            const isCurrent = isPlaying && nowPlayingTitle === tr.title;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => onPlayTrack(tr, channel, channel.tracks)}
                className="w-full flex items-center justify-between gap-gutter-sm md:gap-gutter-md px-gutter-md py-gutter-sm min-h-[48px] text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                <span className="flex items-center gap-gutter-sm md:gap-gutter-md min-w-0">
                  <span
                    className={`font-mono text-mono-md tabular-nums shrink-0 ${
                      isCurrent
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span
                    className={`font-headline text-title-md truncate ${
                      isCurrent
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {tr.title}
                  </span>
                </span>
                <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                  {tr.duration}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
