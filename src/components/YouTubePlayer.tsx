import React, { useEffect, useRef, useState } from 'react';

interface YouTubePlayerInstance {
  cueVideoById: (videoId: string) => void;
  destroy: () => void;
  loadVideoById: (videoId: string) => void;
  pauseVideo: () => void;
  playVideo: () => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  getIframe: () => HTMLIFrameElement;
  getVideoData: () => { video_id: string };
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
}

interface YouTubePlayerEvent {
  data: number;
  target: YouTubePlayerInstance;
}

interface YouTubeIframeApi {
  Player: new (
    element: HTMLElement,
    options: {
      width: number;
      height: number;
      host: string;
      videoId: string;
      playerVars: {
        controls: 0;
        disablekb: 1;
        fs: 0;
        iv_load_policy: 3;
        playsinline: 1;
        rel: 0;
      };
      events: {
        onReady: (event: YouTubePlayerEvent) => void;
        onStateChange: (event: YouTubePlayerEvent) => void;
        onError: (event: YouTubePlayerEvent) => void;
        onAutoplayBlocked: () => void;
      };
    }
  ) => YouTubePlayerInstance;
  PlayerState: {
    ENDED: number;
    PAUSED: number;
    PLAYING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YouTubeIframeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YouTubePlayerProps {
  videoId: string | null;
  title: string;
  playRequested: boolean;
  playIntent: number;
  volume: number;
  isMuted: boolean;
  emptyMessage: string;
  onPlayingChange: (isPlaying: boolean) => void;
  onTimeUpdate: (currentTime: number, duration: number) => void;
  seekRequest: { id: number; seconds: number };
  onEnded: () => void;
  onAutoplayBlocked: () => void;
  onError: (error: Error, fatal: boolean) => void;
}

let youtubeApiPromise: Promise<YouTubeIframeApi> | null = null;

function loadYouTubeIframeApi(): Promise<YouTubeIframeApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  const request = new Promise<YouTubeIframeApi>((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    const script = document.createElement('script');
    let settled = false;

    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      if (error) {
        window.onYouTubeIframeAPIReady = previousCallback;
        reject(error);
      } else if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        window.onYouTubeIframeAPIReady = previousCallback;
        reject(new Error('The YouTube IFrame API loaded without its player interface.'));
      }
    };

    const timeoutId = window.setTimeout(
      () => finish(new Error('Timed out while loading the YouTube IFrame API.')),
      15000
    );

    window.onYouTubeIframeAPIReady = () => {
      try {
        previousCallback?.();
      } finally {
        finish();
      }
    };

    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => finish(new Error('Could not load the YouTube IFrame API.'));
    document.head.appendChild(script);
  });

  youtubeApiPromise = request.catch((error: unknown) => {
    youtubeApiPromise = null;
    throw error;
  });
  return youtubeApiPromise;
}

