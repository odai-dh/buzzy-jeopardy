"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Category } from "@/lib/types";

interface GameBoardProps {
  categories: Category[];
  onSelectClue: (categoryIndex: number, clueIndex: number) => void;
  activeClue: { categoryIndex: number | null; clueIndex: number | null; } | null;
}

export function GameBoard({ categories, onSelectClue, activeClue }: GameBoardProps) {
  return (
    <div className="grid grid-cols-5 gap-2 p-3 gradient-primary rounded-xl shadow-lg glow-primary">
      {categories.map((category, catIndex) => (
        <div key={catIndex} className="text-center font-headline text-sm md:text-base text-accent font-bold h-20 flex items-center justify-center p-2 break-words">
          {category.name.toUpperCase()}
        </div>
      ))}
      
      {Array.from({ length: 5 }).map((_, clueIndex) => 
        categories.map((category, catIndex) => {
          const clue = category.clues[clueIndex];
          const isClueActive = activeClue?.categoryIndex === catIndex && activeClue?.clueIndex === clueIndex;

          return (
            <Card 
              key={`${catIndex}-${clueIndex}`}
              className={cn(
                "h-24 flex items-center justify-center text-center cursor-pointer transition-all duration-300 transform hover:scale-105 border-0",
                "gradient-cool text-white font-bold text-2xl md:text-3xl font-headline shadow-md",
                {
                  "opacity-0 pointer-events-none": clue.answered,
                  "ring-4 ring-accent ring-offset-2 ring-offset-background scale-105 glow-accent": isClueActive,
                }
              )}
              onClick={() => !clue.answered && onSelectClue(catIndex, clueIndex)}
            >
              <CardContent className="p-2">
                ${clue.value}
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
