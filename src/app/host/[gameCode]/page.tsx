"use client";

import { useEffect, useState } from 'react';
import { ref, onValue, set, update } from 'firebase/database';
import { db } from '@/lib/firebase';
import type { GameData, Player } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { GameBoard } from '@/components/jeopardy/game-board';
import { PlayerScoreboard } from '@/components/jeopardy/player-scoreboard';
import { QRCodeDisplay } from '@/components/jeopardy/qr-code-display';
import { Button } from '@/components/ui/button';
import { JudgementModal } from '@/components/jeopardy/judgement-modal';

export default function HostPage({ params }: { params: { gameCode: string } }) {
  const { gameCode } = params;
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBoard, setShowBoard] = useState(false);

  useEffect(() => {
    const gameRef = ref(db, `games/${gameCode}`);
    const unsubscribe = onValue(gameRef, (snapshot) => {
      if (snapshot.exists()) {
        setGameData(snapshot.val());
        setError(null);
      } else {
        setError("Game not found. Please check the game code.");
        setGameData(null);
      }
      setLoading(false);
    }, (err) => {
      console.error(err);
      setError("An error occurred while fetching game data.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [gameCode]);

  const handleSelectClue = (categoryIndex: number, clueIndex: number) => {
    if (!gameData) return;
    const updates: any = {};
    updates[`/games/${gameCode}/gameState/activeClue`] = { categoryIndex, clueIndex };
    updates[`/games/${gameCode}/categories/${categoryIndex}/clues/${clueIndex}/active`] = true;
    update(ref(db), updates);
  };

  const handleJudgement = (isCorrect: boolean) => {
    if (!gameData?.gameState?.activeClue || !gameData?.gameState?.buzzedPlayer?.playerId) return;

    const { categoryIndex, clueIndex } = gameData.gameState.activeClue;
    const { playerId } = gameData.gameState.buzzedPlayer;
    const clue = gameData.categories[categoryIndex].clues[clueIndex];
    const player = gameData.players[playerId];

    const scoreChange = isCorrect ? clue.value : -clue.value;
    const newScore = player.score + scoreChange;
    
    const updates: any = {};
    updates[`/games/${gameCode}/players/${playerId}/score`] = newScore;
    updates[`/games/${gameCode}/gameState/buzzedPlayer`] = null; // Reset buzzed player
    
    if (isCorrect) {
      updates[`/games/${gameCode}/categories/${categoryIndex}/clues/${clueIndex}/answered`] = true;
      updates[`/games/${gameCode}/gameState/activeClue`] = null; // Clue is done
      updates[`/games/${gameCode}/gameState/boardControl`] = playerId; // Give board control
    }
    // If incorrect, activeClue remains so others can buzz in.
    
    update(ref(db), updates);
  };
  
  const handleNoAnswer = () => {
    if (!gameData?.gameState?.activeClue) return;
    const { categoryIndex, clueIndex } = gameData.gameState.activeClue;
     const updates: any = {};
    updates[`/games/${gameCode}/categories/${categoryIndex}/clues/${clueIndex}/answered`] = true;
    updates[`/games/${gameCode}/gameState/activeClue`] = null;
    updates[`/games/${gameCode}/gameState/buzzedPlayer`] = null;
    update(ref(db), updates);
  }


  if (loading) {
    return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-16 w-16 animate-spin text-primary" /></div>;
  }

  if (error) {
    return <div className="flex items-center justify-center min-h-screen text-destructive text-xl">{error}</div>;
  }

  if (!gameData) {
    return <div className="flex items-center justify-center min-h-screen text-muted-foreground text-xl">Waiting for game data...</div>;
  }
  
  const playersArray = gameData.players ? Object.values(gameData.players) : [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="p-4 bg-primary text-primary-foreground shadow-md">
        <h1 className="text-3xl font-headline text-center">JeopardyVerse Host</h1>
        <p className="text-center text-primary-foreground/80">Game Code: <span className="font-bold text-accent">{gameCode}</span></p>
      </header>
      
      <main className="flex flex-col md:flex-row p-4 gap-4">
        {!showBoard ? (
          <div className="w-full flex flex-col items-center justify-center gap-8 text-center p-8 border-2 border-dashed rounded-lg">
            <h2 className="text-4xl font-headline text-primary">Waiting for Players...</h2>
            <QRCodeDisplay gameCode={gameCode} />
            <PlayerScoreboard players={playersArray} />
            <Button size="lg" onClick={() => setShowBoard(true)} disabled={playersArray.length === 0}>
              {playersArray.length === 0 ? "Waiting for players to join" : "Start Game"}
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-grow">
              <GameBoard 
                categories={gameData.categories}
                onSelectClue={handleSelectClue}
                activeClue={gameData.gameState?.activeClue}
              />
            </div>
            <div className="w-full md:w-80 flex-shrink-0">
              <PlayerScoreboard players={playersArray} />
              <Button onClick={handleNoAnswer} variant="outline" className="w-full mt-4" disabled={!gameData.gameState.activeClue}>
                Mark as No Answer
              </Button>
            </div>
          </>
        )}
      </main>

      {gameData.gameState?.buzzedPlayer?.answer && (
        <JudgementModal
          gameData={gameData}
          onJudgement={handleJudgement}
        />
      )}
    </div>
  );
}
