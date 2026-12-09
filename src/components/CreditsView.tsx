import React from 'react';
import { ChannelAvatar } from './ChannelModal';

interface CreditChannel {
  name: string;
  handle: string;
  avatar: string;
  url: string;
}

interface CreditsViewProps {
  channels: CreditChannel[];
}

export const CreditsView: React.FC<CreditsViewProps> = ({ channels }) => (
  <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-gutter-lg pb-60 md:gap-section md:pb-36">
    <header className="flex flex-col gap-gutter-xs">
      <h1 className="font-headline text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface md:text-headline-lg">
        About &amp; credits
      </h1>
      <p className="max-w-3xl font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Music is streamed directly from YouTube and remains hosted by its creators. MochiFM does not
        download or rehost audio.
      </p>
    </header>

    <section aria-labelledby="featured-channels-heading" className="flex flex-col gap-gutter-md">
      <h2
        id="featured-channels-heading"
        className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
      >
        Featured channels
      </h2>
      {channels.length > 0 ? (
        <ul className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2 md:gap-gutter-md">
          {channels.map((channel) => (
            <li
              key={channel.handle}
              className="flex items-center gap-gutter-md rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-md dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
            >
              <ChannelAvatar
                src={channel.avatar}
                alt={`${channel.name} profile picture`}
                initials={channel.name
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((word) => word[0])
                  .join('')
                  .toUpperCase()}
                className="h-14 w-14 shrink-0 rounded-full border border-light-outline-variant object-cover dark:border-dark-outline-variant"
              />
              <div className="flex min-w-0 flex-col gap-gutter-xs">
                <a
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate font-headline text-title-md text-light-primary underline decoration-light-primary underline-offset-4 hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:text-dark-primary dark:decoration-dark-primary dark:hover:text-dark-on-surface dark:focus-visible:ring-dark-primary"
                >
                  {channel.name}
                </a>
                <span className="truncate font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {channel.handle}
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md font-body text-body-md text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface-variant">
          No channels are currently approved for inclusion.
        </p>
      )}
    </section>

    <p className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md font-body text-body-md text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface-variant">
      For music removal requests, please contact the project maintainer through the{' '}
      <a
        href="https://github.com/Shaurya8425/MochiFM/issues/new"
        target="_blank"
        rel="noopener noreferrer"
        className="font-label text-light-primary underline decoration-light-primary underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:text-dark-primary dark:decoration-dark-primary dark:focus-visible:ring-dark-primary"
      >
        MochiFM issue form
      </a>
      .
    </p>
  </main>
);
