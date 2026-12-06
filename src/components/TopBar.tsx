import React from 'react';

export type AppView = 'radio' | 'explore';

interface TopBarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  isPlaying: boolean;
  bpmLabel: string;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onChangeView,
  isPlaying,
  bpmLabel,
  isDark,
  onToggleTheme,
}) => {
  return (
    <header className="relative z-20 flex items-center justify-between gap-gutter-xs md:gap-gutter-md max-w-6xl w-full mx-auto">
      {/* Brand Pill & Mode Switcher */}
      <div className="flex items-center gap-gutter-xs md:gap-gutter-sm">
        <div className="inline-flex items-center gap-gutter-xs md:gap-gutter-sm px-gutter-sm md:px-gutter-md py-gutter-xs md:py-gutter-sm rounded-full bg-light-surface-container/90 dark:bg-dark-surface-container/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant">
          <span className="inline-flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shrink-0">
            <span
              className="material-symbols-outlined material-symbols-filled text-title-md"
              aria-hidden="true"
            >
              album
            </span>
          </span>
          <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
            MochiFM
          </span>
          <span className="hidden md:inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm whitespace-nowrap">
            Focus Studio
          </span>
        </div>

        <nav
          aria-label="App views"
          className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container/90 dark:bg-dark-surface-container/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <button
            type="button"
            onClick={() => onChangeView('radio')}
            aria-current={activeView === 'radio' ? 'page' : undefined}
            aria-label="Radio mode"
            className={`inline-flex items-center justify-center gap-gutter-xs w-9 h-9 md:w-auto md:h-auto md:px-gutter-md md:py-gutter-xs md:min-h-[36px] rounded-full font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'radio'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              radio
            </span>
            <span className="hidden md:inline">Radio</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('explore')}
            aria-current={activeView === 'explore' ? 'page' : undefined}
            aria-label="Explore mixes and tracks"
            className={`inline-flex items-center justify-center gap-gutter-xs w-9 h-9 md:w-auto md:h-auto md:px-gutter-md md:py-gutter-xs md:min-h-[36px] rounded-full font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'explore'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              explore
            </span>
            <span className="hidden md:inline">Explore</span>
          </button>
        </nav>
      </div>

      {/* Right Status Pill & Theme Toggle */}
      <div className="flex items-center gap-gutter-xs md:gap-gutter-sm shrink-0">
        <div className="inline-flex items-center gap-gutter-xs md:gap-gutter-sm px-gutter-sm md:px-gutter-md py-gutter-xs md:py-gutter-sm rounded-full bg-light-surface-container/90 dark:bg-dark-surface-container/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant">
          <span
            className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full shrink-0 transition-colors duration-state-change ${
              isPlaying
                ? 'bg-light-primary dark:bg-dark-primary'
                : 'bg-light-outline dark:bg-dark-outline'
            }`}
            aria-hidden="true"
          />
          <span className="hidden md:inline font-label text-label-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
            {isPlaying ? 'Spinning • 33⅓ RPM' : 'Paused • Stopped'}
          </span>
          <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
            {bpmLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest hover:text-light-primary dark:hover:text-dark-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            {isDark ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
      </div>
    </header>
  );
};
