import { useCallback, useEffect, useState } from 'react';
import { focusAudio } from './audio/focusAudioEngine';
import { ExploreView } from './components/ExploreView';
import { RadioView } from './components/RadioView';
import { TopBar, type AppView } from './components/TopBar';
import {
  RADIO_CHANNELS,
  type CreatorChannel,
  type FocusTrack,
  type SoundProfileKey,
} from './data/catalog';

interface PlaybackState {
  channelKey: string;
  title: string;
  credit: string;
  url: string;
  vinylShortLabel: string;
  bpm: number;
  bpmLabel: string;
  soundProfile: SoundProfileKey;
}

const INITIAL_CHANNEL = RADIO_CHANNELS[0];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('radio');
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('mochifm-theme');
    return saved ? saved === 'dark' : true;
  });

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(72);
  const [audioStarted, setAudioStarted] = useState<boolean>(false);

  const [playback, setPlayback] = useState<PlaybackState>({
    channelKey: INITIAL_CHANNEL.key,
    title: INITIAL_CHANNEL.title,
    credit: INITIAL_CHANNEL.credit,
    url: INITIAL_CHANNEL.url,
    vinylShortLabel: INITIAL_CHANNEL.shortLabel,
    bpm: INITIAL_CHANNEL.bpm,
    bpmLabel: INITIAL_CHANNEL.bpmLabel,
    soundProfile: INITIAL_CHANNEL.soundProfile,
  });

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

  // Unlock Web Audio on first user interaction when stream starts in spinning state
  useEffect(() => {
    if (audioStarted || !isPlaying) return;
    const unlock = () => {
      focusAudio.setVolume(volume);
      focusAudio.setMuted(isMuted);
      void focusAudio.play(playback.soundProfile, playback.bpm);
      setAudioStarted(true);
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [audioStarted, isPlaying, isMuted, playback.bpm, playback.soundProfile, volume]);

  const handleSelectRadioChannel = useCallback(
    (key: string) => {
      const ch = RADIO_CHANNELS.find((item) => item.key === key);
      if (!ch) return;
      setPlayback({
        channelKey: ch.key,
        title: ch.title,
        credit: ch.credit,
        url: ch.url,
        vinylShortLabel: ch.shortLabel,
        bpm: ch.bpm,
        bpmLabel: ch.bpmLabel,
        soundProfile: ch.soundProfile,
      });
      setIsPlaying(true);
      setAudioStarted(true);
      focusAudio.setVolume(volume);
      focusAudio.setMuted(isMuted);
      void focusAudio.play(ch.soundProfile, ch.bpm);
    },
    [isMuted, volume]
  );

  const handlePlayTrack = useCallback(
    (track: FocusTrack) => {
      const shortMap: Record<SoundProfileKey, string> = {
        'deep-work': 'DEEP WORK',
        'flow-state': 'FLOW STATE',
        'late-night': 'LATE NIGHT',
        'software-dev': 'DEV MIX',
        'design-art': 'DESIGN',
        writing: 'WRITING',
      };
      setPlayback({
        channelKey: track.soundProfile,
        title: track.title,
        credit: track.channel,
        url: track.channelUrl,
        vinylShortLabel: shortMap[track.soundProfile],
        bpm: track.bpm,
        bpmLabel: track.bpmLabel,
        soundProfile: track.soundProfile,
      });
      setIsPlaying(true);
      setAudioStarted(true);
      focusAudio.setVolume(volume);
      focusAudio.setMuted(isMuted);
      void focusAudio.play(track.soundProfile, track.bpm);
    },
    [isMuted, volume]
  );

  const handlePlayChannelTrack = useCallback(
    (title: string, channel: CreatorChannel) => {
      const shortMap: Record<SoundProfileKey, string> = {
        'deep-work': 'DEEP WORK',
        'flow-state': 'FLOW STATE',
        'late-night': 'LATE NIGHT',
        'software-dev': 'DEV MIX',
        'design-art': 'DESIGN',
        writing: 'WRITING',
      };
      setPlayback({
        channelKey: channel.soundProfile,
        title,
        credit: channel.name,
        url: channel.youtube,
        vinylShortLabel: shortMap[channel.soundProfile],
        bpm: channel.bpm,
        bpmLabel: channel.bpmLabel,
        soundProfile: channel.soundProfile,
      });
      setIsPlaying(true);
      setAudioStarted(true);
      focusAudio.setVolume(volume);
      focusAudio.setMuted(isMuted);
      void focusAudio.play(channel.soundProfile, channel.bpm);
    },
    [isMuted, volume]
  );

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        setAudioStarted(true);
        focusAudio.setVolume(volume);
        focusAudio.setMuted(isMuted);
        void focusAudio.play(playback.soundProfile, playback.bpm);
      } else {
        focusAudio.pause();
      }
      return next;
    });
  }, [isMuted, playback.bpm, playback.soundProfile, volume]);

  const handlePrev = useCallback(() => {
    const idx = RADIO_CHANNELS.findIndex((c) => c.key === playback.channelKey);
    const currentIdx = idx === -1 ? 0 : idx;
    const prevIdx = (currentIdx - 1 + RADIO_CHANNELS.length) % RADIO_CHANNELS.length;
    handleSelectRadioChannel(RADIO_CHANNELS[prevIdx].key);
  }, [handleSelectRadioChannel, playback.channelKey]);

  const handleNext = useCallback(() => {
    const idx = RADIO_CHANNELS.findIndex((c) => c.key === playback.channelKey);
    const currentIdx = idx === -1 ? 0 : idx;
    const nextIdx = (currentIdx + 1) % RADIO_CHANNELS.length;
    handleSelectRadioChannel(RADIO_CHANNELS[nextIdx].key);
  }, [handleSelectRadioChannel, playback.channelKey]);

  const handleVolumeChange = useCallback(
    (nextVol: number) => {
      setVolume(nextVol);
      if (nextVol > 0 && isMuted) {
        setIsMuted(false);
        focusAudio.setMuted(false);
      }
      focusAudio.setVolume(nextVol);
      if (isPlaying && !audioStarted) {
        setAudioStarted(true);
        void focusAudio.play(playback.soundProfile, playback.bpm);
      }
    },
    [audioStarted, isMuted, isPlaying, playback.bpm, playback.soundProfile]
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      focusAudio.setMuted(next);
      return next;
    });
  }, []);

  return (
    <div className="min-h-screen w-full bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased selection:bg-light-primary dark:selection:bg-dark-primary selection:text-light-on-primary dark:selection:text-dark-on-primary transition-colors duration-surface-enter">
      <div
        className={`relative min-h-screen w-full flex flex-col p-gutter-md md:p-gutter-xl ${
          activeView === 'radio'
            ? 'justify-between gap-gutter-md md:gap-0 overflow-hidden'
            : 'gap-gutter-lg md:gap-gutter-xl'
        }`}
      >
        <TopBar
          activeView={activeView}
          onChangeView={setActiveView}
          isPlaying={isPlaying}
          bpmLabel={playback.bpmLabel}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
        />

        {activeView === 'radio' ? (
          <RadioView
            activeChannelKey={playback.channelKey}
            nowPlayingTitle={playback.title}
            nowPlayingCredit={playback.credit}
            nowPlayingUrl={playback.url}
            vinylShortLabel={playback.vinylShortLabel}
            isPlaying={isPlaying}
            isMuted={isMuted}
            volume={volume}
            onSelectChannel={handleSelectRadioChannel}
            onTogglePlay={handleTogglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onVolumeChange={handleVolumeChange}
            onToggleMute={handleToggleMute}
          />
        ) : (
          <ExploreView
            nowPlayingTitle={playback.title}
            nowPlayingCredit={playback.credit}
            isPlaying={isPlaying}
            isMuted={isMuted}
            volume={volume}
            onPlayTrack={handlePlayTrack}
            onPlayChannelTrack={handlePlayChannelTrack}
            onTogglePlay={handleTogglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onVolumeChange={handleVolumeChange}
            onToggleMute={handleToggleMute}
            onSwitchToRadio={() => setActiveView('radio')}
          />
        )}
      </div>
    </div>
  );
}
