import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inferTrackMood, UI_MOODS } from '../src/data/mood-mapping.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG_PATH = path.join(ROOT, 'channels.config.json');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const CHANNELS_DIR = path.join(DATA_DIR, 'channels');
const INDEX_PATH = path.join(DATA_DIR, 'index.json');
const YOUTUBE_API = 'https://www.googleapis.com/youtube/v3';
const DEFAULT_PROFESSIONS = ['developer', 'designer', 'writer', 'student'];

class YouTubeApiError extends Error {
  constructor(message, { fatal = false } = {}) {
    super(message);
    this.name = 'YouTubeApiError';
    this.fatal = fatal;
  }
}

function parseArguments(args) {
  const options = { onlyGranted: false, channel: null };
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--only-granted') {
      options.onlyGranted = true;
    } else if (args[i] === '--channel') {
      if (!args[i + 1] || args[i + 1].startsWith('--')) {
        throw new Error('--channel requires a channel ID or @handle.');
      }
      options.channel = args[++i];
    } else {
      throw new Error(`Unknown argument: ${args[i]}`);
    }
  }
  return options;
}

function normalizeChannel(entry, index) {
  const config = typeof entry === 'string' ? { id: entry } : entry;
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error(`Channel entry ${index + 1} must be a string or an object.`);
  }
  if (typeof config.id !== 'string' || !/^(UC[\w-]+|@[\w.-]+)$/.test(config.id)) {
    throw new Error(`Channel entry ${index + 1} has an invalid id; expected a UC channel ID or @handle.`);
  }

  const defaults = [];
  const professions = config.professions ?? [...DEFAULT_PROFESSIONS];
  if (config.professions === undefined) defaults.push(`professions=${DEFAULT_PROFESSIONS.join(',')}`);
  if (!Array.isArray(professions) || professions.some((value) => typeof value !== 'string')) {
    throw new Error(`Channel ${config.id}: professions must be an array of strings.`);
  }

  const minMinutes = config.minMinutes ?? 20;
  if (!Number.isFinite(minMinutes) || minMinutes < 0) {
    throw new Error(`Channel ${config.id}: minMinutes must be a non-negative number.`);
  }
  if (config.minMinutes === undefined) defaults.push('minMinutes=20');

  const enabled = config.enabled ?? true;
  if (typeof enabled !== 'boolean') {
    throw new Error(`Channel ${config.id}: enabled must be a boolean.`);
  }
  if (config.enabled === undefined) defaults.push('enabled=true');

  const permission = config.permission ?? 'pending';
  if (typeof permission !== 'string') {
    throw new Error(`Channel ${config.id}: permission must be a string.`);
  }
  if (config.permission === undefined) defaults.push('permission=pending');

  const excludeVideoIds = config.excludeVideoIds ?? [];
  if (!Array.isArray(excludeVideoIds) || excludeVideoIds.some((value) => typeof value !== 'string')) {
    throw new Error(`Channel ${config.id}: excludeVideoIds must be an array of strings.`);
  }
  if (config.excludeVideoIds === undefined) defaults.push('excludeVideoIds=[]');

  const mood = config.mood;
  if (mood !== undefined && typeof mood !== 'string') {
    throw new Error(`Channel ${config.id}: mood must be a string.`);
  }
  defaults.push(
    mood === undefined
      ? 'mood=inferred from title (unmatched tracks use video-ID hash)'
      : `mood=${mood}`
  );

  console.log(
    `[config] ${config.id}: ${defaults.length ? `defaults applied: ${defaults.join('; ')}` : 'no defaults applied'}`
  );
  return { id: config.id, professions, minMinutes, enabled, permission, mood, excludeVideoIds };
}

function largestThumbnail(thumbnails) {
  if (!thumbnails) return '';
  return Object.values(thumbnails)
    .filter((thumbnail) => thumbnail?.url)
    .sort((a, b) => (b.width ?? 0) * (b.height ?? 0) - (a.width ?? 0) * (a.height ?? 0))[0]?.url ?? '';
}

function youtubeError(response, body) {
  const apiError = body?.error;
  const reason = apiError?.errors?.map((error) => error.reason).join(', ') ?? '';
  const message = apiError?.message ?? response.statusText ?? 'Unknown YouTube API error';
  const details = reason ? ` (${reason})` : '';
  const fatal =
    response.status === 401 ||
    /quotaExceeded|dailyLimitExceeded|keyInvalid|invalidKey|accessNotConfigured|API key not valid/i.test(
      `${reason} ${message}`
    );
  return new YouTubeApiError(`YouTube API error ${response.status}: ${message}${details}`, { fatal });
}

async function youtubeRequest(resource, params) {
  const url = new URL(`${YOUTUBE_API}/${resource}`);
  url.search = new URLSearchParams({ ...params, key: process.env.YT_API_KEY }).toString();
  let response;
  try {
    response = await fetch(url);
  } catch (error) {
    throw new YouTubeApiError(`Network error calling YouTube ${resource}: ${error.message}`);
  }

  const body = await response.json().catch(() => null);
  if (!response.ok || body?.error) throw youtubeError(response, body);
  return body;
}

