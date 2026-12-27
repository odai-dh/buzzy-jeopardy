"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ClueScreen, ClueText, GameBoard } from "@/components/jeopardy/game-board";
import { demoBoard } from "@/lib/demo-board";
import { cn, formatScore } from "@/lib/utils";

interface OpenClue {
  categoryIndex: number;
  clueIndex: number;
}

export function DemoRound({ className }: { className?: string }) {
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<OpenClue | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const actionRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) actionRef.current?.focus({ preventScroll: true });
  }, [open, isRevealed]);

  const categories = demoBoard.map((category, c) => ({
    name: category.name,
    clues: category.clues.map((clue, i) => ({ value: clue.value, answered: answered.has(`${c}-${i}`) })),
  }));
  const clue = open && demoBoard[open.categoryIndex].clues[open.clueIndex];
  const isOver = answered.size === 25;

  const finish = (change: number) => {
    if (!open) return;
    setAnswered((previous) => new Set(previous).add(`${open.categoryIndex}-${open.clueIndex}`));
    setScore((previous) => previous + change);
    setOpen(null);
  };

  const restart = () => {
    setAnswered(new Set());
    setScore(0);
  };

  return (
    <div className={cn("flex flex-col", className)}>
      <GameBoard
        categories={categories}
        className="min-h-0 flex-1"
        onSelectClue={(categoryIndex, clueIndex) => {
          setIsRevealed(false);
          setOpen({ categoryIndex, clueIndex });
        }}
      >
        {open && clue ? (
          <ClueScreen
            {...open}
            categoryCount={demoBoard.length}
            heading={`${demoBoard[open.categoryIndex].name} for $${clue.value}`}
            footer={
              <div className="flex justify-center gap-3">
                {isRevealed ? (
                  <>
                    <Button ref={actionRef} variant="stage" size="lg" onClick={() => finish(clue.value)}>
                      I got it
                    </Button>
                    <Button variant="outline" size="lg" onClick={() => finish(-clue.value)}>
                      I missed it
                    </Button>
                  </>
                ) : (
                  <Button ref={actionRef} variant="stage" size="lg" onClick={() => setIsRevealed(true)}>
                    Show the answer
                  </Button>
                )}
              </div>
            }
          >
            <ClueText>{clue.clueText}</ClueText>
            <p aria-live="polite" className="min-h-[1.3em] font-clue text-2xl font-semibold text-value md:text-4xl">
              {isRevealed && clue.answer}
            </p>
          </ClueScreen>
        ) : isOver ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-tile text-white">
            <p className="font-headline text-6xl font-black uppercase leading-none md:text-8xl">
              You finished on {formatScore(score)}
            </p>
            <Button variant="stage" size="lg" onClick={restart}>
              Play it again
            </Button>
          </div>
        ) : null}
      </GameBoard>
      {/* Your score, once you have played a square */}
      <p aria-live="polite" className="h-8 pt-1.5 text-right font-bold">
        {answered.size > 0 && !isOver && <>Your score: {formatScore(score)}</>}
      </p>
    </div>
  );
}
