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
    PLAYING: number;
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
  onEnded: () => void;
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
  onEnded,
  onError,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YouTubePlayerInstance | null>(null);
  const playerReadyRef = useRef(false);
  const initializingRef = useRef(false);
  const loadedVideoIdRef = useRef<string | null>(null);
  const latestPropsRef = useRef({
    videoId,
    playRequested,
    playIntent,
    volume,
    isMuted,
    onPlayingChange,
    onEnded,
    onError,
  });
  const [apiReady, setApiReady] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);

  latestPropsRef.current = {
    videoId,
    playRequested,
    playIntent,
    volume,
    isMuted,
    onPlayingChange,
    onEnded,
    onError,
  };

  useEffect(() => {
    const player = playerRef.current;
    if (!playRequested || !videoId) {
      if (playerReadyRef.current && player) player.pauseVideo();
      return;
    }

    if (playerReadyRef.current && player) {
      player.setVolume(volume);
      if (isMuted) player.mute();
      else player.unMute();
      if (loadedVideoIdRef.current !== videoId) {
        loadedVideoIdRef.current = videoId;
        player.loadVideoById(videoId);
      } else {
        player.playVideo();
      }
      return;
    }

    if (initializingRef.current) return;
    initializingRef.current = true;
    setApiLoading(true);

    void loadYouTubeIframeApi()
      .then((api) => {
        if (!mountRef.current) return;
        if (playerRef.current) {
          initializingRef.current = false;
          setApiLoading(false);
          return;
        }
        const initialVideoId = latestPropsRef.current.videoId;
        if (!initialVideoId) {
          initializingRef.current = false;
          setApiLoading(false);
          return;
        }

        const instance = new api.Player(mountRef.current, {
          width: 356,
          height: 200,
          host: 'https://www.youtube-nocookie.com',
          videoId: initialVideoId,
          playerVars: {
            controls: 0,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: (event) => {
              playerRef.current = event.target;
              playerReadyRef.current = true;
              loadedVideoIdRef.current = initialVideoId;
              const iframe = event.target.getIframe();
              iframe.title = 'YouTube video player';
              iframe.style.width = '100%';
              iframe.style.height = '100%';
              iframe.style.display = 'block';
              setApiReady(true);
              setApiLoading(false);

              const current = latestPropsRef.current;
              event.target.setVolume(current.volume);
              if (current.isMuted) event.target.mute();
              else event.target.unMute();
              if (current.videoId && current.videoId !== initialVideoId) {
                loadedVideoIdRef.current = current.videoId;
                if (current.playRequested) event.target.loadVideoById(current.videoId);
                else event.target.cueVideoById(current.videoId);
              } else if (current.playRequested) {
                event.target.playVideo();
              }
            },
            onStateChange: (event) => {
              const isNowPlaying = event.data === api.PlayerState.PLAYING;
              latestPropsRef.current.onPlayingChange(isNowPlaying);
              if (event.data === api.PlayerState.ENDED) {
                latestPropsRef.current.onEnded();
              }
            },
            onError: (event) => {
              latestPropsRef.current.onError(
                new Error(`YouTube could not play this video (player error ${event.data}).`),
                false
              );
            },
            onAutoplayBlocked: () => {
              latestPropsRef.current.onPlayingChange(false);
            },
          },
        });

        playerRef.current = instance;
      })
      .catch((error: unknown) => {
        initializingRef.current = false;
        setApiLoading(false);
        latestPropsRef.current.onError(
          error instanceof Error ? error : new Error('Could not initialize the YouTube player.'),
          true
        );
      });
  }, [videoId, playRequested, playIntent, volume, isMuted]);

  useEffect(
    () => () => {
      playerRef.current?.destroy();
    },
    []
  );

  return (
    <section
      aria-label="YouTube video player"
      className="mx-auto w-full min-w-[200px] max-w-[356px] rounded-xl border border-light-outline-variant bg-light-surface-container/90 p-gutter-xs dark:border-dark-outline-variant dark:bg-dark-surface-container/90"
    >
      <div className="relative aspect-video min-h-[200px] w-full overflow-hidden rounded-lg bg-black">
        <div ref={mountRef} className="absolute inset-0" />
        {!apiReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-gutter-xs bg-dark-surface text-center text-dark-on-surface">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              smart_display
            </span>
            <span className="font-label text-label-md">
              {apiLoading ? 'Connecting to YouTube…' : emptyMessage}
            </span>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-gutter-sm px-gutter-xs pt-gutter-xs">
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          YouTube
        </span>
        <span className="min-w-0 truncate font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
          {title}
        </span>
      </div>
    </section>
  );
};
