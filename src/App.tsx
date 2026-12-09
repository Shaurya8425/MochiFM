import { useCallback, useEffect, useRef, useState } from 'react';
import { ExploreView } from './components/ExploreView';
import { CreditsView } from './components/CreditsView';
import { NotFoundView } from './components/NotFoundView';
import { PlaybackBar } from './components/PlaybackBar';
import { RadioView } from './components/RadioView';
import { TopBar, type AppView } from './components/TopBar';
import { YouTubePlayer } from './components/YouTubePlayer';
import type {
  ChannelTrack,
  CreatorChannel,
  FocusTrack,
} from './data/catalog';
import { RADIO_CHANNELS } from './data/radio-channels';
import {
  CHANNEL_SUMMARIES,
  getRadioChannelMood,
  loadExploreData,
} from './data/adapter';

const EMPTY_RADIO_MOOD_MESSAGE = 'No tracks yet for this mood';

function isAppHomePath(pathname: string): boolean {
  const basePath = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  return normalizedPath === (basePath || '/') || normalizedPath === `${basePath}/index.html`;
}

function shuffleTracks(tracks: FocusTrack[]): FocusTrack[] {
  const shuffled = [...tracks];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function uniqueTracks(tracks: FocusTrack[]): FocusTrack[] {
  return [...new Map(tracks.map((track) => [track.id, track])).values()];
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('radio');
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('mochifm-theme');
    return saved ? saved === 'dark' : true;
  });

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(72);
  const [playRequested, setPlayRequested] = useState(false);
  const [playIntent, setPlayIntent] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [seekRequest, setSeekRequest] = useState({ id: 0, seconds: 0 });
  const [activeRadioKey, setActiveRadioKey] = useState<string | null>(null);
  const [currentTrack, setCurrentTrack] = useState<FocusTrack | null>(null);
  const [playbackMessage, setPlaybackMessage] = useState<string | null>(null);
  const [playbackNotice, setPlaybackNotice] = useState<string | null>(null);
  const [exploreChannels, setExploreChannels] = useState<CreatorChannel[]>([]);
  const [exploreTracks, setExploreTracks] = useState<FocusTrack[]>([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const queueSourceRef = useRef<FocusTrack[]>([]);
  const queueRef = useRef<FocusTrack[]>([]);
  const queueIndexRef = useRef(-1);
  const currentTrackRef = useRef<FocusTrack | null>(null);
  const failedTrackIdsRef = useRef(new Set<string>());
  const noticeTimerRef = useRef<number | null>(null);
  const catalogLoadPromiseRef = useRef<Promise<{
    channels: CreatorChannel[];
    tracks: FocusTrack[];
  }> | null>(null);
  const tracksByIdRef = useRef(new Map<string, FocusTrack>());
  const radioRequestIdRef = useRef(0);
  const mediaHandlersRef = useRef({
    play: () => {},
    pause: () => {},
    previous: () => {},
    next: () => {},
  });

  const loadCatalog = useCallback(() => {
    if (catalogLoadPromiseRef.current) return catalogLoadPromiseRef.current;
    setCatalogLoading(true);
    setCatalogError(null);
    const request = loadExploreData()
      .then((data) => {
        setExploreChannels(data.channels);
        setExploreTracks(data.tracks);
        tracksByIdRef.current = new Map(data.tracks.map((track) => [track.id, track]));
        setCatalogLoaded(true);
        return data;
      })
      .catch((error: unknown) => {
        catalogLoadPromiseRef.current = null;
        const message =
          error instanceof Error ? error.message : 'Unexpected channel data loading error.';
        setCatalogError(message);
        throw error;
      })
      .finally(() => setCatalogLoading(false));
    catalogLoadPromiseRef.current = request;
    return request;
  }, []);

  const showPlaybackNotice = useCallback((message: string) => {
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    setPlaybackNotice(message);
    noticeTimerRef.current = window.setTimeout(() => {
      setPlaybackNotice(null);
      noticeTimerRef.current = null;
    }, 5000);
  }, []);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('mochifm-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const setRequestedPlayback = useCallback((requested: boolean) => {
    setPlayRequested(requested);
  }, []);

  const requestPlay = useCallback(() => {
    setRequestedPlayback(true);
    setPlayIntent((intent) => intent + 1);
  }, [setRequestedPlayback]);

  const stopQueue = useCallback(
    (message: string) => {
      queueSourceRef.current = [];
      queueRef.current = [];
      queueIndexRef.current = -1;
      currentTrackRef.current = null;
      failedTrackIdsRef.current.clear();
      setCurrentTrack(null);
      setIsPlaying(false);
      setElapsedSeconds(0);
      setDurationSeconds(0);
      setPlaybackMessage(message);
      setRequestedPlayback(false);
    },
    [setRequestedPlayback]
  );

  const playQueueEntry = useCallback(
    (queue: FocusTrack[], index: number) => {
      const track = queue[index];
      if (!track) return false;
      queueRef.current = queue;
      queueIndexRef.current = index;
      currentTrackRef.current = track;
      setCurrentTrack(track);
      setPlaybackNotice(null);
      setElapsedSeconds(0);
      setDurationSeconds(0);
      setPlaybackMessage(null);
      requestPlay();
      return true;
    },
    [requestPlay]
  );

  const startQueue = useCallback(
    (tracks: FocusTrack[], selectedTrack?: FocusTrack) => {
      radioRequestIdRef.current += 1;
      const source = uniqueTracks(tracks);
      if (source.length === 0) return false;

      const selected = selectedTrack
        ? source.find((track) => track.id === selectedTrack.id)
        : undefined;
      if (selectedTrack && !selected) return false;

      const queue = selected
        ? [selected, ...shuffleTracks(source.filter((track) => track.id !== selected.id))]
        : shuffleTracks(source);
      queueSourceRef.current = source;
      failedTrackIdsRef.current.clear();
      return playQueueEntry(queue, 0);
    },
    [playQueueEntry]
  );

  const advanceQueue = useCallback(
    (direction: 1 | -1) => {
      const queue = queueRef.current;
      const source = queueSourceRef.current;
      const currentIndex = queueIndexRef.current;
      if (!queue.length || !source.length || currentIndex < 0) return false;

      if (direction === 1) {
        let nextIndex = currentIndex + 1;
        while (nextIndex < queue.length && failedTrackIdsRef.current.has(queue[nextIndex].id)) {
          nextIndex += 1;
        }
        if (nextIndex < queue.length) return playQueueEntry(queue, nextIndex);

        if (failedTrackIdsRef.current.size >= source.length) return false;
        const available = source.filter((track) => !failedTrackIdsRef.current.has(track.id));
        const nextQueue = shuffleTracks(available);
        const currentId = currentTrackRef.current?.id;
        if (nextQueue.length > 1 && nextQueue[0].id === currentId) {
          [nextQueue[0], nextQueue[1]] = [nextQueue[1], nextQueue[0]];
        }
        failedTrackIdsRef.current.clear();
        return playQueueEntry(nextQueue, 0);
      }

      let previousIndex = currentIndex - 1;
      if (previousIndex < 0) previousIndex = queue.length - 1;
      let checked = 0;
      while (checked < queue.length && failedTrackIdsRef.current.has(queue[previousIndex].id)) {
        previousIndex = (previousIndex - 1 + queue.length) % queue.length;
        checked += 1;
      }
      if (checked >= queue.length) return false;
      return playQueueEntry(queue, previousIndex);
    },
    [playQueueEntry]
  );

  const handleSelectRadioChannel = useCallback(
    (key: string) => {
      const channel = RADIO_CHANNELS.find((item) => item.key === key);
      if (!channel) return;
      setActiveRadioKey(channel.key);
      const mood = getRadioChannelMood(channel.soundProfile);
      const requestId = ++radioRequestIdRef.current;
      if (catalogLoaded) {
        const matchingTracks = exploreTracks.filter((track) => track.mood === mood);
        if (!startQueue(matchingTracks)) stopQueue(EMPTY_RADIO_MOOD_MESSAGE);
        return;
      }
      setPlaybackMessage('Loading tracks…');
      void loadCatalog()
        .then(({ tracks }) => {
          if (requestId !== radioRequestIdRef.current) return;
          const matchingTracks = tracks.filter((track) => track.mood === mood);
          if (!startQueue(matchingTracks)) stopQueue(EMPTY_RADIO_MOOD_MESSAGE);
        })
        .catch((error: unknown) => {
          if (requestId !== radioRequestIdRef.current) return;
          console.error('[Catalog] Could not load channel tracks.', error);
          stopQueue('Could not load channel tracks.');
        });
    },
    [catalogLoaded, exploreTracks, loadCatalog, startQueue, stopQueue]
  );

  const handlePlayTrack = useCallback(
    (track: FocusTrack, filteredTracks: FocusTrack[]) => {
      if (!startQueue(filteredTracks, track)) {
        stopQueue('This track is not available in the current queue.');
      }
    },
    [startQueue, stopQueue]
  );

  const handlePlayChannelTrack = useCallback(
    (track: ChannelTrack, channel: CreatorChannel, channelQueue: ChannelTrack[]) => {
      const queue: FocusTrack[] = [];
      for (const item of channelQueue) {
        const catalogTrack = tracksByIdRef.current.get(item.id);
        if (!catalogTrack) {
          console.error(
            `Channel "${channel.name}" contains track "${item.id}" missing from the playback catalog.`
          );
          stopQueue(`Some tracks from ${channel.name} are unavailable.`);
          return;
        }
        queue.push(catalogTrack);
      }
      const selected = tracksByIdRef.current.get(track.id);
      if (!selected || !startQueue(queue, selected)) {
        stopQueue(`No playable tracks are available for ${channel.name}.`);
      }
    },
    [startQueue, stopQueue]
  );

  const handlePlayerError = useCallback(
    (error: Error, fatal: boolean) => {
      console.error(`[YouTubePlayer] ${error.message}`);
      if (fatal) {
        stopQueue('Could not load the YouTube player.');
        return;
      }
      const failedTrack = currentTrackRef.current;
      if (failedTrack) failedTrackIdsRef.current.add(failedTrack.id);
      if (!advanceQueue(1)) {
        stopQueue('No playable videos remain in this queue.');
      } else {
        showPlaybackNotice(
          failedTrack
            ? `Skipping unavailable video: ${failedTrack.title}`
            : 'Skipping an unavailable video.'
        );
      }
    },
    [advanceQueue, showPlaybackNotice, stopQueue]
  );

  const handlePlayerEnded = useCallback(() => {
    if (!advanceQueue(1)) stopQueue('No playable videos remain in this queue.');
  }, [advanceQueue, stopQueue]);

  const handleAutoplayBlocked = useCallback(() => {
    showPlaybackNotice('Playback was blocked. Press Play again to start.');
  }, [showPlaybackNotice]);

  const handleViewChange = useCallback(
    (view: AppView) => {
      setActiveView(view);
      if (view === 'explore') {
        void loadCatalog().catch((error: unknown) => {
          console.error('[Catalog] Could not load Explore data.', error);
        });
      }
    },
    [loadCatalog]
  );

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      setRequestedPlayback(false);
    } else if (currentTrackRef.current) {
      requestPlay();
    } else if (activeRadioKey) {
      handleSelectRadioChannel(activeRadioKey);
    }
  }, [activeRadioKey, handleSelectRadioChannel, isPlaying, requestPlay, setRequestedPlayback]);

  const handleMediaPlay = useCallback(() => {
    if (!isPlaying) handleTogglePlay();
  }, [handleTogglePlay, isPlaying]);

  const handleMediaPause = useCallback(() => {
    if (isPlaying) setRequestedPlayback(false);
  }, [isPlaying, setRequestedPlayback]);

  const handlePrev = useCallback(() => {
    advanceQueue(-1);
  }, [advanceQueue]);

  const handleNext = useCallback(() => {
    if (!advanceQueue(1)) stopQueue('No playable videos remain in this queue.');
  }, [advanceQueue, stopQueue]);

  const handleVolumeChange = useCallback(
    (nextVol: number) => {
      setVolume(nextVol);
      if (nextVol > 0 && isMuted) setIsMuted(false);
    },
    [isMuted]
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((muted) => !muted);
  }, []);

  mediaHandlersRef.current = {
    play: handleMediaPlay,
    pause: handleMediaPause,
    previous: handlePrev,
    next: handleNext,
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.matches('input, textarea, select, [contenteditable="true"]') ||
          target.closest('button, a, [role="button"]'))
      ) {
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        handleTogglePlay();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      } else if (event.key.toLowerCase() === 'm') {
        event.preventDefault();
        handleToggleMute();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, handleToggleMute, handleTogglePlay]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const session = navigator.mediaSession;
    if (typeof MediaMetadata !== 'undefined') {
      session.metadata = currentTrack
        ? new MediaMetadata({
            title: currentTrack.title,
            artist: currentTrack.channel,
            artwork: [
              {
                src: `https://i.ytimg.com/vi/${currentTrack.id}/hqdefault.jpg`,
                sizes: '480x360',
                type: 'image/jpeg',
              },
            ],
          })
        : null;
    }
    session.playbackState = isPlaying ? 'playing' : 'paused';
  }, [currentTrack, isPlaying]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const session = navigator.mediaSession;
    const actions = [
      ['play', () => mediaHandlersRef.current.play()],
      ['pause', () => mediaHandlersRef.current.pause()],
      ['previoustrack', () => mediaHandlersRef.current.previous()],
      ['nexttrack', () => mediaHandlersRef.current.next()],
    ] as const;

    const setHandler = (
      action: (typeof actions)[number][0],
      handler: MediaSessionActionHandler | null
    ) => {
      try {
        session.setActionHandler(action, handler);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'NotSupportedError')) {
          console.error(`Could not register media action "${action}".`, error);
        }
      }
    };

    for (const [action, handler] of actions) setHandler(action, handler);
    return () => {
      for (const [action] of actions) setHandler(action, null);
    };
  }, []);

  useEffect(
    () => () => {
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    },
    []
  );

  const handleTimeUpdate = useCallback((currentTime: number, duration: number) => {
    setElapsedSeconds(currentTime);
    setDurationSeconds(duration);
  }, []);

  const handleSeek = useCallback(
    (seconds: number) => {
      if (durationSeconds <= 0 || !Number.isFinite(seconds)) return;
      const target = Math.min(Math.max(0, seconds), durationSeconds);
      setElapsedSeconds(target);
      setSeekRequest((request) => ({ id: request.id + 1, seconds: target }));
    },
    [durationSeconds]
  );

  const selectedRadio = activeRadioKey
    ? RADIO_CHANNELS.find((channel) => channel.key === activeRadioKey) ?? null
    : null;
  const selectedRadioMood = selectedRadio ? getRadioChannelMood(selectedRadio.soundProfile) : null;
  const radioEmptyMessage = selectedRadio
    ? catalogError
      ? 'Could not load channel tracks.'
      : catalogLoaded &&
          selectedRadioMood &&
          !exploreTracks.some((track) => track.mood === selectedRadioMood)
        ? EMPTY_RADIO_MOOD_MESSAGE
        : null
    : null;
  const nowPlayingTitle = currentTrack?.title ?? playbackMessage ?? 'Choose a station or track';
  const nowPlayingCredit = currentTrack?.channel ?? '';
  const nowPlayingUrl = currentTrack?.channelUrl ?? '';
  const vinylShortLabel = currentTrack?.mood.toUpperCase() ?? selectedRadio?.shortLabel ?? '';
  const isNotFoundPath = !isAppHomePath(window.location.pathname);

  if (isNotFoundPath) {
    return (
      <div className="min-h-screen w-full bg-light-surface font-body text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface">
        <NotFoundView />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased selection:bg-light-primary dark:selection:bg-dark-primary selection:text-light-on-primary dark:selection:text-dark-on-primary transition-colors duration-surface-enter">
      <div className="relative flex min-h-screen w-full flex-col gap-gutter-md p-gutter-md md:gap-gutter-lg md:p-gutter-xl">
        <TopBar
          activeView={activeView}
          onChangeView={handleViewChange}
          isPlaying={isPlaying}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
        />

        <div
          className={`mx-auto flex w-full min-w-0 flex-1 pb-60 md:pb-36 ${
            activeView === 'radio'
              ? 'max-w-5xl flex-col items-center gap-gutter-md lg:content-evenly lg:flex-row lg:flex-wrap lg:justify-center lg:gap-x-8 lg:gap-y-gutter-md xl:gap-x-10'
              : 'flex-col gap-gutter-lg md:gap-section'
          }`}
        >
          <div
            className={
              activeView === 'radio'
                ? 'order-2 w-full max-w-[360px] lg:order-2 lg:min-w-[320px] lg:max-w-none lg:flex-[0_1_583px] xl:flex-[0_1_604px]'
                : 'hidden'
            }
          >
            <YouTubePlayer
              videoId={currentTrack?.id ?? null}
              title={currentTrack?.title ?? 'No video selected'}
              playRequested={playRequested}
              playIntent={playIntent}
              volume={volume}
              isMuted={isMuted}
              emptyMessage={playbackMessage ?? 'Choose a station or track'}
              onPlayingChange={setIsPlaying}
              onTimeUpdate={handleTimeUpdate}
              seekRequest={seekRequest}
              onEnded={handlePlayerEnded}
              onAutoplayBlocked={handleAutoplayBlocked}
              onError={handlePlayerError}
            />
          </div>

          {activeView === 'radio' ? (
            <RadioView
              activeChannelKey={activeRadioKey}
              vinylShortLabel={vinylShortLabel}
              isPlaying={isPlaying}
              emptyMessage={radioEmptyMessage}
              onSelectChannel={handleSelectRadioChannel}
            />
          ) : activeView === 'explore' ? (
            <ExploreView
              channels={exploreChannels}
              tracks={exploreTracks}
              isLoading={catalogLoading}
              loadError={catalogError}
              onRetry={() => {
                void loadCatalog().catch((error: unknown) => {
                  console.error('[Catalog] Could not load Explore data.', error);
                });
              }}
              nowPlayingTitle={nowPlayingTitle}
              isPlaying={isPlaying}
              onPlayTrack={handlePlayTrack}
              onPlayChannelTrack={handlePlayChannelTrack}
            />
          ) : (
            <CreditsView channels={CHANNEL_SUMMARIES} />
          )}
        </div>

        <PlaybackBar
          nowPlayingTitle={nowPlayingTitle}
          nowPlayingCredit={nowPlayingCredit}
          nowPlayingUrl={nowPlayingUrl}
          notice={playbackNotice}
          isPlaying={isPlaying}
          isMuted={isMuted}
          volume={volume}
          currentTime={elapsedSeconds}
          duration={durationSeconds}
          onSeek={handleSeek}
          onTogglePlay={handleTogglePlay}
          canPlay={Boolean(currentTrack || activeRadioKey)}
          onPrev={handlePrev}
          onNext={handleNext}
          onVolumeChange={handleVolumeChange}
          onToggleMute={handleToggleMute}
        />
      </div>
    </div>
  );
}
