"use client";

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface DailyDoubleModalProps {
  isOpen: boolean;
  playerName: string;
  playerScore: number;
  maxWager: number;
  onWagerSubmit: (wager: number) => void;
}

export function DailyDoubleModal({ 
  isOpen, 
  playerName, 
  playerScore, 
  maxWager,
  onWagerSubmit 
}: DailyDoubleModalProps) {
  const [wager, setWager] = useState<string>('');
  const minWager = 5;

  useEffect(() => {
    if (isOpen) {
      setWager('');
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const wagerAmount = parseInt(wager);
    if (wagerAmount >= minWager && wagerAmount <= maxWager) {
      onWagerSubmit(wagerAmount);
    }
  };

  const wagerNum = parseInt(wager) || 0;
  const isValid = wagerNum >= minWager && wagerNum <= maxWager;

  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-md glass-card border-border" hideClose>
        <DialogHeader>
          <DialogTitle className="text-center text-3xl font-headline text-gradient-accent">
            DAILY DOUBLE!
          </DialogTitle>
          <DialogDescription className="text-center text-lg text-muted-foreground">
            {playerName}, make your wager!
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="wager" className="text-base">
              Your Score: <span className="font-bold text-accent">${playerScore.toLocaleString()}</span>
            </Label>
            <Label htmlFor="wager" className="text-sm text-muted-foreground">
              Wager Amount (${minWager} - ${maxWager.toLocaleString()})
            </Label>
            <Input
              id="wager"
              type="number"
              min={minWager}
              max={maxWager}
              value={wager}
              onChange={(e) => setWager(e.target.value)}
              placeholder={`Enter wager...`}
              className="text-2xl text-center font-bold bg-secondary border-border"
              autoFocus
            />
            {!isValid && wager && (
              <p className="text-sm text-destructive">
                Wager must be between ${minWager} and ${maxWager.toLocaleString()}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-border hover:bg-secondary"
              onClick={() => setWager(Math.min(playerScore, maxWager).toString())}
            >
              All In (${Math.min(playerScore, maxWager).toLocaleString()})
            </Button>
            <Button
              type="submit"
              className="flex-1 gradient-accent text-background hover:opacity-90 border-0"
              disabled={!isValid}
            >
              Lock In Wager
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
