import React from 'react';

export const NotFoundView: React.FC = () => (
  <main className="flex min-h-[70vh] flex-col items-center justify-center gap-gutter-md px-gutter-md text-center">
    <span
      className="font-mono text-mono-lg text-light-primary dark:text-dark-primary"
      aria-hidden="true"
    >
      404
    </span>
    <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
      This page could not be found
    </h1>
    <p className="max-w-md font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
      The page may have moved, or the address may be incorrect.
    </p>
    <a
      href={import.meta.env.BASE_URL}
      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-md text-light-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:bg-dark-primary dark:text-dark-on-primary dark:focus-visible:ring-dark-primary"
    >
      Return to MochiFM
    </a>
  </main>
);
