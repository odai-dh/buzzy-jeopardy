import type { ReactNode } from 'react';

/** Full-screen notice for loading and error states. */
export function ScreenMessage({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div role="status" className="lights-down flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <p className="max-w-2xl text-balance font-headline text-4xl font-extrabold leading-none md:text-6xl">{children}</p>
      {action}
    </div>
  );
}
