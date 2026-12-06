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

export const EXPLORE_CHANNELS: CreatorChannel[] = [
  {
    id: 'kaito-waves',
    name: 'Kaito Waves',
    countLabel: '18 tracks',
    youtube: 'https://youtube.com/@kaitowaves',
    bpm: 84,
    bpmLabel: '84 BPM',
    mood: 'Deep Work',
    profession: 'Software Dev',
    length: 'long',
    avatar:
      'https://lh3.googleusercontent.com/aida/ALJJyrC6hQweYDC6PfjnwaeLcmWMbkJLtnFni8HCXVho7M3kCY_fOmL1va-oZ4x8NAQlQoRWXM28UNX0qa5VseXCK69DvWmsKYsFkQXvzizRhzIitsKpEtYrdsk4FWgVgWxfy0jbAJTkMqTR0DCvNKSPKHGNYWFGuNy1Amx599N65dqjW9MH5qQbAVyD2FFzgQJs4_TE5dHNf2RD1M5X1IRCbwdw9gXoUjnP6hU4xIYAEeatIuTrBeSl',
    initials: 'KW',
    soundProfile: 'deep-work',
    tracks: [
      { id: 'kw-1', title: 'Warm Analog Drift', duration: '04:42' },
      { id: 'kw-2', title: 'Tape Loop 04', duration: '04:18' },
      { id: 'kw-3', title: 'Oscillator Rain', duration: '05:11' },
      { id: 'kw-4', title: 'Subtle Arpeggio', duration: '04:55' },
    ],
  },
  {
    id: 'sora-takahashi',
    name: 'Sora Takahashi',
    countLabel: '14 tracks',
    youtube: 'https://youtube.com/@soratakahashi',
    bpm: 96,
    bpmLabel: '96 BPM',
    mood: 'Flow State',
    profession: 'Design & Art',
    length: 'short',
    avatar:
      'https://lh3.googleusercontent.com/aida/ALJJyrBR3qI4dcg_3UkbGRXYH-9-mjLzWG9LEY6iEgsduaiU52i4rslY0VYhmVt5RMyOgAFjXFmWZupK24oUTgP1ULlWulgwpIYQqF1KvzzHYBL8svkjluytZuRcWUcTQtkWo-F84b1h-fXshQWB4t3oA7zeZ7BbaPHKj46TFeCXTcyY1xr-h1N9WmWppCEunWoZxZXVKLneV5lslCt32RCTXiUOgP-k0_gi6DLwImCisY0NCpzUEg',
    initials: 'ST',
    soundProfile: 'flow-state',
    tracks: [
      { id: 'st-1', title: 'Glasshouse Horizon', duration: '03:52' },
      { id: 'st-2', title: 'Amber Canopy', duration: '04:14' },
      { id: 'st-3', title: 'Soft Pulse Morning', duration: '04:30' },
    ],
  },
  {
    id: 'mina-co',
    name: 'Mina & Co.',
    countLabel: '12 tracks',
    youtube: 'https://youtube.com/@minaco',
    bpm: 72,
    bpmLabel: '72 BPM',
    mood: 'Late Night',
    profession: 'Writing',
    length: 'short',
    avatar:
      'https://lh3.googleusercontent.com/aida/ALJJyrA5pC9iEcRzMEpRUoLdGnFWrbrdUyo8S5I40xWRIFiorE-8w25fXWzSShRTr6quQAh1UE53xhrcpFhQS-5m5wvSC9rAuH2R3y5_L6G7VpqOtylRmCgikqAOMDPCt5bPA9JCQ0iOfubyzsYKXY3mm12-pGMdp4dnDR_jhqeMN262wIw1m2Z9h7jjH-6pABRGP_EwnJ7adZCGTi_RCOYWQVsD99n4wSdOrknzqJRNfLrhB7aCuLc',
    initials: 'MC',
    soundProfile: 'late-night',
    tracks: [
      { id: 'mc-1', title: 'Rain on Skylight', duration: '05:06' },
      { id: 'mc-2', title: 'Desk Lamp Glow', duration: '03:48' },
      { id: 'mc-3', title: 'Quiet Tramway', duration: '04:22' },
    ],
  },
  {
    id: 'nadia-vance',
    name: 'Nadia Vance',
    countLabel: '22 tracks',
    youtube: 'https://youtube.com/@nadiavance',
    bpm: 108,
    bpmLabel: '108 BPM',
    mood: 'Deep Work',
    profession: 'Software Dev',
    length: 'long',
    avatar:
      'https://lh3.googleusercontent.com/aida/ALJJyrCW3IRgShHKaj4X5w9Eg-_7Nh5HOtTPa3rntzjlBXRnB4CcpDwuKCj7OGC8fC4oZAk67NwNPt6U1mNEkjkp5AEckRY6rJTGhjjKktj9irNDHhqe5kLsVIOEIPgbpRUthLCPGCWr94lhZ6Wu_4zrxsO6tXAX_thGjhki7lblPfeN7hwcxS7wVLmvkmtsgdpywcbqJB3b9mXZPMv6-i-dRhx1UzZWvsEal1RigYqFqQT7TyGEG7o',
    initials: 'NV',
    soundProfile: 'software-dev',
    tracks: [
      { id: 'nv-1', title: 'Zero Latency Pulse', duration: '06:12' },
      { id: 'nv-2', title: 'Clean Build', duration: '05:20' },
      { id: 'nv-3', title: 'Cache Warmth', duration: '04:50' },
    ],
  },
];

