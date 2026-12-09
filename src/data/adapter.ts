import { inferTrackMood } from './mood-mapping.js';
import type {
  CreatorChannel,
  FocusTrack,
  LengthFilter,
  MoodFilter,
  ProfessionFilter,
  SoundProfileKey,
} from './catalog';

interface ChannelFileData {
  generatedAt: string;
  channel: {
    name: string;
    handle: string;
    avatar: string;
    url: string;
    description: string;
    trackCount: number;
    mood?: string;
  };
  tracks: Array<{
    id: string;
    title: string;
    channelHandle: string;
    durationSeconds: number;
    professions: string[];
    thumbnail: string;
  }>;
}

const EXPLORE_DATA_MAPPINGS: {
  professions: ProfessionFilter[];
  soundProfiles: Record<MoodFilter, SoundProfileKey>;
  radioMoods: Record<SoundProfileKey, MoodFilter>;
  fallbackMood: MoodFilter;
  fallbackProfession: ProfessionFilter;
  fallbackLength: LengthFilter;
} = {
  professions: ['Software Dev', 'Design & Art', 'Writing'],
  soundProfiles: {
    'Deep Work': 'deep-work',
    'Flow State': 'flow-state',
    'Late Night': 'late-night',
  },
  radioMoods: {
    'deep-work': 'Deep Work',
    'flow-state': 'Flow State',
    'late-night': 'Late Night',
    'software-dev': 'Deep Work',
    'design-art': 'Flow State',
    writing: 'Late Night',
  },
  fallbackMood: 'Deep Work',
  fallbackProfession: 'Software Dev',
  fallbackLength: 'short',
};

const BPM = 84;
const BPM_LABEL = `${BPM} BPM`;
const LONG_TRACK_THRESHOLD_SECONDS = 45 * 60;
const channelFiles = Object.values(
  import.meta.glob<ChannelFileData>('./channels/*.json', {
    eager: true,
    import: 'default',
  })
);
const channelData = channelFiles.map((file) => file.channel);
const tracksData = channelFiles.flatMap((file) => file.tracks);

function mapLength(durationSeconds: number): LengthFilter {
  return durationSeconds >= LONG_TRACK_THRESHOLD_SECONDS ? 'long' : 'short';
}

function formatDuration(durationSeconds: number): string {
  const totalSeconds = Math.floor(durationSeconds);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(totalMinutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function getRadioChannelMood(soundProfile: SoundProfileKey): MoodFilter {
  return EXPLORE_DATA_MAPPINGS.radioMoods[soundProfile];
}

function professionForTrack(videoId: string): ProfessionFilter {
  let hash = 2166136261;
  for (let index = 0; index < videoId.length; index += 1) {
    hash ^= videoId.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const professionIndex = (hash >>> 0) % EXPLORE_DATA_MAPPINGS.professions.length;
  return EXPLORE_DATA_MAPPINGS.professions[professionIndex];
}

function initialsForChannel(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
  return initials || 'YT';
}

function mostCommon<T extends string>(values: T[], fallback: T): T {
  const counts = new Map<T, number>();
  let commonValue = fallback;
  let highestCount = 0;
  for (const value of values) {
    const count = (counts.get(value) ?? 0) + 1;
    counts.set(value, count);
    if (count > highestCount) {
      commonValue = value;
      highestCount = count;
    }
  }
  return commonValue;
}

const channelsByHandle = new Map(channelData.map((channel) => [channel.handle, channel]));
const tracksByHandle = new Map<string, typeof tracksData>();

function getChannel(handle: string): ChannelFileData['channel'] {
  const channel = channelsByHandle.get(handle);
  if (!channel) throw new Error(`Track data references unknown channel ${handle}.`);
  return channel;
}

for (const track of tracksData) {
  getChannel(track.channelHandle);
  const channelTracks = tracksByHandle.get(track.channelHandle) ?? [];
  channelTracks.push(track);
  tracksByHandle.set(track.channelHandle, channelTracks);
}

export const EXPLORE_TRACKS: FocusTrack[] = tracksData.map((track) => {
  const channel = getChannel(track.channelHandle);
  const mood = inferTrackMood(track.title, track.id, channel.mood);

  return {
    id: track.id,
    title: track.title,
    channel: channel.name,
    channelUrl: channel.url,
    mood,
    profession: professionForTrack(track.id),
    length: mapLength(track.durationSeconds),
    bpm: BPM,
    bpmLabel: BPM_LABEL,
    duration: formatDuration(track.durationSeconds),
    soundProfile: EXPLORE_DATA_MAPPINGS.soundProfiles[mood],
  };
});

export const EXPLORE_CHANNELS: CreatorChannel[] = channelData.map((channel) => {
  const channelTracks = tracksByHandle.get(channel.handle) ?? [];
  const moods = channelTracks.map((track) =>
    inferTrackMood(track.title, track.id, channel.mood)
  );
  const professions = channelTracks.map((track) => professionForTrack(track.id));
  const lengths = channelTracks.map((track) => mapLength(track.durationSeconds));
  const mood = mostCommon(moods, EXPLORE_DATA_MAPPINGS.fallbackMood);

  return {
    id: channel.handle,
    name: channel.name,
    countLabel: `${channelTracks.length} ${channelTracks.length === 1 ? 'track' : 'tracks'}`,
    youtube: channel.url,
    bpm: BPM,
    bpmLabel: BPM_LABEL,
    mood,
    profession: mostCommon(professions, EXPLORE_DATA_MAPPINGS.fallbackProfession),
    length: mostCommon(lengths, EXPLORE_DATA_MAPPINGS.fallbackLength),
    avatar: channel.avatar,
    initials: initialsForChannel(channel.name),
    soundProfile: EXPLORE_DATA_MAPPINGS.soundProfiles[mood],
    tracks: channelTracks.map((track) => ({
      id: track.id,
      title: track.title,
      duration: formatDuration(track.durationSeconds),
    })),
  };
});
