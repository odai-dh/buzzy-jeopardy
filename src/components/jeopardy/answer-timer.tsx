"use client";

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface AnswerTimerProps {
  startTime: number | null;
  duration: number; // in seconds
  onTimeUp?: () => void;
}

const LIGHTS = 15;
const MIDDLE = (LIGHTS - 1) / 2;

/** A row of lights that go out from the ends towards the middle. */
export function AnswerTimer({ startTime, duration, onTimeUp }: AnswerTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    if (!startTime) {
      setTimeLeft(duration);
      return;
    }

    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const remaining = Math.min(duration, Math.max(0, duration - elapsed));

      setTimeLeft(remaining);

      if (remaining === 0) {
        onTimeUp?.();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [startTime, duration, onTimeUp]);

  if (!startTime) return null;

  const litFromMiddle = (timeLeft / duration) * (MIDDLE + 1);
  const isLow = timeLeft / duration < 0.3;

  return (
    <div role="timer" className="flex items-center gap-3 md:gap-5">
      <div aria-hidden className="flex flex-1 gap-1 md:gap-2">
        {Array.from({ length: LIGHTS }).map((_, index) => {
          const isLit = Math.abs(index - MIDDLE) < litFromMiddle;
          return (
            <span
              key={index}
              className={cn('h-3 flex-1 md:h-5', isLit ? (isLow ? 'bg-buzzer' : 'bg-stage') : 'bg-ink')}
            />
          );
        })}
      </div>
      <span className="w-[2ch] text-right font-headline text-3xl font-black leading-none tabular-nums md:text-5xl">
        {Math.ceil(timeLeft)}
      </span>
    </div>
  );
}
