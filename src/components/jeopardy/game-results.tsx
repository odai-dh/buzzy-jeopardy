"use client";

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Medal, Award } from 'lucide-react';
import type { Player } from '@/lib/types';
import { motion } from 'framer-motion';

interface GameResultsProps {
  players: Player[];
  onNewGame?: () => void;
}

export function GameResults({ players, onNewGame }: GameResultsProps) {
  const sortedPlayers = useMemo(() => {
    return [...players].sort((a, b) => b.score - a.score);
  }, [players]);

  const winner = sortedPlayers[0];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center gradient-game-bg"
    >
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-accent/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/30 rounded-full blur-3xl animate-pulse delay-500" />
      </div>
      
      <Card className="relative z-10 w-full max-w-2xl mx-4 glass-card border-border">
        <CardHeader className="text-center space-y-4 pb-2">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="relative"
          >
            <div className="absolute inset-0 bg-accent/30 rounded-full blur-xl" />
            <Trophy className="relative w-24 h-24 mx-auto text-accent drop-shadow-lg" />
          </motion.div>
          <CardTitle className="text-4xl font-headline text-gradient-primary">
            Game Over!
          </CardTitle>
          {winner && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-2xl font-bold text-accent"
            >
              🎉 {winner.name} Wins! 🎉
            </motion.p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {sortedPlayers.map((player, index) => {
              const Icon = index === 0 ? Trophy : index === 1 ? Medal : Award;
              const colors = [
                'bg-accent/20 border-accent',
                'bg-muted border-muted-foreground',
                'bg-muted/50 border-muted-foreground/50'
              ];
              
              return (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 ${colors[index] || 'bg-card border-border'}`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-8 h-8 ${index === 0 ? 'text-accent' : 'text-muted-foreground'}`} />
                    <div>
                      <p className="font-bold text-lg">{player.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {index === 0 ? '1st Place' : index === 1 ? '2nd Place' : index === 2 ? '3rd Place' : `${index + 1}th Place`}
                      </p>
                    </div>
                  </div>
                  <p className={`text-2xl font-bold font-headline ${player.score < 0 ? 'text-destructive' : 'text-primary'}`}>
                    ${player.score.toLocaleString()}
                  </p>
                </motion.div>
              );
            })}
          </div>
          {onNewGame && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <Button onClick={onNewGame} className="w-full gradient-accent text-background hover:opacity-90 glow-accent border-0" size="lg">
                Create New Game
              </Button>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
