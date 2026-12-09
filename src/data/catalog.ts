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
  professions?: ProfessionFilter[];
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

export { RADIO_CHANNELS } from './radio-channels';
