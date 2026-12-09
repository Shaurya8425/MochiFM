import React, { useMemo, useState } from 'react';
import {
  EXPLORE_CHANNELS,
  EXPLORE_TRACKS,
  type ChannelTrack,
  type CreatorChannel,
  type FocusTrack,
  type LengthFilter,
  type MoodFilter,
  type ProfessionFilter,
} from '../data/catalog';
import { ChannelAvatar, ChannelModal } from './ChannelModal';

interface ExploreViewProps {
  nowPlayingTitle: string;
  nowPlayingCredit: string;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  onPlayTrack: (track: FocusTrack, queue: FocusTrack[]) => void;
  onPlayChannelTrack: (
    track: ChannelTrack,
    channel: CreatorChannel,
    queue: ChannelTrack[]
  ) => void;
  nowPlayingUrl: string;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onSwitchToRadio: () => void;
}

const MOOD_OPTIONS: Array<{ label: string; value: 'all' | MoodFilter }> = [
  { label: 'All', value: 'all' },
  { label: 'Deep Work', value: 'Deep Work' },
  { label: 'Flow State', value: 'Flow State' },
  { label: 'Late Night', value: 'Late Night' },
];

const PROFESSION_OPTIONS: Array<{ label: string; value: 'all' | ProfessionFilter }> = [
  { label: 'Any', value: 'all' },
  { label: 'Software Dev', value: 'Software Dev' },
  { label: 'Design & Art', value: 'Design & Art' },
  { label: 'Writing', value: 'Writing' },
];

const LENGTH_OPTIONS: Array<{ label: string; value: 'all' | LengthFilter }> = [
  { label: 'All', value: 'all' },
  { label: '< 45m', value: 'short' },
  { label: '45m+', value: 'long' },
];

