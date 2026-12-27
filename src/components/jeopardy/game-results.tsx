"use client";

import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Lectern } from '@/components/jeopardy/player-scoreboard';
import type { Player } from '@/lib/types';
import { formatScore } from '@/lib/utils';

interface GameResultsProps {
  players: Player[];
  onNewGame?: () => void;
}

export function GameResults({ players, onNewGame }: GameResultsProps) {
  const sortedPlayers = useMemo(() => {
    return [...players].sort((a, b) => b.score - a.score);
  }, [players]);

  const winners = sortedPlayers.filter((player) => player.score === sortedPlayers[0].score);
  const others = sortedPlayers.slice(winners.length);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col justify-center gap-8 px-4 py-8">
      <h1 className="font-headline text-[clamp(4.5rem,15vw,12rem)] font-black uppercase leading-[0.8]">
        {winners.length === 0 ? 'Game over' : winners.length === 1 ? 'We have a winner' : 'It’s a tie'}
      </h1>

      <div className="flex flex-wrap gap-4">
        {winners.map((player) => (
          <Lectern
            key={player.id}
            name={<span className="text-6xl leading-snug md:text-7xl md:leading-snug">{player.name}</span>}
            score={player.score}
            className="min-w-64 max-w-full flex-1 border-8 [&>p]:py-3 [&>p]:text-7xl md:[&>p]:text-8xl"
          />
        ))}
      </div>

      {others.length > 0 && (
        <ol start={winners.length + 1} className="border-t-4 border-ink text-2xl">
          {others.map((player, index) => (
            <li key={player.id} className="flex items-baseline gap-4 border-b-2 border-ink py-2">
              <span className="w-[2ch] font-headline text-4xl font-black">{winners.length + index + 1}</span>
              <span className="min-w-0 flex-1 truncate font-hand text-4xl">{player.name}</span>
              <span className="font-headline text-4xl font-black">{formatScore(player.score)}</span>
            </li>
          ))}
        </ol>
      )}

      {onNewGame && (
        <Button onClick={onNewGame} size="lg" className="self-start">
          Make a new board
        </Button>
      )}
    </main>
  );
}
