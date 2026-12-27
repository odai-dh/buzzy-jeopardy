"use client";

import type { ReactNode } from 'react';
import type { Player } from '@/lib/types';
import { cn, formatScore } from '@/lib/utils';

/** A contestant's desk: the score up top, their name in marker below. */
export function Lectern({ name, score, note, isLit, className }: {
  name: ReactNode;
  score?: number;
  /** Leave undefined for no note strip, or null to keep its space empty. */
  note?: string | null;
  isLit?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('flex min-w-0 flex-col border-4 border-ink bg-ink text-center', isLit && 'border-stage', className)}>
      {score !== undefined && (
        <p className={cn('bg-tile px-3 py-1 font-headline text-4xl font-black leading-none text-white', score < 0 && 'bg-buzzer')}>
          {formatScore(score)}
        </p>
      )}
      <div className="flex flex-1 items-center justify-center bg-white px-3 py-1.5 text-ink">
        <span className="min-w-0 truncate font-hand text-3xl leading-snug">{name}</span>
      </div>
      {note !== undefined && (
        <p className={cn('min-h-7 px-2 py-0.5 text-base font-bold leading-6 text-ink', note && 'bg-stage')}>{note}</p>
      )}
    </div>
  );
}

interface PlayerScoreboardProps {
  players: Player[];
  highlightedPlayerId?: string;
  buzzedPlayerId?: string;
}

export function PlayerScoreboard({ players, highlightedPlayerId, buzzedPlayerId }: PlayerScoreboardProps) {
  // Desks keep their place when scores change, so people can find themselves.
  const seated = [...players].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <ul aria-label="Scores" className="flex items-stretch gap-2 overflow-x-auto md:justify-center md:gap-3">
      {seated.map((player) => {
        const isBuzzed = buzzedPlayerId === player.id;
        const isPicking = !buzzedPlayerId && highlightedPlayerId === player.id;
        return (
          <li key={player.id} className="flex w-36 shrink-0 md:w-auto md:min-w-0 md:max-w-60 md:flex-1">
            <Lectern
              className="w-full"
              name={player.name}
              score={player.score}
              isLit={isBuzzed || isPicking}
              note={isBuzzed ? 'Buzzed in' : isPicking ? 'Picks next' : null}
            />
          </li>
        );
      })}
    </ul>
  );
}
