"use client";

import { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, collection, writeBatch } from 'firebase/firestore'; 
import { useFirestore, useDoc, useCollection, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase'; 
import type { GameData, Player, Category } from '@/lib/types';
import Link from 'next/link';
import { ClueScreen, ClueText, GameBoard } from '@/components/jeopardy/game-board';
import { PlayerScoreboard } from '@/components/jeopardy/player-scoreboard';
import { QRCodeDisplay } from '@/components/jeopardy/qr-code-display';
import { ScreenMessage } from '@/components/jeopardy/screen-message';
import { Wordmark } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { JudgementModal } from '@/components/jeopardy/judgement-modal';
import { DailyDoubleModal } from '@/components/jeopardy/daily-double-modal';
import { GameResults } from '@/components/jeopardy/game-results';
import { AnswerTimer } from '@/components/jeopardy/answer-timer';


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
    return <ScreenMessage>Setting up the board</ScreenMessage>;
  }

  if (error) {
    return <ScreenMessage>{error.message}</ScreenMessage>;
  }

  if (!gameData) {
    return (
      <ScreenMessage
        action={
          <Button asChild variant="stage" size="lg">
            <Link href="/create">Host a new game</Link>
          </Button>
        }
      >
        There is no game with the code {gameCode}
      </ScreenMessage>
    );
  }

  const playersArray = players || [];
  const { activeClue, buzzedPlayer, boardControl, timerStartedAt, timerDuration, gameEnded } = gameData.gameState;
  const activeCategory = activeClue ? categories[activeClue.categoryIndex!] : null;
  const activeClueData = activeCategory?.clues[activeClue!.clueIndex!] ?? null;

  // Show game results if ended
  if (gameEnded) {
    return <GameResults players={playersArray} onNewGame={() => router.push('/create')} />;
  }

  if (!showBoard) {
    return (
      <div className="flex min-h-dvh flex-col">
        <header className="px-4 py-3 md:px-8">
          <Wordmark />
        </header>
        <main className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col justify-center gap-10 px-4 pb-8 md:px-8">
          <QRCodeDisplay gameCode={gameCode} />
          <section aria-label="Players" className="flex flex-col gap-6 border-t-4 border-ink pt-6 lg:flex-row lg:items-center lg:justify-between">
            {playersArray.length === 0 ? (
              <p className="text-2xl">Names show up here as people join.</p>
            ) : (
              <ul className="flex flex-wrap gap-3">
                {playersArray.map((player) => (
                  <li key={player.id} className="border-4 border-ink bg-white px-4 py-1 font-hand text-4xl">
                    {player.name}
                  </li>
                ))}
              </ul>
            )}
            <Button
              size="lg"
              onClick={() => setShowBoard(true)}
              disabled={playersArray.length === 0}
              className="h-16 shrink-0 px-10 text-2xl"
            >
              Start the game
            </Button>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="lights-down flex h-dvh flex-col gap-2 p-2 md:gap-3 md:p-4">
      <header className="flex items-center justify-between gap-4 px-1.5 md:px-3">
        <Wordmark className="text-2xl md:text-3xl" />
        <div className="flex items-center gap-4">
          <p className="text-muted-foreground">
            <span className="hidden sm:inline">Join with </span>
            <span className="font-bold text-foreground">{gameCode}</span>
          </p>
          <Button onClick={handleEndGame} variant="outline" size="sm">
            End game
          </Button>
        </div>
      </header>

      <main className="min-h-0 flex-1">
        <GameBoard categories={categories} onSelectClue={handleSelectClue} className="h-full p-0 md:p-0">
          {activeClue && activeCategory && activeClueData ? (
            <ClueScreen
              categoryIndex={activeClue.categoryIndex!}
              clueIndex={activeClue.clueIndex!}
              categoryCount={categories.length}
              heading={
                activeClueData.isDailyDouble && buzzedPlayer?.wager
                  ? `${activeCategory.name}, Daily Double for $${buzzedPlayer.wager.toLocaleString('en-US')}`
                  : `${activeCategory.name} for $${activeClueData.value}`
              }
              footer={
                <div className="space-y-3 md:space-y-5">
                  {timerStartedAt && !buzzedPlayer?.answer && !(revealedAnswer && !buzzedPlayer) && (
                    <AnswerTimer startTime={timerStartedAt} duration={timerDuration || 30} onTimeUp={handleTimeUp} />
                  )}
                  <div className="flex justify-center gap-3">
                    {!revealedAnswer && (
                      <Button onClick={handleRevealAnswer} variant="outline">
                        Reveal answer
                      </Button>
                    )}
                    <Button onClick={handleNoAnswer} variant={revealedAnswer ? 'stage' : 'outline'}>
                      {revealedAnswer ? 'Back to the board' : 'Nobody knows'}
                    </Button>
                  </div>
                </div>
              }
            >
              {/* The wager comes first on a Daily Double, so keep the clue hidden until then. */}
              {!showDailyDouble && <ClueText>{activeClueData.clueText}</ClueText>}
              {revealedAnswer && (
                <p className="font-clue text-3xl font-semibold text-value md:text-5xl">{revealedAnswer}</p>
              )}
            </ClueScreen>
          ) : null}
        </GameBoard>
      </main>

      <PlayerScoreboard
        players={playersArray}
        highlightedPlayerId={boardControl || undefined}
        buzzedPlayerId={buzzedPlayer?.playerId || undefined}
      />

      {/* Modals */}
      {buzzedPlayer?.answer && (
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
