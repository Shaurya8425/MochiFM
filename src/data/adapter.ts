import channelIndexJson from './index.json';
import channelsConfigJson from '../../channels.config.json';
import { inferTrackMood } from './mood-mapping.js';
import type {
  CreatorChannel,
  FocusTrack,
  LengthFilter,
  MoodFilter,
  ProfessionFilter,
  SoundProfileKey,
} from './catalog';

interface ChannelSummary {
  file: string;
  name: string;
  handle: string;
  avatar: string;
  url: string;
  trackCount: number;
}

export interface ChannelFileData {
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

interface ChannelConfig {
  id: string;
  permission?: string;
  mood?: string;
}

interface LoadedChannel {
  channel: CreatorChannel;
  tracks: FocusTrack[];
}

const EXPLORE_DATA_MAPPINGS: {
  soundProfiles: Record<MoodFilter, SoundProfileKey>;
  radioMoods: Record<SoundProfileKey, MoodFilter>;
  fallbackMood: MoodFilter;
  fallbackProfession: ProfessionFilter;
  fallbackLength: LengthFilter;
} = {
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

const MOOD_PROFESSIONS: Record<ProfessionFilter, readonly MoodFilter[]> = {
  'Software Dev': ['Deep Work', 'Flow State', 'Late Night'],
  'Design & Art': ['Flow State', 'Late Night'],
  Writing: ['Deep Work', 'Late Night'],
};

const PROFESSION_TITLE_KEYWORDS: Record<ProfessionFilter, readonly string[]> = {
  'Software Dev': ['code', 'dev', 'programming'],
  'Design & Art': ['design', 'art', 'creative', 'draw'],
  Writing: ['write', 'writing', 'study', 'read', 'essay'],
};

const EXPLORE_PROFESSIONS: ProfessionFilter[] = ['Software Dev', 'Design & Art', 'Writing'];

const BPM = 84;
const BPM_LABEL = `${BPM} BPM`;
const LONG_TRACK_THRESHOLD_SECONDS = 45 * 60;
const channelIndex = channelIndexJson as { channels: ChannelSummary[] };
const configuredChannels = channelsConfigJson as Array<string | ChannelConfig>;
const configsByHandle = new Map(
  configuredChannels.map((entry) => {
    const config = typeof entry === 'string' ? { id: entry } : entry;
    return [config.id, config] as const;
  })
);
const includePendingChannels =
  import.meta.env.DEV || import.meta.env.VITE_INCLUDE_PENDING === 'true';

export const CHANNEL_SUMMARIES = channelIndex.channels.filter((summary) => {
  if (includePendingChannels) return true;
  return configsByHandle.get(summary.handle)?.permission === 'granted';
});

const channelFileLoaders = import.meta.glob<ChannelFileData>('./channels/*.json', {
  import: 'default',
});
const channelLoadCache = new Map<string, Promise<LoadedChannel>>();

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

function professionsForTrack(title: string, mood: MoodFilter): ProfessionFilter[] {
  const titleWords = new Set(title.toLowerCase().match(/[a-z0-9]+/g) ?? []);
  const professions = EXPLORE_PROFESSIONS.filter((profession) =>
    MOOD_PROFESSIONS[profession].includes(mood)
  );

  for (const profession of EXPLORE_PROFESSIONS) {
    const titleMatches = PROFESSION_TITLE_KEYWORDS[profession].some((keyword) =>
      titleWords.has(keyword)
    );
    if (titleMatches && !professions.includes(profession)) professions.push(profession);
  }

  return professions;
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

function configuredMoodFor(handle: string): MoodFilter | undefined {
  const mood = configsByHandle.get(handle)?.mood;
  if (mood === 'Deep Work' || mood === 'Flow State' || mood === 'Late Night') return mood;
  return undefined;
}

function moodFromConfig(handle: string): MoodFilter {
  return configuredMoodFor(handle) ?? EXPLORE_DATA_MAPPINGS.fallbackMood;
}

export function mapChannelFile(file: ChannelFileData): LoadedChannel | null {
  const handle = file.channel.handle;
  if (!CHANNEL_SUMMARIES.some((summary) => summary.handle === handle)) return null;

  const tracks = file.tracks.map((track): FocusTrack => {
    const mood = inferTrackMood(
      track.title,
      track.id,
      file.channel.mood ?? configuredMoodFor(handle)
    );
    const professions = professionsForTrack(track.title, mood);
    return {
      id: track.id,
      title: track.title,
      channel: file.channel.name,
      channelUrl: file.channel.url,
      mood,
      profession: professions[0] ?? EXPLORE_DATA_MAPPINGS.fallbackProfession,
      professions,
      length: mapLength(track.durationSeconds),
      bpm: BPM,
      bpmLabel: BPM_LABEL,
      duration: formatDuration(track.durationSeconds),
      soundProfile: EXPLORE_DATA_MAPPINGS.soundProfiles[mood],
    };
  });
  const moods = tracks.map((track) => track.mood);
  const professions = tracks.map((track) => track.profession);
  const lengths = tracks.map((track) => track.length);
  const channelMood = mostCommon(moods, moodFromConfig(handle));

  return {
    channel: {
      id: handle,
      name: file.channel.name,
      countLabel: `${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'}`,
      youtube: file.channel.url,
      bpm: BPM,
      bpmLabel: BPM_LABEL,
      mood: channelMood,
      profession: mostCommon(professions, EXPLORE_DATA_MAPPINGS.fallbackProfession),
      length: mostCommon(lengths, EXPLORE_DATA_MAPPINGS.fallbackLength),
      avatar: file.channel.avatar,
      initials: initialsForChannel(file.channel.name),
      soundProfile: EXPLORE_DATA_MAPPINGS.soundProfiles[channelMood],
      tracks: tracks.map((track) => ({
        id: track.id,
        title: track.title,
        duration: track.duration,
      })),
    },
    tracks,
  };
}

export function getRadioChannelMood(soundProfile: SoundProfileKey): MoodFilter {
  return EXPLORE_DATA_MAPPINGS.radioMoods[soundProfile];
}

async function loadChannel(handle: string): Promise<LoadedChannel> {
  const existing = channelLoadCache.get(handle);
  if (existing) return existing;

  const summary = CHANNEL_SUMMARIES.find((item) => item.handle === handle);
  if (!summary) {
    throw new Error(`Channel ${handle} is not included in the current catalog.`);
  }

  const loader = channelFileLoaders[`./channels/${summary.file}`];
  if (!loader) {
    throw new Error(`Channel data file ${summary.file} is missing.`);
  }

  const pending = loader().then((file) => {
    if (file.channel.handle !== handle) {
      throw new Error(`Channel data file ${summary.file} contains unexpected channel ${file.channel.handle}.`);
    }
    const loadedChannel = mapChannelFile(file);
    if (!loadedChannel) {
      throw new Error(`Channel ${handle} is not included in the current catalog.`);
    }
    return loadedChannel;
  });

  channelLoadCache.set(handle, pending);
  try {
    return await pending;
  } catch (error) {
    channelLoadCache.delete(handle);
    throw error;
  }
}

export async function loadChannelData(handle: string): Promise<CreatorChannel> {
  const loaded = await loadChannel(handle);
  return loaded.channel;
}

export async function loadExploreData(): Promise<{
  channels: CreatorChannel[];
  tracks: FocusTrack[];
}> {
  const channels = await Promise.all(CHANNEL_SUMMARIES.map((summary) => loadChannel(summary.handle)));
  return {
    channels: channels.map((loaded) => loaded.channel),
    tracks: channels.flatMap((loaded) => loaded.tracks),
  };
}
