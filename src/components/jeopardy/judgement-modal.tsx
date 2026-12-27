"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { GameData, Player, ValidatePlayerAnswerOutput, Category } from '@/lib/types';
import { validatePlayerAnswerAction } from '@/app/actions';

interface JudgementModalProps {
  gameData: GameData;
  categories: Category[];
  players: Player[];
  onJudgement: (isCorrect: boolean) => void;
}

export function JudgementModal({ gameData, categories, players, onJudgement }: JudgementModalProps) {
  const [aiResult, setAiResult] = useState<ValidatePlayerAnswerOutput | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  if (!gameData.gameState.activeClue || !gameData.gameState.buzzedPlayer?.playerId || gameData.gameState.buzzedPlayer.answer === null) {
    return null;
  }

  const { categoryIndex, clueIndex } = gameData.gameState.activeClue;
  const clue = categories[categoryIndex!].clues[clueIndex!];
  const player = players.find(p => p.id === gameData.gameState.buzzedPlayer!.playerId);
  const playerAnswer = gameData.gameState.buzzedPlayer.answer;

  if (!player) {
    // Player might have disconnected, or data is not synced yet.
    // Host can manually close this or we can handle it. For now, let's just not render.
    return null;
  }

  const handleAskAi = async () => {
    setIsLoadingAi(true);
    setAiResult(null);
    try {
      const result = await validatePlayerAnswerAction({
        correctAnswer: clue.answer,
        playerAnswer: playerAnswer!,
        clueText: clue.clueText,
      });
      setAiResult(result);
    } catch (error) {
      console.error("AI validation failed", error);
    } finally {
      setIsLoadingAi(false);
    }
  };
  
  const resetAndJudge = (isCorrect: boolean) => {
    setAiResult(null);
    setIsLoadingAi(false);
    onJudgement(isCorrect);
  }

  const stake = gameData.gameState.buzzedPlayer.wager || clue.value;

  return (
    <Dialog open={true}>
      <DialogContent hideClose className="border-4 bg-white sm:max-w-2xl">
        <DialogHeader className="space-y-1 text-left sm:text-left">
          <DialogTitle className="font-hand text-4xl font-normal leading-tight">{player.name} says</DialogTitle>
          <DialogDescription className="sr-only">
            Decide if the answer is right, for ${stake} in {categories[categoryIndex!].name}
          </DialogDescription>
          <p className="font-clue text-3xl font-semibold leading-tight [overflow-wrap:anywhere] md:text-4xl">{playerAnswer}</p>
        </DialogHeader>
        <div className="border-t-2 border-ink pt-3">
          <p>The answer on the card</p>
          <p className="font-clue text-2xl font-semibold leading-tight">{clue.answer}</p>
        </div>

        <div aria-live="polite">
          {isLoadingAi && <p>Checking the answer</p>}
          {aiResult && (
            <div className="bg-secondary p-4">
              <p className="font-bold">
                {aiResult.isCorrect ? 'The AI would accept this' : 'The AI would not accept this'}
                {aiResult.isPhrasedAsQuestion ? '' : ', and it was not phrased as a question'}
              </p>
              <p>{aiResult.feedback}</p>
            </div>
          )}
        </div>

        <DialogFooter className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:space-x-0">
          <Button size="lg" variant="tile" onClick={() => resetAndJudge(true)}>
            Correct, +${stake.toLocaleString('en-US')}
          </Button>
          <Button size="lg" variant="destructive" onClick={() => resetAndJudge(false)}>
            Wrong, −${stake.toLocaleString('en-US')}
          </Button>
          <Button variant="ghost" onClick={handleAskAi} disabled={isLoadingAi} className="col-span-2">
            Not sure? Ask the AI
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
