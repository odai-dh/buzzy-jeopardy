"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Category } from "@/lib/types";

interface GameBoardProps {
  categories: Category[];
  onSelectClue: (categoryIndex: number, clueIndex: number) => void;
  activeClue: { categoryIndex: number | null; clueIndex: number | null; } | null;
}

const gridColsClass: Record<number, string> = {
  1: "grid-cols-1 max-w-xs",
  2: "grid-cols-2 max-w-md",
  3: "grid-cols-3 max-w-2xl",
  4: "grid-cols-4 max-w-4xl",
  5: "grid-cols-5",
};

export function GameBoard({ categories, onSelectClue, activeClue }: GameBoardProps) {
  const colsClass = gridColsClass[categories.length] || "grid-cols-5";

  return (
    <div className={`grid ${colsClass} gap-1 p-4 bg-gradient-to-b from-blue-950 to-blue-900 rounded-xl shadow-2xl border-4 border-blue-800 mx-auto`}>
      {/* Category Headers */}
      {categories.map((category, catIndex) => (
        <div 
          key={catIndex} 
          className="text-center font-headline text-xs md:text-sm text-white font-bold h-16 flex items-center justify-center p-2 break-words bg-blue-900/50 rounded-lg border border-blue-700/50"
        >
          {category.name.toUpperCase()}
        </div>
      ))}
      
      {/* Clue Cards */}
      {Array.from({ length: 5 }).map((_, clueIndex) => 
        categories.map((category, catIndex) => {
          const clue = category.clues[clueIndex];
          const isClueActive = activeClue?.categoryIndex === catIndex && activeClue?.clueIndex === clueIndex;

          return (
            <Card 
              key={`${catIndex}-${clueIndex}`}
              className={cn(
                "h-20 md:h-24 flex items-center justify-center text-center cursor-pointer transition-all duration-200 border-0",
                "bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600",
                "shadow-lg hover:shadow-xl hover:scale-[1.02]",
                {
                  "opacity-0 pointer-events-none": clue.answered,
                  "ring-4 ring-yellow-400 scale-[1.02] shadow-yellow-400/50": isClueActive,
                }
              )}
              onClick={() => !clue.answered && onSelectClue(catIndex, clueIndex)}
            >
              <CardContent className="p-0 w-full">
                <div className="text-2xl md:text-4xl font-bold font-headline text-yellow-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  ${clue.value}
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
