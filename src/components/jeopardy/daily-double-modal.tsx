"use client";

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatScore } from '@/lib/utils';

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
      <DialogContent className="border-4 bg-stage sm:max-w-xl" hideClose>
        <DialogHeader className="space-y-0 text-left sm:text-left">
          <DialogTitle className="font-headline text-7xl font-black uppercase leading-[0.85] md:text-8xl">
            Daily Double
          </DialogTitle>
          <DialogDescription className="pt-3 text-xl text-ink">
            {playerName} has {formatScore(playerScore)}. How much are you betting?
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="wager" className="text-base">
              Bet between ${minWager} and ${maxWager.toLocaleString('en-US')}
            </Label>
            <Input
              id="wager"
              type="number"
              inputMode="numeric"
              min={minWager}
              max={maxWager}
              value={wager}
              onChange={(e) => setWager(e.target.value)}
              aria-invalid={!isValid && wager !== ''}
              className="h-20 font-headline text-6xl font-black"
              autoFocus
            />
            {!isValid && wager && (
              <p role="alert" className="font-bold text-destructive">
                That is outside the limit.
              </p>
            )}
          </div>
          <div className="flex gap-3">
            <Button type="button" variant="outline" size="lg" onClick={() => setWager(maxWager.toString())}>
              All in, ${maxWager.toLocaleString('en-US')}
            </Button>
            <Button type="submit" size="lg" className="flex-1" disabled={!isValid}>
              Place bet
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