async function resolveChannel(channel) {
  const params = {
    part: 'snippet,contentDetails',
    maxResults: '1',
  };
  if (channel.id.startsWith('@')) params.forHandle = channel.id.slice(1);
  else params.id = channel.id;

  const body = await youtubeRequest('channels', params);
  const item = body.items?.[0];
  const uploadsPlaylistId = item?.contentDetails?.relatedPlaylists?.uploads;
  if (!item || !uploadsPlaylistId) {
    throw new Error(`Could not resolve ${channel.id} to a YouTube channel with an uploads playlist.`);
  }

  const customUrl = item.snippet?.customUrl?.replace(/^\/+/, '');
  const handle = channel.id.startsWith('@') ? channel.id : customUrl || item.id;
  return {
    id: item.id,
    name: item.snippet?.title ?? channel.id,
    handle,
    avatar: largestThumbnail(item.snippet?.thumbnails),
    url: handle.startsWith('@')
      ? `https://www.youtube.com/${handle}`
      : `https://www.youtube.com/channel/${item.id}`,
    description: item.snippet?.description ?? '',
    uploadsPlaylistId,
  };
}

async function getUploads(playlistId) {
  const uploads = [];
  let pageToken;
  do {
    const body = await youtubeRequest('playlistItems', {
      part: 'snippet,contentDetails',
      playlistId,
      maxResults: '50',
      ...(pageToken ? { pageToken } : {}),
    });
    for (const item of body.items ?? []) {
      const id = item.contentDetails?.videoId;
      if (!id) continue;
      uploads.push({
        id,
        title: item.snippet?.title ?? '',
        thumbnail: largestThumbnail(item.snippet?.thumbnails),
      });
    }
    pageToken = body.nextPageToken;
  } while (pageToken);
  return uploads;
}

function parseDurationSeconds(duration) {
  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i.exec(duration ?? '');
  if (!match) return null;
  const [, days = '0', hours = '0', minutes = '0', seconds = '0'] = match;
  return Number(days) * 86400 + Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
}

function incrementSkipped(summary, reason, count = 1) {
  summary.skipped[reason] = (summary.skipped[reason] ?? 0) + count;
}

async function fetchVideoDetails(ids) {
  const details = new Map();
  for (let start = 0; start < ids.length; start += 50) {
    const batch = ids.slice(start, start + 50);
    const body = await youtubeRequest('videos', {
      part: 'contentDetails,status',
      id: batch.join(','),
      maxResults: '50',
    });
    for (const item of body.items ?? []) details.set(item.id, item);
  }
  return details;
}

async function fetchChannelData(channel, summary) {
  let resolved;
  try {
    resolved = await resolveChannel(channel);
  } catch (error) {
    if (error instanceof YouTubeApiError && error.fatal) throw error;
    console.error(`[channel] ${channel.id}: could not resolve: ${error.message}`);
    summary.channelErrors += 1;
    return null;
  }

  let uploads;
  try {
    uploads = await getUploads(resolved.uploadsPlaylistId);
  } catch (error) {
    if (error instanceof YouTubeApiError && error.fatal) throw error;
    console.error(`[channel] ${channel.id}: failed to read uploads: ${error.message}`);
    summary.channelErrors += 1;
    return null;
  }

  const excludedIds = new Set(channel.excludeVideoIds);
  const includedUploads = [];
  for (const upload of uploads) {
    if (excludedIds.has(upload.id)) incrementSkipped(summary, 'excluded');
    else includedUploads.push(upload);
  }

  let details;
  try {
    details = await fetchVideoDetails(includedUploads.map((upload) => upload.id));
  } catch (error) {
    if (error instanceof YouTubeApiError && error.fatal) throw error;
    console.error(`[channel] ${channel.id}: failed to read video details: ${error.message}`);
    summary.channelErrors += 1;
    return null;
  }

  const tracks = [];
  for (const upload of includedUploads) {
    const video = details.get(upload.id);
    if (!video) {
      incrementSkipped(summary, 'video details unavailable');
      continue;
    }
    if (video.status?.embeddable !== true) {
      incrementSkipped(summary, 'not embeddable');
      continue;
    }
    const durationSeconds = parseDurationSeconds(video.contentDetails?.duration);
    if (durationSeconds === null) {
      incrementSkipped(summary, 'invalid or missing duration');
      continue;
    }
    if (durationSeconds < channel.minMinutes * 60) {
      incrementSkipped(summary, 'below minMinutes');
      continue;
    }
    tracks.push({
      id: upload.id,
      title: upload.title,
      channelHandle: resolved.handle,
      durationSeconds,
      professions: [...channel.professions],
      thumbnail: upload.thumbnail || `https://i.ytimg.com/vi/${upload.id}/hqdefault.jpg`,
    });
  }

  summary.channelsProcessed += 1;
  summary.tracksKept += tracks.length;
  summary.channels.push({
    name: resolved.name,
    handle: resolved.handle,
    tracks: tracks.length,
  });
  for (const track of tracks) {
    const mood = inferTrackMood(track.title, track.id, channel.mood);
    summary.tracksByMood[mood] += 1;
  }
  console.log(`[channel] ${resolved.name} (${resolved.handle}): kept ${tracks.length} of ${uploads.length} uploads`);
  return {
    channel: {
      name: resolved.name,
      handle: resolved.handle,
      avatar: resolved.avatar,
      url: resolved.url,
      description: resolved.description,
      trackCount: tracks.length,
      ...(channel.mood === undefined ? {} : { mood: channel.mood }),
    },
    tracks,
  };
}

