# MochiFM

MochiFM is a React and Vite focus-music app. It streams creator videos from YouTube and provides Radio, Explore, and creator-credit views. Audio playback uses YouTube's IFrame Player API; MochiFM does not download or rehost music.

## Requirements

- Node.js 20.19 or newer
- npm
- A YouTube Data API v3 key to fetch channel data

## Install and run

```powershell
npm ci
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:3000`). Run `npm run lint` for the TypeScript check and `npm run build` for a production build.

## Fetch channel data

Copy `.env.example` to `.env` and add a YouTube Data API v3 key:

```powershell
Copy-Item .env.example .env
```

Then set `YT_API_KEY` in `.env` and run:

```powershell
npm run fetch-data
```

The key is used only by the Node fetch script. `.env` is ignored by Git; do not commit it. The script writes one JSON file per channel under `src/data/channels/` and refreshes `src/data/index.json`.

To fetch one channel, use `npm run fetch-data -- --channel @handle`. To fetch only entries whose permission is `granted`, use `npm run fetch-data -- --only-granted`.

## Add a channel

Add a channel to `channels.config.json` as a YouTube channel ID or handle string, or use an object to set options:

```json
{
  "id": "@example",
  "mood": "Late Night",
  "professions": ["developer", "designer", "writer", "student"],
  "minMinutes": 20,
  "enabled": true,
  "permission": "pending",
  "excludeVideoIds": []
}
```

Use `permission: "granted"` only after the creator has approved inclusion. Then run `npm run fetch-data` to update the channel's JSON and the index.

## Pending channels

Development builds include pending channels so the app can be tested locally. Production builds include only channels marked `granted` in `channels.config.json` by default. To explicitly include pending channels in a production build, set `VITE_INCLUDE_PENDING=true` in the build environment; setting it to `false` (or leaving it unset) keeps only granted channels.

PowerShell:

```powershell
$env:VITE_INCLUDE_PENDING = "false"
npm run build
```

## Playback controls

- Space: play or pause
- Left / Right Arrow: previous / next track
- M: mute or unmute

The shortcuts are ignored while focus is in a form field or interactive control. The YouTube IFrame API is loaded only when playback is first requested.
