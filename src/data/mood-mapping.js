/** @typedef {'Deep Work' | 'Flow State' | 'Late Night'} TrackMood */

/** @type {Array<{ mood: TrackMood; keywords: string[] }>} */
export const MOOD_KEYWORDS = [
  {
    mood: 'Deep Work',
    keywords: ['study', 'focus', 'work', 'concentration', 'deep'],
  },
  {
    mood: 'Flow State',
    keywords: ['upbeat', 'energy', 'coding', 'synthwave', 'house', 'boom bap', 'hip hop', 'groove'],
  },
  {
    mood: 'Late Night',
    keywords: ['jazz', 'chill', 'night', 'rain', 'sleep', 'lofi', 'ambient', 'relax'],
  },
];

export const UI_MOODS = MOOD_KEYWORDS.map(({ mood }) => mood);

function hashVideoId(videoId) {
  let hash = 2166136261;
  for (let index = 0; index < videoId.length; index += 1) {
    hash ^= videoId.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * @param {string} title
 * @param {string} videoId
 * @param {string | undefined} defaultMood
 * @returns {TrackMood}
 */
export function inferTrackMood(title, videoId, defaultMood) {
  const normalizedTitle = title.toLowerCase();
  for (const { mood, keywords } of MOOD_KEYWORDS) {
    const hasMatch = keywords.some((keyword) => {
      const phrase = keyword.replace(/\s+/g, '\\s+');
      return new RegExp(`(?:^|[^a-z0-9])${phrase}(?=$|[^a-z0-9])`, 'i').test(
        normalizedTitle
      );
    });
    if (hasMatch) return mood;
  }

  const configuredMood = MOOD_KEYWORDS.find(({ mood }) => mood === defaultMood)?.mood;
  if (configuredMood) return configuredMood;
  return UI_MOODS[hashVideoId(videoId) % UI_MOODS.length];
}