function printSummary(summary) {
  console.log('\nFetch summary');
  console.log(`  Channels processed: ${summary.channelsProcessed}`);
  console.log(`  Channel errors: ${summary.channelErrors}`);
  console.log(`  Tracks kept: ${summary.tracksKept}`);
  const skippedCount = Object.values(summary.skipped).reduce((total, count) => total + count, 0);
  console.log(`  Tracks skipped: ${skippedCount}`);
  if (skippedCount === 0) console.log('    None');
  else {
    for (const [reason, count] of Object.entries(summary.skipped)) {
      console.log(`    ${reason}: ${count}`);
    }
  }
  console.log('  Tracks per channel:');
  if (summary.channels.length === 0) console.log('    None');
  else {
    for (const channel of summary.channels) {
      console.log(`    ${channel.name} (${channel.handle}): ${channel.tracks}`);
    }
  }
  console.log('  Tracks per mood:');
  for (const mood of UI_MOODS) {
    console.log(`    ${mood}: ${summary.tracksByMood[mood]}`);
  }
}

function channelFileName(handle) {
  const fileHandle = handle.replace(/^@/, '').replace(/[^A-Za-z0-9._-]/g, '_');
  if (!fileHandle) throw new Error(`Cannot create a channel file for handle "${handle}".`);
  return `${fileHandle}.json`;
}

async function writeChannelIndex() {
  const fileNames = (await readdir(CHANNELS_DIR))
    .filter((fileName) => fileName.toLowerCase().endsWith('.json'))
    .sort();
  const channels = [];

  for (const fileName of fileNames) {
    const filePath = path.join(CHANNELS_DIR, fileName);
    const data = JSON.parse(await readFile(filePath, 'utf8'));
    if (!data.channel || !Array.isArray(data.tracks)) {
      throw new Error(`${path.relative(ROOT, filePath)} is not a valid channel data file.`);
    }
    channels.push({
      file: fileName,
      name: data.channel.name,
      handle: data.channel.handle,
      avatar: data.channel.avatar,
      url: data.channel.url,
      trackCount: data.tracks.length,
    });
  }

  await writeFile(
    INDEX_PATH,
    `${JSON.stringify({ generatedAt: new Date().toISOString(), channels }, null, 2)}\n`,
    'utf8'
  );
  return channels.length;
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  if (!process.env.YT_API_KEY) {
    throw new YouTubeApiError('YT_API_KEY is missing. Add it to the ignored .env file or the environment.', {
      fatal: true,
    });
  }

  const rawConfig = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  if (!Array.isArray(rawConfig)) throw new Error('channels.config.json must contain an array.');
  let channels = rawConfig.map(normalizeChannel);

  if (options.channel) {
    channels = channels.filter((channel) => channel.id === options.channel);
    if (channels.length === 0) {
      throw new Error(`No entry matching ${options.channel} was found in channels.config.json.`);
    }
  }
  channels = channels.filter((channel) => channel.enabled);
  if (options.onlyGranted) channels = channels.filter((channel) => channel.permission === 'granted');

  const summary = {
    channelsProcessed: 0,
    channelErrors: 0,
    tracksKept: 0,
    skipped: {},
    channels: [],
    tracksByMood: Object.fromEntries(UI_MOODS.map((mood) => [mood, 0])),
  };
  await mkdir(CHANNELS_DIR, { recursive: true });
  try {
    for (const channel of channels) {
      const result = await fetchChannelData(channel, summary);
      if (!result) continue;
      const fileName = channelFileName(result.channel.handle);
      const filePath = path.join(CHANNELS_DIR, fileName);
      await writeFile(
        filePath,
        `${JSON.stringify(
          {
            generatedAt: new Date().toISOString(),
            channel: result.channel,
            tracks: result.tracks,
          },
          null,
          2
        )}\n`,
        'utf8'
      );
      console.log(`  Wrote ${path.relative(ROOT, filePath)}.`);
    }
  } catch (error) {
    await writeChannelIndex();
    printSummary(summary);
    if (error instanceof YouTubeApiError && error.fatal) {
      console.error(`\nStopped: ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }

  const channelCount = await writeChannelIndex();
  printSummary(summary);
  console.log(`\nWrote ${path.relative(ROOT, INDEX_PATH)} (${channelCount} channel files).`);
  if (summary.channelErrors > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`Fetch failed: ${error.message}`);
  process.exitCode = 1;
});
