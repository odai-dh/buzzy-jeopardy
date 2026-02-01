"use client";

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { doc, runTransaction } from 'firebase/firestore';
import { useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import type { GameData, Player, Clue } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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
            "gameState.buzzedPlayer": { playerId: playerId, answer: null, playerName: player.name } 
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
    return <div className="flex items-center justify-center min-h-screen gradient-game-bg"><Loader2 className="h-16 w-16 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex flex-col h-screen gradient-game-bg p-4">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 right-10 w-48 h-48 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-10 w-64 h-64 bg-accent/20 rounded-full blur-3xl animate-pulse delay-500" />
      </div>
      
      <header className={`relative z-10 flex-shrink-0 pb-4 border-b-2 ${isMyTurn ? 'border-accent' : 'border-border'}`}>
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold font-headline">{player.name}</h1>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Score</p>
            <p className={`text-3xl font-bold font-headline ${player.score < 0 ? 'text-destructive' : 'text-gradient-accent'}`}>
              ${player.score.toLocaleString()}
            </p>
          </div>
        </div>
        {isMyTurn && !activeClue && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-center"
          >
            <span className="px-3 py-1 rounded-full text-sm font-bold bg-accent text-background">
              Your turn to pick!
            </span>
          </motion.div>
        )}
      </header>

      <main className="relative z-10 flex-grow flex items-center justify-center">
        <AnimatePresence>
          {iHaveBuzzed || isMyDailyDouble ? (
            <motion.div key="answer" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="w-full max-w-md">
              <Card className="glass-card border-border">
                <CardHeader>
                  <CardTitle className="text-center font-headline text-2xl text-gradient-primary">
                    {activeClue?.isDailyDouble ? 'DAILY DOUBLE!' : 'What is...?'}
                  </CardTitle>
                  {activeClue?.isDailyDouble && gameData?.gameState?.buzzedPlayer?.wager && (
                    <p className="text-center text-lg text-accent font-bold">
                      Wagering: ${gameData.gameState.buzzedPlayer.wager.toLocaleString()}
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  {activeClue?.isDailyDouble && gameData?.gameState?.buzzedPlayer?.wager && (
                    <p className="text-xl md:text-2xl font-body leading-relaxed text-center mb-4 p-3 bg-secondary/50 rounded-lg">
                      {activeClue.clueText}
                    </p>
                  )}
                  <form onSubmit={handleAnswerSubmit} className="space-y-4">
                    <Input
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="Your answer..."
                      autoFocus
                      className="text-center text-lg h-12 bg-secondary border-border"
                      disabled={!!gameData?.gameState?.buzzedPlayer?.answer}
                    />
                    <Button type="submit" className="w-full gradient-primary hover:opacity-90" size="lg" disabled={!!gameData?.gameState?.buzzedPlayer?.answer}>
                      {gameData?.gameState?.buzzedPlayer?.answer ? 'Waiting for Judgement...' : 'Submit Answer'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          ) : someoneElseBuzzed ? (
            <motion.div key="someone-buzzed" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="w-full max-w-lg">
              <Card className="shadow-2xl text-center glass-card border-2 border-accent glow-accent">
                <CardHeader>
                  <CardTitle className="font-headline text-gradient-accent text-2xl">
                    {gameData?.gameState?.buzzedPlayer?.playerName} buzzed in!
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <p className="text-xl text-muted-foreground">Waiting for their answer...</p>
                </CardContent>
              </Card>
            </motion.div>
          ) : activeClue ? (
            <motion.div key="clue" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="w-full max-w-lg">
              <Card className="shadow-2xl text-center glass-card border-2 border-primary glow-primary">
                <CardHeader>
                  <CardTitle className="font-headline gradient-primary text-primary-foreground p-2 rounded-t-md">
                    {activeClue.isDailyDouble && !gameData?.gameState?.buzzedPlayer?.wager
                      ? "DAILY DOUBLE!"
                      : `${activeClue.categoryName.toUpperCase()} - $${activeClue.value}`}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {activeClue.isDailyDouble && !gameData?.gameState?.buzzedPlayer?.wager ? (
                    <p className="text-xl text-muted-foreground">
                      {gameData?.gameState?.boardControl === playerId
                        ? "Host is collecting your wager..."
                        : "This is another player's Daily Double"}
                    </p>
                  ) : (
                    <p className="text-2xl md:text-3xl font-body leading-relaxed">{activeClue.clueText}</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ) : (
             <motion.div key="waiting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
              {isMyTurn ? (
                <div className="space-y-2">
                  <p className="text-3xl font-headline text-gradient-accent">Your turn!</p>
                  <p className="text-lg text-muted-foreground">Pick a clue from the board</p>
                </div>
              ) : (
                <p className="text-2xl text-muted-foreground animate-pulse">Waiting for next clue...</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 flex-shrink-0 flex items-center justify-center pt-4">
        <motion.div whileTap={{ scale: canBuzz ? 0.95 : 1 }}>
          <Button
            onClick={handleBuzz}
            disabled={!canBuzz}
            className="w-48 h-48 rounded-full text-3xl font-bold flex flex-col shadow-lg disabled:opacity-50 disabled:bg-muted disabled:shadow-none disabled:text-muted-foreground gradient-accent text-background hover:opacity-90 glow-accent border-0"
          >
            <Zap className="h-16 w-16" />
            BUZZ IN
          </Button>
        </motion.div>
      </footer>
    </div>
  );
}
