"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, CheckCircle, XCircle, BrainCircuit } from 'lucide-react';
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

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-[425px] glass-card border-border">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl text-gradient-primary">{player.name} Buzzed In!</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            For ${clue.value} in category "{categories[categoryIndex!].name}"
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Player's Answer:</p>
            <p className="text-lg font-semibold">"{playerAnswer}"</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Correct Answer:</p>
            <p className="text-lg font-semibold">"{clue.answer}"</p>
          </div>

          {isLoadingAi && (
            <div className="flex items-center justify-center p-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p className="ml-2">AI is thinking...</p>
            </div>
          )}

          {aiResult && (
             <Alert variant={aiResult.isCorrect ? "default" : "destructive"} className="bg-muted/50">
                <div className="flex items-center gap-2">
                    {aiResult.isCorrect ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    <AlertTitle>AI Suggestion</AlertTitle>
                </div>
              <AlertDescription className="pl-6">
                <p><strong>Correctness:</strong> {aiResult.isCorrect ? 'Correct' : 'Incorrect'}</p>
                <p><strong>Is Question:</strong> {aiResult.isPhrasedAsQuestion ? 'Yes' : 'No'}</p>
                <p><strong>Feedback:</strong> {aiResult.feedback}</p>
              </AlertDescription>
            </Alert>
          )}
        </div>
        <DialogFooter className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Button variant="destructive" onClick={() => resetAndJudge(false)}>Incorrect</Button>
          <Button variant="outline" onClick={handleAskAi} disabled={isLoadingAi} className="border-border hover:bg-secondary">
            <BrainCircuit className="mr-2 h-4 w-4" /> Ask AI
          </Button>
          <Button className="gradient-cool hover:opacity-90 border-0" onClick={() => resetAndJudge(true)}>Correct</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