export const YouTubePlayer: React.FC<YouTubePlayerProps> = ({
  videoId,
  title,
  playRequested,
  playIntent,
  volume,
  isMuted,
  emptyMessage,
  onPlayingChange,
  onTimeUpdate,
  seekRequest,
  onEnded,
  onAutoplayBlocked,
  onError,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YouTubePlayerInstance | null>(null);
  const playerReadyRef = useRef(false);
  const initializingRef = useRef(false);
  const loadedVideoIdRef = useRef<string | null>(null);
  const timeIntervalRef = useRef<number | null>(null);
  const playerReadyTimeoutRef = useRef<number | null>(null);
  const latestPropsRef = useRef({
    videoId,
    playRequested,
    playIntent,
    volume,
    isMuted,
    onPlayingChange,
    onTimeUpdate,
    onEnded,
    onAutoplayBlocked,
    onError,
  });
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  useEffect(() => {
    setAutoplayBlocked(false);
  }, [playIntent]);

  latestPropsRef.current = {
    videoId,
    playRequested,
    playIntent,
    volume,
    isMuted,
    onPlayingChange,
    onTimeUpdate,
    onEnded,
    onAutoplayBlocked,
    onError,
  };

  const stopTimePolling = React.useCallback(() => {
    if (timeIntervalRef.current === null) return;
    window.clearInterval(timeIntervalRef.current);
    timeIntervalRef.current = null;
  }, []);

  const publishPlayerTime = React.useCallback((player: YouTubePlayerInstance) => {
    const currentTime = player.getCurrentTime();
    const duration = player.getDuration();
    latestPropsRef.current.onTimeUpdate(
      Number.isFinite(currentTime) ? Math.max(0, currentTime) : 0,
      Number.isFinite(duration) ? Math.max(0, duration) : 0
    );
  }, []);

  const startTimePolling = React.useCallback(
    (player: YouTubePlayerInstance) => {
      stopTimePolling();
      publishPlayerTime(player);
      timeIntervalRef.current = window.setInterval(() => publishPlayerTime(player), 500);
    },
    [publishPlayerTime, stopTimePolling]
  );

  useEffect(() => {
    const player = playerRef.current;
    if (!videoId) {
      if (player || initializingRef.current || playerReadyTimeoutRef.current !== null) {
        stopTimePolling();
        if (playerReadyTimeoutRef.current !== null) {
          window.clearTimeout(playerReadyTimeoutRef.current);
          playerReadyTimeoutRef.current = null;
        }
        playerRef.current = null;
        playerReadyRef.current = false;
        initializingRef.current = false;
        loadedVideoIdRef.current = null;
        player?.destroy();
        latestPropsRef.current.onTimeUpdate(0, 0);
      }
      return;
    }

    if (!playRequested) {
      if (playerReadyRef.current && player) player.pauseVideo();
      return;
    }

    if (playerReadyRef.current && player) {
      player.setVolume(volume);
      if (isMuted) player.mute();
      else player.unMute();
      if (loadedVideoIdRef.current !== videoId) {
        stopTimePolling();
        latestPropsRef.current.onTimeUpdate(0, 0);
        loadedVideoIdRef.current = videoId;
        player.loadVideoById(videoId);
      } else {
        player.playVideo();
      }
      return;
    }

    if (initializingRef.current) return;
    initializingRef.current = true;

    void loadYouTubeIframeApi()
      .then((api) => {
        if (!mountRef.current) {
          initializingRef.current = false;
          return;
        }
        if (playerRef.current) {
          initializingRef.current = false;
          return;
        }
        const initialVideoId = latestPropsRef.current.videoId;
        if (!initialVideoId) {
          initializingRef.current = false;
          return;
        }

        const instance = new api.Player(mountRef.current, {
          width: 356,
          height: 200,
          host: 'https://www.youtube-nocookie.com',
          videoId: initialVideoId,
          playerVars: {
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: (event) => {
              if (playerRef.current !== event.target) return;
              if (playerReadyTimeoutRef.current !== null) {
                window.clearTimeout(playerReadyTimeoutRef.current);
                playerReadyTimeoutRef.current = null;
              }
              initializingRef.current = false;
              playerRef.current = event.target;
              playerReadyRef.current = true;
              loadedVideoIdRef.current = initialVideoId;
              const iframe = event.target.getIframe();
              iframe.title = 'YouTube video player';
              iframe.style.width = '100%';
              iframe.style.height = '100%';
              iframe.style.display = 'block';

              const current = latestPropsRef.current;
              event.target.setVolume(current.volume);
              if (current.isMuted) event.target.mute();
              else event.target.unMute();
              if (!current.videoId) {
                current.onTimeUpdate(0, 0);
              } else if (current.videoId !== initialVideoId) {
                stopTimePolling();
                current.onTimeUpdate(0, 0);
                loadedVideoIdRef.current = current.videoId;
                if (current.playRequested) event.target.loadVideoById(current.videoId);
                else event.target.cueVideoById(current.videoId);
              } else {
                if (current.playRequested) event.target.playVideo();
                else event.target.cueVideoById(initialVideoId);
                publishPlayerTime(event.target);
              }
            },
            onStateChange: (event) => {
              const isNowPlaying = event.data === api.PlayerState.PLAYING;
              if (isNowPlaying) setAutoplayBlocked(false);
              latestPropsRef.current.onPlayingChange(isNowPlaying);
              if (isNowPlaying) {
                startTimePolling(event.target);
              } else {
                stopTimePolling();
                if (
                  event.data === api.PlayerState.PAUSED ||
                  event.data === api.PlayerState.ENDED ||
                  event.data === api.PlayerState.CUED
                ) {
                  publishPlayerTime(event.target);
                }
              }
              const eventVideoId = event.target.getVideoData().video_id;
              if (
                event.data === api.PlayerState.ENDED &&
                (!eventVideoId || eventVideoId === latestPropsRef.current.videoId)
              ) {
                latestPropsRef.current.onEnded();
              }
            },
            onError: (event) => {
              const eventVideoId = event.target.getVideoData().video_id;
              if (eventVideoId && eventVideoId !== latestPropsRef.current.videoId) return;
              stopTimePolling();
              latestPropsRef.current.onError(
                new Error(`YouTube could not play this video (player error ${event.data}).`),
                false
              );
            },
            onAutoplayBlocked: () => {
              stopTimePolling();
              setAutoplayBlocked(true);
              latestPropsRef.current.onPlayingChange(false);
              latestPropsRef.current.onAutoplayBlocked();
              if (playerRef.current) publishPlayerTime(playerRef.current);
            },
          },
        });

        playerRef.current = instance;
        playerReadyTimeoutRef.current = window.setTimeout(() => {
          if (playerReadyRef.current || playerRef.current !== instance) return;
          playerReadyTimeoutRef.current = null;
          playerRef.current = null;
          initializingRef.current = false;
          instance.destroy();
          latestPropsRef.current.onError(
            new Error('Timed out while connecting to the YouTube player.'),
            true
          );
        }, 15000);
      })
      .catch((error: unknown) => {
        initializingRef.current = false;
        latestPropsRef.current.onError(
          error instanceof Error ? error : new Error('Could not initialize the YouTube player.'),
          true
        );
      });
  }, [
    videoId,
    playRequested,
    playIntent,
    volume,
    isMuted,
    publishPlayerTime,
    startTimePolling,
    stopTimePolling,
  ]);

  useEffect(() => {
    const player = playerRef.current;
    if (!playerReadyRef.current || !player || seekRequest.id === 0) return;
    player.seekTo(seekRequest.seconds, true);
  }, [seekRequest.id, seekRequest.seconds]);

  useEffect(
    () => () => {
      stopTimePolling();
      if (playerReadyTimeoutRef.current !== null) {
        window.clearTimeout(playerReadyTimeoutRef.current);
      }
      const activePlayer = playerRef.current;
      playerRef.current = null;
      playerReadyRef.current = false;
      activePlayer?.destroy();
    },
    [stopTimePolling]
  );

  return (
    <div className="mx-auto w-full min-w-[200px] max-w-[360px] lg:min-w-[320px] lg:max-w-none lg:flex-[0_1_583px] xl:flex-[0_1_604px]">
      <section
        aria-label={videoId ? 'YouTube video player' : emptyMessage}
        className="relative aspect-video w-full border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container"
      >
        {videoId ? (
          <div ref={mountRef} className="absolute inset-0" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-light-surface-container px-gutter-lg text-center text-light-on-surface dark:bg-dark-surface-container dark:text-dark-on-surface">
            <span className="font-headline text-title-lg font-bold">
              Pick a station or track to start
            </span>
          </div>
        )}
      </section>
      {(videoId || autoplayBlocked) && (
        <div className="mt-gutter-xs flex min-h-4 items-center justify-between gap-gutter-sm">
          {autoplayBlocked ? (
            <p role="status" className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Playback was blocked. Press Play again to start.
            </p>
          ) : (
            <span />
          )}
          {videoId && (
            <a
              href={`https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${title || 'video'} on YouTube`}
              className="shrink-0 font-label text-label-sm text-light-on-surface-variant underline decoration-light-outline-variant underline-offset-2 transition-colors hover:text-light-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:text-dark-on-surface-variant dark:decoration-dark-outline-variant dark:hover:text-dark-primary dark:focus-visible:outline-dark-primary"
            >
              YouTube
            </a>
          )}
        </div>
      )}
    </div>
  );
};
