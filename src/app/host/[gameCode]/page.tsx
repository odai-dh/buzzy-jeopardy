"use client";

import { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, collection, writeBatch } from 'firebase/firestore'; 
import { useFirestore, useDoc, useCollection, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase'; 
import type { GameData, Player, Category } from '@/lib/types';
import { Loader2, Eye } from 'lucide-react';
import { GameBoard } from '@/components/jeopardy/game-board';
import { PlayerScoreboard } from '@/components/jeopardy/player-scoreboard';
import { QRCodeDisplay } from '@/components/jeopardy/qr-code-display';
import { Button } from '@/components/ui/button';
import { JudgementModal } from '@/components/jeopardy/judgement-modal';
import { DailyDoubleModal } from '@/components/jeopardy/daily-double-modal';
import { GameResults } from '@/components/jeopardy/game-results';
import { AnswerTimer } from '@/components/jeopardy/answer-timer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';


export default function HostPage() {
  const params = useParams();
  const router = useRouter();
  const gameCode = params.gameCode as string;
  const firestore = useFirestore();
  const [showBoard, setShowBoard] = useState(false);
  const [showDailyDouble, setShowDailyDouble] = useState(false);
  const [dailyDoublePlayer, setDailyDoublePlayer] = useState<Player | null>(null);
  const [revealedAnswer, setRevealedAnswer] = useState<string | null>(null);
  const thinkingMusicRef = useRef<HTMLAudioElement | null>(null);
  const clappingRef = useRef<HTMLAudioElement | null>(null);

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

  // Thinking music control
  useEffect(() => {
    if (!thinkingMusicRef.current) {
      thinkingMusicRef.current = new Audio('/jeopardy-thinking-music.mp3');
      thinkingMusicRef.current.loop = true;
    }

    const audio = thinkingMusicRef.current;
    const hasActiveClue = gameData?.gameState?.activeClue !== null;
    const hasBuzzedPlayer = gameData?.gameState?.buzzedPlayer !== null;
    const isDailyDouble = showDailyDouble;

    // Play music when clue is active and no one has buzzed (and not Daily Double wager phase)
    if (hasActiveClue && !hasBuzzedPlayer && !isDailyDouble) {
      audio.play().catch(() => {}); // Catch autoplay errors
    } else {
      audio.pause();
      audio.currentTime = 0;
    }

    return () => {
      audio.pause();
    };
  }, [gameData?.gameState?.activeClue, gameData?.gameState?.buzzedPlayer, showDailyDouble]);

  const handleSelectClue = (categoryIndex: number, clueIndex: number) => {
    if (!gameData || !gameRef) return;

    const clue = categories[categoryIndex].clues[clueIndex];
    
    // Check if this is a Daily Double and determine who gets to answer
    if (clue.isDailyDouble) {
      const playerWithControl = gameData.gameState.boardControl 
        ? players?.find(p => p.id === gameData.gameState.boardControl)
        : players?.[0]; // Default to first player if no control set
      
      if (playerWithControl) {
        setDailyDoublePlayer(playerWithControl);
        setShowDailyDouble(true);
        
        // Set the clue as active but don't open it yet
        const newCategories = JSON.parse(JSON.stringify(categories));
        for (const category of newCategories) {
          for (const c of category.clues) {
            c.active = false;
          }
        }
        newCategories[categoryIndex].clues[clueIndex].active = true;
        
        updateDocumentNonBlocking(gameRef, {
          'gameState.activeClue': { categoryIndex, clueIndex },
          'categories': newCategories,
        });
        return;
      }
    }

    const newCategories = JSON.parse(JSON.stringify(categories));

    // Deactivate any other active clue
    for (const category of newCategories) {
      for (const clue of category.clues) {
        clue.active = false;
      }
    }
    
    newCategories[categoryIndex].clues[clueIndex].active = true;

    const updates: any = {
      'gameState.activeClue': { categoryIndex, clueIndex },
      'categories': newCategories,
      'gameState.timerStartedAt': Date.now(),
    };
    
    setRevealedAnswer(null);
    updateDocumentNonBlocking(gameRef, updates);
  };

  const handleDailyDoubleWager = (wager: number) => {
    if (!gameRef || !dailyDoublePlayer || !gameData?.gameState?.activeClue) return;
    
    setShowDailyDouble(false);
    
    // Set the wager and auto-assign to the player
    updateDocumentNonBlocking(gameRef, {
      'gameState.buzzedPlayer': {
        playerId: dailyDoublePlayer.id,
        playerName: dailyDoublePlayer.name,
        answer: null,
        wager: wager,
        buzzedAt: Date.now(),
      },
      'gameState.timerStartedAt': Date.now(),
    });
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
        'gameState.timerStartedAt': null,
      });
      return;
    }

    const { playerId, wager } = gameData.gameState.buzzedPlayer;
    const clue = categories[categoryIndex].clues[clueIndex];
    
    const playerDocRef = doc(firestore, `games/${gameCode}/players/${playerId}`);
    
    const player = players?.find(p => p.id === playerId);
    if (!player) return;

    // Use wager if it's a Daily Double, otherwise use clue value
    const scoreValue = wager || clue.value;
    const scoreChange = isCorrect ? scoreValue : -scoreValue;
    const newScore = player.score + scoreChange;
    
    const gameUpdates: any = {
      'gameState.buzzedPlayer': null,
      'gameState.timerStartedAt': null,
    };

    const batch = writeBatch(firestore);

    // Always mark clue as answered and close it after any answer
    const newCategories = JSON.parse(JSON.stringify(categories));
    newCategories[categoryIndex].clues[clueIndex].answered = true;
    newCategories[categoryIndex].clues[clueIndex].active = false;
    gameUpdates.categories = newCategories;
    gameUpdates['gameState.activeClue'] = null;

    // Give board control based on answer result
    if (isCorrect) {
      // Correct answer: that player picks next
      gameUpdates['gameState.boardControl'] = playerId;
      // Play clapping sound
      if (!clappingRef.current) {
        clappingRef.current = new Audio('/clapping.mp3');
      }
      clappingRef.current.currentTime = 0;
      clappingRef.current.play().catch(() => {});
    } else {
      // Wrong answer: player with highest score picks next
      // Calculate scores after this change to find the leader
      const updatedScores = players?.map(p => ({
        id: p.id,
        score: p.id === playerId ? newScore : p.score
      })) || [];
      const leader = updatedScores.sort((a, b) => b.score - a.score)[0];
      if (leader) {
        gameUpdates['gameState.boardControl'] = leader.id;
      }
    }
    
    batch.update(playerDocRef, { score: newScore });
    batch.update(gameRef, gameUpdates);
    batch.commit().catch(e => console.error("Judgement failed", e));
    
    setRevealedAnswer(null);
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
        'gameState.timerStartedAt': null,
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
      'gameState.timerStartedAt': null,
    };
    updateDocumentNonBlocking(gameRef, updates);
    setRevealedAnswer(null);
  };

  const handleRevealAnswer = () => {
    if (!gameData?.gameState?.activeClue) return;
    const { categoryIndex, clueIndex } = gameData.gameState.activeClue;
    if (categoryIndex === null || clueIndex === null) return;
    const clue = categories[categoryIndex].clues[clueIndex];
    setRevealedAnswer(clue.answer);
  };

  const handleEndGame = () => {
    if (!gameRef) return;
    
    // Find winner
    const sortedPlayers = [...(players || [])].sort((a, b) => b.score - a.score);
    const winner = sortedPlayers[0];
    
    updateDocumentNonBlocking(gameRef, {
      'gameState.gameEnded': true,
      'winnerId': winner?.id || null,
      'gameState.activeClue': null,
      'gameState.buzzedPlayer': null,
      'gameState.timerStartedAt': null,
    });
  };

  const handleTimeUp = () => {
    if (gameData?.gameState?.buzzedPlayer && !gameData.gameState.buzzedPlayer.answer) {
      // Player didn't answer in time
      updateDocumentNonBlocking(gameRef!, {
        'gameState.buzzedPlayer': null,
        'gameState.timerStartedAt': null,
      });
    }
  };

  // Check if all clues are answered
  const allCluesAnswered = useMemo(() => {
    return categories.every(cat => cat.clues.every(clue => clue.answered));
  }, [categories]);

  useEffect(() => {
    if (allCluesAnswered && showBoard && !gameData?.gameState?.gameEnded && categories.length > 0) {
      // Auto-end game when all clues answered
      handleEndGame();
    }
  }, [allCluesAnswered, showBoard, gameData?.gameState?.gameEnded, categories.length]);
  
  const loading = isGameLoading || arePlayersLoading;
  const error = gameError || playersError;

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen gradient-game-bg"><Loader2 className="h-16 w-16 animate-spin text-primary" /></div>;
  }

  if (error) {
    return <div className="flex items-center justify-center min-h-screen gradient-game-bg text-destructive text-xl">{error.message}</div>;
  }

  if (!gameData) {
    return <div className="flex items-center justify-center min-h-screen gradient-game-bg text-muted-foreground text-xl">Game not found. Please check the game code.</div>;
  }
  
  const playersArray = players || [];
  const activeClueData = gameData.gameState?.activeClue 
    ? categories[gameData.gameState.activeClue.categoryIndex!]?.clues[gameData.gameState.activeClue.clueIndex!]
    : null;

  // Show game results if ended
  if (gameData.gameState?.gameEnded) {
    return <GameResults players={playersArray} onNewGame={() => router.push('/create')} />;
  }

  return (
    <div className="min-h-screen gradient-game-bg text-foreground">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-[hsl(var(--game-blue))]/10 rounded-full blur-3xl animate-pulse delay-700" />
      </div>

      <header className="relative z-10 p-4 gradient-primary shadow-lg glow-primary">
        <div className="flex items-center justify-center gap-3">
          <img src="/favicon_io/android-chrome-192x192.png" alt="BuzzyJeopardy" className="w-10 h-10" />
          <h1 className="text-3xl font-headline text-center text-white">BuzzyJeopardy Host</h1>
        </div>
        <p className="text-center text-white/80">Game Code: <span className="font-bold text-accent">{gameCode}</span></p>
      </header>
      
      <main className="relative z-10 flex flex-col md:flex-row p-4 gap-4">
        {!showBoard ? (
          <div className="w-full flex flex-col items-center justify-center gap-8 text-center p-8 border-2 border-dashed border-border rounded-lg glass">
            <h2 className="text-4xl font-headline text-gradient-primary">Waiting for Players...</h2>
            <QRCodeDisplay gameCode={gameCode} />
            <PlayerScoreboard players={playersArray} />
            <Button size="lg" onClick={() => setShowBoard(true)} disabled={playersArray.length === 0} className="gradient-accent text-background hover:opacity-90 glow-accent border-0">
              {playersArray.length === 0 ? "Waiting for players to join" : "Start Game"}
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-grow space-y-4">
              {/* Turn indicator */}
              {!gameData.gameState?.activeClue && gameData.gameState.boardControl && (
                <div className="p-4 rounded-lg bg-accent/20 border-2 border-accent text-center">
                  <p className="text-lg">
                    <span className="font-bold text-accent">
                      {playersArray.find(p => p.id === gameData.gameState.boardControl)?.name || 'Player'}
                    </span>
                    <span className="text-muted-foreground">&apos;s turn to pick a clue</span>
                  </p>
                </div>
              )}
              <GameBoard
                categories={categories}
                onSelectClue={handleSelectClue}
                activeClue={gameData.gameState?.activeClue}
              />
              
              {/* Active Clue Display with Timer */}
              {activeClueData && gameData.gameState?.activeClue && (
                <Card className="glass-card border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="text-accent">
                        {categories[gameData.gameState.activeClue.categoryIndex!].name} - ${activeClueData.value}
                      </span>
                      {activeClueData.isDailyDouble && (
                        <Badge className="gradient-accent text-background border-0">Daily Double</Badge>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-2xl font-body">{activeClueData.clueText}</p>
                    
                    {gameData.gameState.timerStartedAt && !gameData.gameState.buzzedPlayer?.answer && (
                      <AnswerTimer
                        startTime={gameData.gameState.timerStartedAt}
                        duration={gameData.gameState.timerDuration || 30}
                        onTimeUp={handleTimeUp}
                      />
                    )}
                    
                    <div className="flex gap-2">
                      {!revealedAnswer ? (
                        <Button onClick={handleRevealAnswer} variant="outline" className="flex-1 border-border hover:bg-secondary">
                          <Eye className="mr-2 h-4 w-4" />
                          Reveal Answer
                        </Button>
                      ) : (
                        <div className="flex-1 p-4 bg-accent/10 border-2 border-accent rounded-lg">
                          <p className="text-sm text-muted-foreground">Correct Answer:</p>
                          <p className="text-xl font-bold text-accent">{revealedAnswer}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
            <div className="w-full md:w-80 flex-shrink-0 space-y-4">
              <PlayerScoreboard players={playersArray} highlightedPlayerId={gameData.gameState.boardControl || undefined} />
              {gameData.gameState.activeClue && (
                <Button onClick={handleNoAnswer} variant="outline" className="w-full border-border hover:bg-secondary">
                  Mark as No Answer
                </Button>
              )}
              <Button onClick={handleEndGame} variant="destructive" className="w-full">
                End Game
              </Button>
            </div>
          </>
        )}
      </main>

      {/* Modals */}
      {gameData.gameState?.buzzedPlayer?.answer && (
        <JudgementModal
          gameData={gameData}
          categories={categories}
          players={playersArray}
          onJudgement={handleJudgement}
        />
      )}
      
      {showDailyDouble && dailyDoublePlayer && (
        <DailyDoubleModal
          isOpen={showDailyDouble}
          playerName={dailyDoublePlayer.name}
          playerScore={dailyDoublePlayer.score}
          maxWager={Math.max(dailyDoublePlayer.score, 1000)}
          onWagerSubmit={handleDailyDoubleWager}
        />
      )}
    </div>
  );
}
