import React from 'react';
import { RADIO_CHANNELS } from '../data/radio-channels';
import { VinylTurntable } from './VinylTurntable';

interface RadioViewProps {
  activeChannelKey: string | null;
  vinylShortLabel: string;
  isPlaying: boolean;
  emptyMessage: string | null;
  onSelectChannel: (key: string) => void;
}

export const RadioView: React.FC<RadioViewProps> = ({
  activeChannelKey,
  vinylShortLabel,
  isPlaying,
  emptyMessage,
  onSelectChannel,
}) => {
  return (
    <>
      <main
        className="relative z-10 order-1 flex aspect-square w-full max-w-[360px] min-w-0 items-center justify-center overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container/90 p-gutter-sm dark:border-dark-outline-variant dark:bg-dark-surface-container/90 lg:min-w-[320px] lg:max-w-none lg:flex-[0_1_328px] xl:flex-[0_1_340px]"
        aria-label="Vintage vinyl record player"
      >
        <VinylTurntable isPlaying={isPlaying} labelShortTitle={vinylShortLabel} />
      </main>

      <footer className="relative z-10 order-3 flex w-full max-w-5xl flex-col gap-gutter-sm mx-auto">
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
        {emptyMessage && (
          <p
            role="status"
            className="flex items-center justify-center gap-gutter-xs rounded-lg border border-light-outline-variant bg-light-surface-container-high px-gutter-md py-gutter-sm text-center font-label text-label-md text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              info
            </span>
            {emptyMessage}
          </p>
        )}
      </footer>
    </>
  );
};