export const ExploreView: React.FC<ExploreViewProps> = ({
  nowPlayingTitle,
  nowPlayingCredit,
  nowPlayingUrl,
  isPlaying,
  isMuted,
  volume,
  onPlayTrack,
  onPlayChannelTrack,
  onTogglePlay,
  onPrev,
  onNext,
  onVolumeChange,
  onToggleMute,
  onSwitchToRadio,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<'all' | MoodFilter>('all');
  const [professionFilter, setProfessionFilter] = useState<'all' | ProfessionFilter>('all');
  const [lengthFilter, setLengthFilter] = useState<'all' | LengthFilter>('all');
  const [modalChannel, setModalChannel] = useState<CreatorChannel | null>(null);

  const isAllActive =
    moodFilter === 'all' && professionFilter === 'all' && lengthFilter === 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setMoodFilter('all');
    setProfessionFilter('all');
    setLengthFilter('all');
  };

  const filteredChannels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EXPLORE_CHANNELS.filter((ch) => {
      const matchMood = moodFilter === 'all' || ch.mood === moodFilter;
      const matchProf = professionFilter === 'all' || ch.profession === professionFilter;
      const matchLen = lengthFilter === 'all' || ch.length === lengthFilter;
      const text = `${ch.name} ${ch.countLabel} ${ch.mood} ${ch.profession} ${ch.tracks
        .map((t) => t.title)
        .join(' ')}`.toLowerCase();
      const matchQuery = !q || text.includes(q);
      return matchMood && matchProf && matchLen && matchQuery;
    });
  }, [searchQuery, moodFilter, professionFilter, lengthFilter]);

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EXPLORE_TRACKS.filter((tr) => {
      const matchMood = moodFilter === 'all' || tr.mood === moodFilter;
      const matchProf = professionFilter === 'all' || tr.profession === professionFilter;
      const matchLen = lengthFilter === 'all' || tr.length === lengthFilter;
      const text = `${tr.title} ${tr.channel} ${tr.mood} ${tr.profession}`.toLowerCase();
      const matchQuery = !q || text.includes(q);
      return matchMood && matchProf && matchLen && matchQuery;
    });
  }, [searchQuery, moodFilter, professionFilter, lengthFilter]);

  const chipClass = (active: boolean) =>
    `shrink-0 inline-flex items-center min-h-[36px] px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
      active
        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
        : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest'
    }`;

  return (
    <>
      <main className="relative z-10 flex flex-col gap-gutter-lg md:gap-section max-w-6xl w-full mx-auto">
        {/* Section 1: Search & Filters */}
        <section
          aria-label="Search and filters"
          className="flex flex-col gap-gutter-sm md:gap-gutter-md md:p-gutter-lg md:rounded-xl md:bg-light-surface-container-low md:dark:bg-dark-surface-container-low md:border md:border-light-outline-variant md:dark:border-dark-outline-variant"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-sm md:gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                <span className="md:hidden">Explore</span>
                <span className="hidden md:inline">Explore Focus Library</span>
              </h1>
              <p className="hidden md:block font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Curated mixes and single tracks for uninterrupted deep work.
              </p>
            </div>

            <label className="relative flex items-center w-full md:max-w-md">
              <span
                className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-4 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search mixes, tracks, or channels..."
                aria-label="Search mixes, tracks, or channels"
                className="w-full min-h-[44px] pl-11 pr-gutter-md py-gutter-sm rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary focus:border-light-primary dark:focus:border-dark-primary"
              />
            </label>
          </div>

          {/* Mobile Single Horizontal Scroll Filter Row */}
          <div
            className="no-scrollbar flex md:hidden items-center gap-gutter-xs overflow-x-auto pb-gutter-xs"
            role="group"
            aria-label="Filter mixes and tracks"
          >
            <button
              type="button"
              aria-pressed={isAllActive}
              onClick={resetFilters}
              className={chipClass(isAllActive)}
            >
              All
            </button>
            {MOOD_OPTIONS.filter((o) => o.value !== 'all').map((opt) => {
              const active = moodFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMoodFilter(active ? 'all' : opt.value)}
                  className={chipClass(active)}
                >
                  {opt.label}
                </button>
              );
            })}
            {PROFESSION_OPTIONS.filter((o) => o.value !== 'all').map((opt) => {
              const active = professionFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setProfessionFilter(active ? 'all' : opt.value)}
                  className={chipClass(active)}
                >
                  {opt.label}
                </button>
              );
            })}
            {LENGTH_OPTIONS.filter((o) => o.value !== 'all').map((opt) => {
              const active = lengthFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLengthFilter(active ? 'all' : opt.value)}
                  className={chipClass(active)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Desktop Grouped Filters: Mood, Profession, Length */}
          <div className="hidden md:flex flex-wrap items-center gap-gutter-md">
            {/* Mood Filters */}
            <div className="flex items-center gap-gutter-xs flex-wrap" role="group" aria-label="Filter by mood">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pr-gutter-xs">
                Mood
              </span>
              {MOOD_OPTIONS.map((opt) => {
                const active = moodFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMoodFilter(opt.value)}
                    className={chipClass(active)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Profession Filters */}
            <div className="flex items-center gap-gutter-xs flex-wrap" role="group" aria-label="Filter by profession">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pr-gutter-xs">
                Profession
              </span>
              {PROFESSION_OPTIONS.map((opt) => {
                const active = professionFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setProfessionFilter(opt.value)}
                    className={chipClass(active)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Length Filters */}
            <div className="flex items-center gap-gutter-xs flex-wrap" role="group" aria-label="Filter by length">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pr-gutter-xs">
                Length
              </span>
              {LENGTH_OPTIONS.map((opt) => {
                const active = lengthFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLengthFilter(opt.value)}
                    className={chipClass(active)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 2: Channels Grid */}
        <section aria-label="Focus Channels" className="flex flex-col gap-gutter-sm md:gap-gutter-md">
          <div className="flex items-baseline justify-between gap-gutter-sm md:gap-gutter-md">
            <h2 className="font-headline text-title-lg md:text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Channels
            </h2>
            <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {filteredChannels.length} {filteredChannels.length === 1 ? 'channel' : 'channels'}
            </span>
          </div>

          {filteredChannels.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 items-stretch gap-gutter-md md:gap-gutter-lg">
              {filteredChannels.map((ch) => (
                <article
                  key={ch.id}
                  tabIndex={0}
                  role="button"
                  onClick={() => setModalChannel(ch)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setModalChannel(ch);
                    }
                  }}
                  className="cursor-pointer h-full text-center flex flex-col items-center gap-gutter-sm md:gap-gutter-md p-gutter-md md:p-gutter-lg rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                >
                  <ChannelAvatar
                    src={ch.avatar}
                    alt={`${ch.name} profile picture`}
                    initials={ch.initials}
                    className="w-20 h-20 md:w-28 md:h-28 rounded-full object-cover border-2 border-light-primary dark:border-dark-primary"
                  />
                  <div className="flex flex-col items-center gap-gutter-xs">
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {ch.name}
                    </h3>
                    <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                      {ch.countLabel}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="p-gutter-lg rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center justify-center gap-gutter-sm text-center">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No channels match the current search and filter selection.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center min-h-[40px] px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
        </section>

        {/* Section 3: Tracks List */}
        <section aria-label="Individual focus tracks" className="flex flex-col gap-gutter-sm md:gap-gutter-md">
          <div className="flex items-baseline justify-between gap-gutter-sm md:gap-gutter-md">
            <h2 className="font-headline text-title-lg md:text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Tracks
            </h2>
            <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {filteredTracks.length} {filteredTracks.length === 1 ? 'track' : 'tracks'}
            </span>
          </div>

          {filteredTracks.length > 0 ? (
            <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
              {filteredTracks.map((tr) => {
                const isCurrentTrack = isPlaying && nowPlayingTitle === tr.title;
                return (
                  <div
                    key={tr.id}
                    className="flex items-center justify-between gap-gutter-sm md:gap-gutter-md p-gutter-sm md:px-gutter-md md:py-gutter-sm"
                  >
                    <div className="flex items-center gap-gutter-sm md:gap-gutter-md min-w-0">
                      <button
                        type="button"
                        onClick={() => onPlayTrack(tr, filteredTracks)}
                        aria-label={`Play ${tr.title}`}
                        className={`inline-flex items-center justify-center w-11 h-11 rounded-full border transition-colors duration-state-change ease-state-change shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
                          isCurrentTrack
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                            : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-primary dark:hover:bg-dark-primary hover:text-light-on-primary dark:hover:text-dark-on-primary'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined material-symbols-filled text-title-lg"
                          aria-hidden="true"
                        >
                          {isCurrentTrack ? 'graphic_eq' : 'play_arrow'}
                        </span>
                      </button>

                      <div className="flex flex-col min-w-0">
                        <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {tr.title}
                        </span>
                        <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {tr.channel}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-gutter-md shrink-0">
                      <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm whitespace-nowrap">
                        {tr.mood}
                      </span>
                      <span className="hidden md:inline font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {tr.duration}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center justify-center gap-gutter-sm text-center">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No tracks match the current filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center min-h-[40px] px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Channel Page Overlay / Sheet */}
      <ChannelModal
        channel={modalChannel}
        nowPlayingTitle={nowPlayingTitle}
        isPlaying={isPlaying}
        onClose={() => setModalChannel(null)}
        onPlayTrack={onPlayChannelTrack}
      />

      {/* Persistent Floating Mini Player */}
      <div className="relative z-20 mt-auto w-full">
        <nav
          aria-label="Persistent mini player"
          className="pointer-events-auto max-w-5xl w-full mx-auto p-gutter-md md:px-gutter-lg md:py-gutter-md rounded-xl md:rounded-full bg-light-surface-container/95 dark:bg-dark-surface-container/95 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm md:gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex flex-col md:flex-row md:items-center md:gap-gutter-sm min-w-0">
              <button
                type="button"
                onClick={onSwitchToRadio}
                aria-label="Open radio turntable view"
                className="flex flex-col gap-gutter-xs min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-sm"
              >
                <span className="flex items-center gap-gutter-xs">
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
                </span>
                <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                  {nowPlayingTitle}
                </span>
              </button>
              {nowPlayingUrl ? (
                <a
                  href={nowPlayingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-sm text-light-primary dark:text-dark-primary underline decoration-light-primary dark:decoration-dark-primary underline-offset-4 hover:text-light-on-surface dark:hover:text-dark-on-surface truncate"
                >
                  {nowPlayingCredit}
                </a>
              ) : null}
            </div>
          </div>

          {/* Controls: Mobile (Play + Mute) / Desktop (Prev + Play + Next + Volume Slider) */}
          <div className="flex items-center gap-gutter-xs md:gap-gutter-md shrink-0">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous track"
              className="hidden md:inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:text-light-primary dark:hover:text-dark-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                skip_previous
              </span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause stream' : 'Play stream'}
              className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary transition-transform duration-state-change ease-state-change md:hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-on-surface dark:focus-visible:ring-dark-on-surface"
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
              className="hidden md:inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:text-light-primary dark:hover:text-dark-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                skip_next
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isMuted ? 'volume_off' : 'volume_up'}
              </span>
            </button>
          </div>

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
            <span className="sr-only">Volume</span>
            <input
              type="range"
              min={0}
              max={100}
              value={isMuted ? 0 : volume}
              step={1}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Volume"
              className="w-24 h-2 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest accent-vinyl-amber cursor-pointer"
            />
            <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums w-9 text-right">
              {isMuted ? '0%' : `${volume}%`}
            </span>
          </label>
        </nav>
      </div>
    </>
  );
};
