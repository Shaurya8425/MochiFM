import { useCallback, useEffect, useRef, useState } from 'react';
import { ExploreView } from './components/ExploreView';
import { PlaybackBar } from './components/PlaybackBar';
import { RadioView } from './components/RadioView';
import { TopBar, type AppView } from './components/TopBar';
import { YouTubePlayer } from './components/YouTubePlayer';
import {
  EXPLORE_TRACKS,
  RADIO_CHANNELS,
  type ChannelTrack,
  type CreatorChannel,
  type FocusTrack,
} from './data/catalog';
import { getRadioChannelMood } from './data/adapter';

const INITIAL_CHANNEL = RADIO_CHANNELS[0];
const TRACKS_BY_ID = new Map(EXPLORE_TRACKS.map((track) => [track.id, track]));
const EMPTY_RADIO_MOOD_MESSAGE = 'No tracks yet for this mood';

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
  const [activeRadioKey, setActiveRadioKey] = useState(INITIAL_CHANNEL.key);
  const [currentTrack, setCurrentTrack] = useState<FocusTrack | null>(null);
  const [playbackMessage, setPlaybackMessage] = useState<string | null>(null);
  const queueSourceRef = useRef<FocusTrack[]>([]);
  const queueRef = useRef<FocusTrack[]>([]);
  const queueIndexRef = useRef(-1);
  const currentTrackRef = useRef<FocusTrack | null>(null);
  const failedTrackIdsRef = useRef(new Set<string>());
  const playRequestedRef = useRef(false);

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
    playRequestedRef.current = requested;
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
      const tracks = EXPLORE_TRACKS.filter((track) => track.mood === mood);
      if (!startQueue(tracks)) {
        stopQueue('Choose a station or track');
      }
    },
    [startQueue, stopQueue]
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
        const catalogTrack = TRACKS_BY_ID.get(item.id);
        if (!catalogTrack) {
          console.error(
            `Channel "${channel.name}" contains track "${item.id}" missing from the playback catalog.`
          );
          stopQueue(`Some tracks from ${channel.name} are unavailable.`);
          return;
        }
        queue.push(catalogTrack);
      }
      const selected = TRACKS_BY_ID.get(track.id);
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
      }
    },
    [advanceQueue, stopQueue]
  );

  const handlePlayerEnded = useCallback(() => {
    if (!advanceQueue(1)) stopQueue('No playable videos remain in this queue.');
  }, [advanceQueue, stopQueue]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      setRequestedPlayback(false);
    } else if (currentTrackRef.current) {
      requestPlay();
    } else {
      handleSelectRadioChannel(activeRadioKey);
    }
  }, [activeRadioKey, handleSelectRadioChannel, isPlaying, requestPlay, setRequestedPlayback]);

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

  const selectedRadio =
    RADIO_CHANNELS.find((channel) => channel.key === activeRadioKey) ?? INITIAL_CHANNEL;
  const selectedRadioMood = getRadioChannelMood(selectedRadio.soundProfile);
  const radioEmptyMessage = EXPLORE_TRACKS.some((track) => track.mood === selectedRadioMood)
    ? null
    : EMPTY_RADIO_MOOD_MESSAGE;
  const nowPlayingTitle = currentTrack?.title ?? playbackMessage ?? 'Choose a station or track';
  const nowPlayingCredit = currentTrack?.channel ?? '';
  const nowPlayingUrl = currentTrack?.channelUrl ?? '';
  const vinylShortLabel = currentTrack?.mood.toUpperCase() ?? selectedRadio.shortLabel;

  return (
    <div className="min-h-screen w-full bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased selection:bg-light-primary dark:selection:bg-dark-primary selection:text-light-on-primary dark:selection:text-dark-on-primary transition-colors duration-surface-enter">
      <div className="relative flex min-h-screen w-full flex-col gap-gutter-md p-gutter-md md:gap-gutter-lg md:p-gutter-xl">
        <TopBar
          activeView={activeView}
          onChangeView={setActiveView}
          isPlaying={isPlaying}
          bpmLabel={currentTrack?.bpmLabel ?? selectedRadio.bpmLabel}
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
          ) : (
            <ExploreView
              nowPlayingTitle={nowPlayingTitle}
              isPlaying={isPlaying}
              onPlayTrack={handlePlayTrack}
              onPlayChannelTrack={handlePlayChannelTrack}
            />
          )}
        </div>

        <PlaybackBar
          nowPlayingTitle={nowPlayingTitle}
          nowPlayingCredit={nowPlayingCredit}
          nowPlayingUrl={nowPlayingUrl}
          isPlaying={isPlaying}
          isMuted={isMuted}
          volume={volume}
          currentTime={elapsedSeconds}
          duration={durationSeconds}
          onSeek={handleSeek}
          onTogglePlay={handleTogglePlay}
          onPrev={handlePrev}
          onNext={handleNext}
          onVolumeChange={handleVolumeChange}
          onToggleMute={handleToggleMute}
        />
      </div>
    </div>
  );
}
