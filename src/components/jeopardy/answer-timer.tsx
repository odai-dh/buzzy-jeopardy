"use client";

import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Clock } from 'lucide-react';

interface AnswerTimerProps {
  startTime: number | null;
  duration: number; // in seconds
  onTimeUp?: () => void;
}

export function AnswerTimer({ startTime, duration, onTimeUp }: AnswerTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    if (!startTime) {
      setTimeLeft(duration);
      return;
    }

    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const remaining = Math.max(0, duration - elapsed);
      
      setTimeLeft(remaining);
      
      if (remaining === 0) {
        onTimeUp?.();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [startTime, duration, onTimeUp]);

  if (!startTime) return null;

  const percentage = (timeLeft / duration) * 100;
  const isLow = percentage < 30;
  const isCritical = percentage < 10;

  return (
    <div className={`space-y-2 p-4 rounded-lg border-2 ${isCritical ? 'border-destructive bg-destructive/10' : isLow ? 'border-orange-500 bg-orange-500/10' : 'border-primary bg-primary/10'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className={`w-5 h-5 ${isCritical ? 'text-destructive' : isLow ? 'text-orange-500' : 'text-primary'}`} />
          <span className="font-bold">Time Remaining</span>
        </div>
        <span className={`text-2xl font-bold font-mono ${isCritical ? 'text-destructive' : isLow ? 'text-orange-500' : 'text-primary'}`}>
          {timeLeft.toFixed(1)}s
        </span>
      </div>
      <Progress 
        value={percentage} 
        className={`h-3 ${isCritical ? '[&>div]:bg-destructive' : isLow ? '[&>div]:bg-orange-500' : '[&>div]:bg-primary'}`}
      />
    </div>
  );
}
