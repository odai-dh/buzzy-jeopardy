"use client";

import type { Player } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Crown } from 'lucide-react';

interface PlayerScoreboardProps {
  players: Player[];
  highlightedPlayerId?: string;
}

export function PlayerScoreboard({ players, highlightedPlayerId }: PlayerScoreboardProps) {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <Card className="glass-card border-border">
      <CardHeader>
        <CardTitle className="font-headline text-2xl text-gradient-cool">Scoreboard</CardTitle>
      </CardHeader>
      <CardContent>
        {players.length === 0 ? (
          <p className="text-muted-foreground">No players have joined yet.</p>
        ) : (
          <ul className="space-y-4">
            {sortedPlayers.map((player) => (
              <li 
                key={player.id} 
                className={`flex items-center justify-between p-3 rounded-xl transition-colors ${
                  highlightedPlayerId === player.id ? 'bg-accent/20 border-2 border-accent glow-accent' : 'bg-secondary/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Avatar className="border-2 border-primary">
                    <AvatarFallback className="gradient-primary text-white">{player.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{player.name}</span>
                      {highlightedPlayerId === player.id && (
                        <Crown className="w-4 h-4 text-accent" />
                      )}
                    </div>
                    {highlightedPlayerId === player.id && (
                      <span className="text-xs text-accent font-semibold">Picks next</span>
                    )}
                  </div>
                </div>
                <span className={`font-bold text-lg font-headline ${player.score < 0 ? 'text-destructive' : 'text-accent'}`}>
                  ${player.score.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
