import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-[0.22em] font-headline text-3xl font-black uppercase leading-none', className)}>
      <span aria-hidden className="mt-[-0.04em] h-[0.62em] w-[0.62em] rounded-full border-[0.09em] border-ink bg-buzzer" />
      BuzzyJeopardy
    </span>
  );
}

export function SiteHeader({ current }: { current?: 'how-to-play' | 'create' | 'join' }) {
  const link = 'inline-flex h-11 items-center underline-offset-4 hover:underline';
  return (
    <header className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-4 px-4 py-2 md:px-8">
      <Link href="/" className="inline-flex h-11 items-center">
        <Wordmark />
      </Link>
      <nav className="flex items-center gap-5 font-bold md:gap-7">
        <Link href="/how-to-play" aria-current={current === 'how-to-play' ? 'page' : undefined} className={cn(link, current === 'how-to-play' && 'underline')}>
          Rules
        </Link>
        <Link href="/create" aria-current={current === 'create' ? 'page' : undefined} className={cn(link, 'hidden sm:inline-flex', current === 'create' && 'underline')}>
          Host a game
        </Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-[1500px] px-4 py-5 text-sm md:px-8">
      Made by{' '}
      <a href="https://www.odaidh.dev/" target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-2">
        Odai
      </a>{' '}
      for game nights. Inspired by the TV show, not connected to it.
    </footer>
  );
}
