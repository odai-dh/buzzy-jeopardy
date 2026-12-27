"use client";

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { doc, runTransaction } from 'firebase/firestore';
import { useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import type { GameData, Player, Clue } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ClueText } from '@/components/jeopardy/game-board';
import { Lectern } from '@/components/jeopardy/player-scoreboard';
import { ScreenMessage } from '@/components/jeopardy/screen-message';
import { cn } from '@/lib/utils';

interface PlayerViewProps {
  gameCode: string;
}

export function PlayerView({ gameCode }: PlayerViewProps) {
  const router = useRouter();
  const firestore = useFirestore();
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [iHaveBuzzed, setIHaveBuzzed] = useState(false);
  const [answer, setAnswer] = useState('');

  useEffect(() => {
    const storedPlayerId = localStorage.getItem(`jeopardy-player-${gameCode}`);
    if (!storedPlayerId) {
      router.push(`/join?code=${gameCode}`);
    } else {
      setPlayerId(storedPlayerId);
    }
  }, [gameCode, router]);

  const gameRef = useMemoFirebase(() => firestore ? doc(firestore, `games/${gameCode}`) : null, [firestore, gameCode]);
  const { data: gameData, isLoading: isGameLoading } = useDoc<GameData>(gameRef);

  const playerRef = useMemoFirebase(() => (firestore && playerId) ? doc(firestore, `games/${gameCode}/players/${playerId}`) : null, [firestore, gameCode, playerId]);
  const { data: player, isLoading: isPlayerLoading } = useDoc<Player>(playerRef);


  useEffect(() => {
    if (gameData && gameData.gameState?.buzzedPlayer?.playerId !== playerId) {
      setIHaveBuzzed(false);
      setAnswer('');
    }
     if (gameData?.gameState?.buzzedPlayer?.playerId === playerId) {
      setIHaveBuzzed(true);
    }
  }, [gameData, playerId]);

  const activeClue: (Clue & { categoryName: string }) | null = useMemo(() => {
    if (!gameData?.gameState?.activeClue) return null;
    const { categoryIndex, clueIndex } = gameData.gameState.activeClue;
    if (categoryIndex === null || clueIndex === null) return null;
    const category = gameData.categories[categoryIndex];
    const clue = category.clues[clueIndex];
    return { ...clue, categoryName: category.name };
  }, [gameData]);

  const canBuzz = useMemo(() => {
    // Can't buzz on Daily Doubles - they're auto-assigned
    if (activeClue?.isDailyDouble) return false;
    return activeClue && !activeClue.answered && !gameData?.gameState?.buzzedPlayer;
  }, [activeClue, gameData]);
  
  const isMyDailyDouble = useMemo(() => {
    return activeClue?.isDailyDouble &&
           gameData?.gameState?.buzzedPlayer?.playerId === playerId &&
           !gameData?.gameState?.buzzedPlayer?.answer;
  }, [activeClue, gameData, playerId]);

  const someoneElseBuzzed = useMemo(() => {
    const buzzedPlayer = gameData?.gameState?.buzzedPlayer;
    return activeClue &&
           !activeClue.isDailyDouble &&
           buzzedPlayer &&
           buzzedPlayer.playerId !== playerId;
  }, [activeClue, gameData, playerId]);

  const isMyTurn = useMemo(() => {
    return gameData?.gameState?.boardControl === playerId;
  }, [gameData, playerId]);

  const handleBuzz = async () => {
    if (!canBuzz || !playerId || !player || !gameRef) return;
    
    try {
      await runTransaction(firestore, async (transaction) => {
        const gameDoc = await transaction.get(gameRef);
        if (!gameDoc.exists()) {
          throw "Game does not exist!";
        }
        const currentData = gameDoc.data() as GameData;
        if (currentData.gameState.buzzedPlayer === null) {
          transaction.update(gameRef, { 
            "gameState.buzzedPlayer": { playerId: playerId, answer: null, playerName: player.name },
            // Restart the clock, or a late buzz is cancelled before they can answer
            "gameState.timerStartedAt": Date.now(),
          });
          setIHaveBuzzed(true);
        }
      });
    } catch (e) {
      console.error("Buzz-in failed: ", e);
    }
  };

  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!iHaveBuzzed || answer.trim() === '' || !gameRef) return;
    updateDocumentNonBlocking(gameRef, { 'gameState.buzzedPlayer.answer': answer });
  };
  
  const isLoading = isGameLoading || isPlayerLoading;

  if (isLoading || !player) {
    return <ScreenMessage>Finding your seat</ScreenMessage>;
  }

  const buzzedPlayer = gameData?.gameState?.buzzedPlayer;
  const wager = activeClue?.isDailyDouble ? buzzedPlayer?.wager : undefined;
  const isAnswering = iHaveBuzzed || isMyDailyDouble;
  const hasAnswered = Boolean(buzzedPlayer?.answer);
  const isPicking = isMyTurn && !activeClue;
  const isOver = Boolean(gameData?.gameState?.gameEnded);

  // The whole screen changes colour with your turn, so you can tell at a glance.
  const isLit = !isOver && (isAnswering || isPicking);

  let message: React.ReactNode;
  if (isOver) {
    message = <Shout detail="The final scores are on the big screen.">{gameData?.winnerId === playerId ? 'You won!' : 'That’s the game'}</Shout>;
  } else if (isAnswering) {
    message = (
      <div className="w-full max-w-md space-y-5 self-start">
        {activeClue && (
          <div className="space-y-2">
            <p className="font-headline text-2xl font-extrabold uppercase leading-none">
              {wager ? `Daily Double for $${wager.toLocaleString('en-US')}` : `${activeClue.categoryName} for $${activeClue.value}`}
            </p>
            <p className="font-clue text-xl font-semibold leading-snug">{activeClue.clueText}</p>
          </div>
        )}
        {hasAnswered ? (
          <div className="border-t-4 border-ink pt-4">
            <p className="font-hand text-4xl [overflow-wrap:anywhere]">{buzzedPlayer?.answer}</p>
            <p className="pt-2 text-lg">The host is deciding.</p>
          </div>
        ) : (
          <form onSubmit={handleAnswerSubmit} className="space-y-3">
            <label htmlFor="answer" className="sr-only">
              Your answer
            </label>
            <Input
              id="answer"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="What is…"
              autoComplete="off"
              autoFocus
              className="h-16 text-2xl"
            />
            <Button type="submit" className="w-full" size="lg" disabled={answer.trim() === ''}>
              Send answer
            </Button>
          </form>
        )}
      </div>
    );
  } else if (someoneElseBuzzed) {
    message = <Shout detail="Hands off the buzzer.">{buzzedPlayer?.playerName} got there first</Shout>;
  } else if (activeClue && activeClue.isDailyDouble && !wager) {
    message = (
      <Shout detail={isMyTurn ? 'Tell the host how much you are betting.' : 'Only the player who picked it can answer.'}>
        Daily Double
      </Shout>
    );
  } else if (activeClue) {
    message = (
      <div className="board flex h-full w-full flex-col items-center justify-center gap-3 bg-tile px-4 text-center">
        <p className="font-headline text-2xl font-extrabold uppercase leading-none text-value">
          {activeClue.categoryName} for ${activeClue.value}
        </p>
        <ClueText>{activeClue.clueText}</ClueText>
      </div>
    );
  } else if (isPicking) {
    message = <Shout detail="Call out a category and an amount.">Your pick</Shout>;
  } else {
    message = <Shout detail="Your buzzer lights up when a clue opens.">Watch the board</Shout>;
  }

  return (
    <div className={cn('flex h-dvh flex-col gap-4 p-4', isLit ? 'bg-stage text-ink' : 'lights-down')}>
      <header className="shrink-0">
        <Lectern name={player.name} score={player.score} className={isLit ? undefined : 'border-ink-raised'} />
      </header>

      <main aria-live="polite" className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto">
        {message}
      </main>

      {!isAnswering && !isOver && (
        <footer className="flex shrink-0 justify-center pb-6 pt-2">
          <button
            type="button"
            onClick={handleBuzz}
            disabled={!canBuzz}
            className={cn(
              'flex aspect-square touch-manipulation select-none items-center justify-center rounded-full font-headline font-black uppercase leading-none outline-none focus-visible:ring-8 focus-visible:ring-white',
              'h-[min(74vw,40dvh)] text-[min(22vw,12dvh)]',
              canBuzz ? 'buzzer bg-buzzer text-white' : isLit ? 'bg-ink/15 text-ink/50' : 'bg-ink-raised text-white/40'
            )}
          >
            Buzz
          </button>
        </footer>
      )}
    </div>
  );
}

function Shout({ children, detail }: { children: React.ReactNode; detail: string }) {
  return (
    <div className="text-center">
      <p className="text-balance font-headline text-6xl font-black uppercase leading-[0.88] [overflow-wrap:anywhere]">{children}</p>
      <p className="pt-3 text-lg">{detail}</p>
    </div>
  );
}
