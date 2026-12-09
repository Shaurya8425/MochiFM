import {
  EXPLORE_CHANNELS as adaptedExploreChannels,
  EXPLORE_TRACKS as adaptedExploreTracks,
} from './adapter';

export type MoodFilter = 'Deep Work' | 'Flow State' | 'Late Night';
export type ProfessionFilter = 'Software Dev' | 'Design & Art' | 'Writing';
export type LengthFilter = 'short' | 'long';

export interface RadioChannel {
  key: string;
  chipLabel: string;
  icon: string;
  title: string;
  shortLabel: string;
  credit: string;
  url: string;
  bpm: number;
  bpmLabel: string;
  soundProfile: SoundProfileKey;
}

export interface ChannelTrack {
  id: string;
  title: string;
  duration: string;
}

export interface CreatorChannel {
  id: string;
  name: string;
  countLabel: string;
  youtube: string;
  bpm: number;
  bpmLabel: string;
  mood: MoodFilter;
  profession: ProfessionFilter;
  length: LengthFilter;
  avatar: string;
  initials: string;
  soundProfile: SoundProfileKey;
  tracks: ChannelTrack[];
}

export interface FocusTrack {
  id: string;
  title: string;
  channel: string;
  channelUrl: string;
  mood: MoodFilter;
  profession: ProfessionFilter;
  length: LengthFilter;
  bpm: number;
  bpmLabel: string;
  duration: string;
  soundProfile: SoundProfileKey;
}

export type SoundProfileKey =
  | 'deep-work'
  | 'flow-state'
  | 'late-night'
  | 'software-dev'
  | 'design-art'
  | 'writing';

export const RADIO_CHANNELS: RadioChannel[] = [
  {
    key: 'deep-work',
    chipLabel: 'Deep Work',
    icon: 'bolt',
    title: 'Midnight Synth Study',
    shortLabel: 'DEEP WORK',
    credit: 'Kaito Waves',
    url: 'https://kaito-waves.fm',
    bpm: 84,
    bpmLabel: '84 BPM',
    soundProfile: 'deep-work',
  },
  {
    key: 'flow-state',
    chipLabel: 'Flow State',
    icon: 'waves',
    title: 'Neon Bloom Radio',
    shortLabel: 'FLOW STATE',
    credit: 'Sora Takahashi',
    url: 'https://soratakahashi.audio',
    bpm: 96,
    bpmLabel: '96 BPM',
    soundProfile: 'flow-state',
  },
  {
    key: 'late-night',
    chipLabel: 'Late Night',
    icon: 'wb_twilight',
    title: 'Afterhours Lo-Fi',
    shortLabel: 'LATE NIGHT',
    credit: 'Mina & Co.',
    url: 'https://minaco.fm',
    bpm: 72,
    bpmLabel: '72 BPM',
    soundProfile: 'late-night',
  },
  {
    key: 'software-dev',
    chipLabel: 'Software Dev',
    icon: 'terminal',
    title: 'Compiler Drift',
    shortLabel: 'DEV MIX',
    credit: 'Nadia Vance',
    url: 'https://nadiavance.dev/audio',
    bpm: 108,
    bpmLabel: '108 BPM',
    soundProfile: 'software-dev',
  },
  {
    key: 'design-art',
    chipLabel: 'Design & Art',
    icon: 'palette',
    title: 'Pastel Vector Mix',
    shortLabel: 'DESIGN',
    credit: 'Studio Taro',
    url: 'https://studiotaro.design',
    bpm: 92,
    bpmLabel: '92 BPM',
    soundProfile: 'design-art',
  },
  {
    key: 'writing',
    chipLabel: 'Writing',
    icon: 'edit_note',
    title: 'Typewriter Quiet',
    shortLabel: 'WRITING',
    credit: 'Clara Lindqvist',
    url: 'https://claralindqvist.se',
    bpm: 68,
    bpmLabel: '68 BPM',
    soundProfile: 'writing',
  },
];

export const EXPLORE_CHANNELS: CreatorChannel[] = adaptedExploreChannels;
export const EXPLORE_TRACKS: FocusTrack[] = adaptedExploreTracks;
