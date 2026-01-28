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
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Scoreboard</CardTitle>
      </CardHeader>
      <CardContent>
        {players.length === 0 ? (
          <p className="text-muted-foreground">No players have joined yet.</p>
        ) : (
          <ul className="space-y-4">
            {sortedPlayers.map((player) => (
              <li 
                key={player.id} 
                className={`flex items-center justify-between p-2 rounded-lg transition-colors ${
                  highlightedPlayerId === player.id ? 'bg-accent/20 border-2 border-accent' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{player.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{player.name}</span>
                    {highlightedPlayerId === player.id && (
                      <Crown className="w-4 h-4 text-accent" />
                    )}
                  </div>
                </div>
                <span className={`font-bold text-lg ${player.score < 0 ? 'text-destructive' : 'text-primary'}`}>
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