export const EXPLORE_TRACKS: FocusTrack[] = [
  {
    id: 'track-1',
    title: 'Tape Loop 04',
    channel: 'Kaito Waves',
    channelUrl: 'https://kaito-waves.fm',
    mood: 'Deep Work',
    profession: 'Software Dev',
    length: 'short',
    bpm: 84,
    bpmLabel: '84 BPM',
    duration: '04:18',
    soundProfile: 'deep-work',
  },
  {
    id: 'track-2',
    title: 'Glasshouse Horizon',
    channel: 'Sora Takahashi',
    channelUrl: 'https://soratakahashi.audio',
    mood: 'Flow State',
    profession: 'Design & Art',
    length: 'short',
    bpm: 96,
    bpmLabel: '96 BPM',
    duration: '03:52',
    soundProfile: 'flow-state',
  },
  {
    id: 'track-3',
    title: 'Rain on Skylight',
    channel: 'Mina & Co.',
    channelUrl: 'https://minaco.fm',
    mood: 'Late Night',
    profession: 'Writing',
    length: 'short',
    bpm: 72,
    bpmLabel: '72 BPM',
    duration: '05:06',
    soundProfile: 'late-night',
  },
  {
    id: 'track-4',
    title: 'Zero Latency Pulse',
    channel: 'Nadia Vance',
    channelUrl: 'https://nadiavance.dev/audio',
    mood: 'Deep Work',
    profession: 'Software Dev',
    length: 'long',
    bpm: 108,
    bpmLabel: '108 BPM',
    duration: '06:12',
    soundProfile: 'software-dev',
  },
  {
    id: 'track-5',
    title: 'Paper & Charcoal',
    channel: 'Clara Lindqvist',
    channelUrl: 'https://claralindqvist.se',
    mood: 'Late Night',
    profession: 'Writing',
    length: 'short',
    bpm: 68,
    bpmLabel: '68 BPM',
    duration: '04:45',
    soundProfile: 'writing',
  },
  {
    id: 'track-6',
    title: 'Bezier Morning',
    channel: 'Studio Taro',
    channelUrl: 'https://studiotaro.design',
    mood: 'Flow State',
    profession: 'Design & Art',
    length: 'long',
    bpm: 92,
    bpmLabel: '92 BPM',
    duration: '05:30',
    soundProfile: 'design-art',
  },
];
