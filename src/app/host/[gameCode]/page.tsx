"use client";

import { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { doc, collection, writeBatch } from 'firebase/firestore'; 
import { useFirestore, useDoc, useCollection, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase'; 
import type { GameData, Player, Category } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { GameBoard } from '@/components/jeopardy/game-board';
import { PlayerScoreboard } from '@/components/jeopardy/player-scoreboard';
import { QRCodeDisplay } from '@/components/jeopardy/qr-code-display';
import { Button } from '@/components/ui/button';
import { JudgementModal } from '@/components/jeopardy/judgement-modal';


export default function HostPage() {
  const params = useParams();
  const gameCode = params.gameCode as string;
  const firestore = useFirestore();
  const [showBoard, setShowBoard] = useState(false);

  const gameRef = useMemoFirebase(() => firestore ? doc(firestore, `games/${gameCode}`) : null, [firestore, gameCode]);
  const { data: gameData, isLoading: isGameLoading, error: gameError } = useDoc<GameData>(gameRef);

  const playersRef = useMemoFirebase(() => firestore ? collection(firestore, `games/${gameCode}/players`) : null, [firestore, gameCode]);
  const { data: players, isLoading: arePlayersLoading, error: playersError } = useCollection<Player>(playersRef);
  
  const categories: Category[] = useMemo(() => {
    if (!gameData?.categories) {
      return [];
    }
    
    let categoriesArray: any[] = [];
    if (Array.isArray(gameData.categories)) {
      categoriesArray = gameData.categories;
    } else if (typeof gameData.categories === 'object' && gameData.categories !== null) {
      categoriesArray = Object.entries(gameData.categories)
        .sort(([keyA], [keyB]) => parseInt(keyA) - parseInt(keyB))
        .map(([, value]) => value);
    }

    // Filter out invalid categories. An invalid category could be null, or an object without a name.
    return categoriesArray.filter(cat => cat && cat.name && Array.isArray(cat.clues));
  }, [gameData]);

  const handleSelectClue = (categoryIndex: number, clueIndex: number) => {
    if (!gameData || !gameRef) return;

    const newCategories = JSON.parse(JSON.stringify(categories));

    // Deactivate any other active clue
    for (const category of newCategories) {
      for (const clue of category.clues) {
        clue.active = false;
      }
    }
    
    newCategories[categoryIndex].clues[clueIndex].active = true;

    const updates = {
      'gameState.activeClue': { categoryIndex, clueIndex },
      'categories': newCategories,
    };
    updateDocumentNonBlocking(gameRef, updates);
  };

  const handleJudgement = (isCorrect: boolean) => {
    if (!gameData?.gameState?.activeClue || !gameData?.gameState?.buzzedPlayer?.playerId || !gameRef || !firestore) return;

    const { categoryIndex, clueIndex } = gameData.gameState.activeClue;
    if (categoryIndex === null || clueIndex === null) return;
    
    // Check if the indices are valid for the current categories array
    if (categoryIndex >= categories.length || !categories[categoryIndex] || clueIndex >= categories[categoryIndex].clues.length) {
      console.error("Invalid activeClue indices detected during judgement.", { categoryIndex, clueIndex });
      // Reset the game state to a safe default
      updateDocumentNonBlocking(gameRef, {
        'gameState.activeClue': null,
        'gameState.buzzedPlayer': null,
      });
      return;
    }

    const { playerId } = gameData.gameState.buzzedPlayer;
    const clue = categories[categoryIndex].clues[clueIndex];
    
    const playerDocRef = doc(firestore, `games/${gameCode}/players/${playerId}`);
    
    const player = players?.find(p => p.id === playerId);
    if (!player) return;

    const scoreChange = isCorrect ? clue.value : -clue.value;
    const newScore = player.score + scoreChange;
    
    const gameUpdates: any = {
      'gameState.buzzedPlayer': null
    };

    const batch = writeBatch(firestore);

    if (isCorrect) {
      const newCategories = JSON.parse(JSON.stringify(categories));
      newCategories[categoryIndex].clues[clueIndex].answered = true;
      newCategories[categoryIndex].clues[clueIndex].active = false;
      gameUpdates.categories = newCategories;
      gameUpdates['gameState.activeClue'] = null;
      gameUpdates['gameState.boardControl'] = playerId;
    }
    
    batch.update(playerDocRef, { score: newScore });
    batch.update(gameRef, gameUpdates);
    batch.commit().catch(e => console.error("Judgement failed", e));
  };
  
  const handleNoAnswer = () => {
    if (!gameData?.gameState?.activeClue || !gameRef) return;
    const { categoryIndex, clueIndex } = gameData.gameState.activeClue;
    if (categoryIndex === null || clueIndex === null) return;

    // Check if the indices are valid for the current categories array
    if (categoryIndex >= categories.length || !categories[categoryIndex] || clueIndex >= categories[categoryIndex].clues.length) {
      console.error("Invalid activeClue indices detected for no-answer.", { categoryIndex, clueIndex });
      // Reset the game state to a safe default
      updateDocumentNonBlocking(gameRef, {
        'gameState.activeClue': null,
        'gameState.buzzedPlayer': null,
      });
      return;
    }

    const newCategories = JSON.parse(JSON.stringify(categories));
    newCategories[categoryIndex].clues[clueIndex].answered = true;
    newCategories[categoryIndex].clues[clueIndex].active = false;
    
    const updates = {
      categories: newCategories,
      'gameState.activeClue': null,
      'gameState.buzzedPlayer': null,
    };
    updateDocumentNonBlocking(gameRef, updates);
  }
  
  const loading = isGameLoading || arePlayersLoading;
  const error = gameError || playersError;

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-16 w-16 animate-spin text-primary" /></div>;
  }

  if (error) {
    return <div className="flex items-center justify-center min-h-screen text-destructive text-xl">{error.message}</div>;
  }

  if (!gameData) {
    return <div className="flex items-center justify-center min-h-screen text-muted-foreground text-xl">Game not found. Please check the game code.</div>;
  }
  
  const playersArray = players || [];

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
                categories={categories}
                onSelectClue={handleSelectClue}
                activeClue={gameData.gameState?.activeClue}
              />
            </div>
            <div className="w-full md:w-80 flex-shrink-0">
              <PlayerScoreboard players={playersArray} />
              {gameData.gameState.activeClue && (
                 <Button onClick={handleNoAnswer} variant="outline" className="w-full mt-4">
                    Mark as No Answer
                 </Button>
              )}
            </div>
          </>
        )}
      </main>

      {gameData.gameState?.buzzedPlayer?.answer && (
        <JudgementModal
          gameData={gameData}
          categories={categories}
          players={playersArray}
          onJudgement={handleJudgement}
        />
      )}
    </div>
  );
}
