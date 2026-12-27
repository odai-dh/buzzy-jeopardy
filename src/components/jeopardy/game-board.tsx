"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BoardCategory {
  name: string;
  clues: { value: number; answered: boolean }[];
}

interface GameBoardProps {
  categories: BoardCategory[];
  onSelectClue: (categoryIndex: number, clueIndex: number) => void;
  /** Shown over the squares while a clue is open. */
  children?: ReactNode;
  className?: string;
}

/** Fills its parent's height, so give it one through className. */
export function GameBoard({ categories, onSelectClue, children, className }: GameBoardProps) {
  const isCovered = Boolean(children);

  return (
    <div className={cn("relative bg-ink p-1.5 md:p-3", className)}>
      <div className="board relative h-full overflow-hidden" style={{ "--cols": categories.length } as CSSProperties}>
        <div className="board-grid" inert={isCovered}>
          {categories.map((category, catIndex) => (
            <div
              key={catIndex}
              className="board-category flex items-center justify-center overflow-hidden bg-tile px-1 text-center font-headline font-extrabold uppercase leading-[0.95] text-white [overflow-wrap:anywhere]"
            >
              <span className="line-clamp-3 text-balance">{category.name}</span>
            </div>
          ))}

          {Array.from({ length: 5 }).map((_, clueIndex) =>
            categories.map((category, catIndex) => {
              const clue = category.clues[clueIndex];
              if (!clue || clue.answered) {
                return <div key={`${catIndex}-${clueIndex}`} className="bg-tile-spent" />;
              }
              return (
                <button
                  key={`${catIndex}-${clueIndex}`}
                  type="button"
                  onClick={() => onSelectClue(catIndex, clueIndex)}
                  aria-label={`${category.name} for $${clue.value}`}
                  className="board-value flex items-center justify-center bg-tile font-headline font-black leading-none text-value outline-none hover:bg-tile-lit focus-visible:bg-tile-lit focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white"
                >
                  ${clue.value}
                </button>
              );
            })
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

interface ClueScreenProps {
  categoryIndex: number;
  clueIndex: number;
  categoryCount: number;
  heading: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** A square opened up to fill the whole board, growing from where it sat. */
export function ClueScreen({ categoryIndex, clueIndex, categoryCount, heading, children, footer }: ClueScreenProps) {
  const origin = `${((categoryIndex + 0.5) / categoryCount) * 100}% ${((clueIndex + 1.5) / 6) * 100}%`;
  return (
    <div
      className="absolute inset-0 flex animate-clue-open flex-col bg-tile text-white"
      style={{ transformOrigin: origin }}
    >
      <p className="px-4 pt-3 text-center font-headline text-xl font-extrabold uppercase leading-tight text-value md:pt-6 md:text-4xl">
        {heading}
      </p>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[3cqh] overflow-y-auto px-5 py-2 text-center md:px-16">
        {children}
      </div>
      {footer && <div className="px-3 pb-3 md:px-8 md:pb-6">{footer}</div>}
    </div>
  );
}

export function ClueText({ children }: { children: string }) {
  return (
    <p className={cn("text-balance font-clue font-semibold leading-[1.2]", children.length > 110 ? "clue-text-long" : "clue-text")}>
      {children}
    </p>
  );
}
