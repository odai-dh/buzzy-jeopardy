"use client";

import { useState } from "react";
import { useForm, useFieldArray, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { doc, setDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { cn, generateGameCode } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast, useToast } from "@/hooks/use-toast";
import type { GameData } from "@/lib/types";

const clueSchema = z.object({
  clueText: z.string().min(1, "Write the clue."),
  answer: z.string().min(1, "Write the answer."),
  isDailyDouble: z.boolean().default(false),
});

const categorySchema = z.object({
  name: z.string().min(1, "Name this category."),
  clues: z.array(clueSchema).length(5, "Each category must have 5 clues."),
});

const gameSchema = z.object({
  categories: z.array(categorySchema).min(1, "You must create at least 1 category.").max(5, "Maximum 5 categories."),
});

type GameFormValues = z.infer<typeof gameSchema>;

const dollarValues = [200, 400, 600, 800, 1000];

const createEmptyCategory = () => ({
  name: "",
  clues: dollarValues.map(() => ({
    clueText: "",
    answer: "",
    isDailyDouble: false,
  })),
});

export function CreateGameForm() {
  const router = useRouter();
  const firestore = useFirestore();
  const { dismiss } = useToast();
  const [categoryCount, setCategoryCount] = useState(5);
  const [selected, setSelected] = useState({ category: 0, clue: 0 });

  const form = useForm<GameFormValues>({
    resolver: zodResolver(gameSchema),
    defaultValues: {
      categories: Array.from({ length: 5 }, createEmptyCategory),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "categories",
  });

  const handleCategoryCountChange = (value: string) => {
    const newCount = parseInt(value);
    const currentCount = fields.length;

    if (newCount > currentCount) {
      // Add more categories
      for (let i = currentCount; i < newCount; i++) {
        append(createEmptyCategory());
      }
    } else if (newCount < currentCount) {
      // Remove extra categories from the end
      for (let i = currentCount - 1; i >= newCount; i--) {
        remove(i);
      }
    }

    setCategoryCount(newCount);
    setSelected((previous) => (previous.category < newCount ? previous : { category: newCount - 1, clue: 0 }));
  };

  const { isSubmitting } = form.formState;

  async function onSubmit(data: GameFormValues) {
    dismiss();
    try {
      const gameCode = generateGameCode();
      const gameRef = doc(firestore, `games/${gameCode}`);
      
      const gameData: GameData = {
        id: gameCode,
        code: gameCode,
        categories: data.categories.map(cat => ({
          name: cat.name,
          clues: cat.clues.map((clue, index) => ({
            ...clue,
            value: dollarValues[index],
            active: false,
            answered: false,
          }))
        })),
        gameState: {
          activeClue: null,
          buzzedPlayer: null,
          boardControl: null,
          gameEnded: false,
          timerStartedAt: null,
          timerDuration: 30, // 30 seconds default
        }
      };

      // Wait for the save, or the host screen can look for the game before it exists
      await setDoc(gameRef, gameData);

      router.push(`/host/${gameCode}`);
    } catch (error) {
      console.error("Error creating game:", error);
      toast({
        variant: "destructive",
        title: "The game was not created",
        description: "Check your connection and try again. Your clues are still here.",
      });
    }
  }

  // Open the first square that still needs something
  function onInvalid(errors: FieldErrors<GameFormValues>) {
    const category = data.findIndex((_, index) => errors.categories?.[index]);
    if (category === -1) return;
    const clue = dollarValues.findIndex((_, index) => errors.categories?.[category]?.clues?.[index]);
    setSelected({ category, clue: Math.max(clue, 0) });
    toast({
      variant: "destructive",
      title: "The board is not full yet",
      description: "Every square needs a clue and an answer, and every category needs a name.",
    });
  }

  const data = form.watch("categories");
  const isWritten = (category: number, clue: number) => {
    const { clueText, answer } = data[category].clues[clue];
    return clueText.trim() !== "" && answer.trim() !== "";
  };
  const total = data.length * dollarValues.length;
  const written = data.reduce((sum, category, c) => sum + category.clues.filter((_, i) => isWritten(c, i)).length, 0);

  const goToNext = () => {
    const position = selected.category * dollarValues.length + selected.clue + 1;
    const next = position % total;
    setSelected({ category: Math.floor(next / dollarValues.length), clue: next % dollarValues.length });
  };

  const path = `categories.${selected.category}.clues.${selected.clue}` as const;
  const cellFocus = "outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10">
        <div>
          <div
            className="grid gap-1 bg-ink p-1.5 md:gap-2 md:p-3"
            style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}
          >
            {data.map((category, c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelected({ category: c, clue: 0 })}
                className={cn(
                  "flex h-14 items-center justify-center overflow-hidden px-1 font-headline text-sm font-extrabold uppercase leading-none text-white [overflow-wrap:anywhere] md:h-24 md:text-2xl",
                  category.name ? "bg-tile" : "bg-tile-spent text-white/65",
                  cellFocus
                )}
              >
                <span className="line-clamp-3">{category.name || `Category ${c + 1}`}</span>
              </button>
            ))}
            {dollarValues.map((value, i) =>
              data.map((_, c) => {
                const isSelected = selected.category === c && selected.clue === i;
                return (
                  <button
                    key={`${c}-${i}`}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`${data[c].name || `Category ${c + 1}`} for $${value}, ${isWritten(c, i) ? "written" : "empty"}`}
                    onClick={() => setSelected({ category: c, clue: i })}
                    className={cn(
                      "flex h-12 items-center justify-center font-headline text-2xl font-black leading-none md:h-20 md:text-5xl",
                      isWritten(c, i) ? "bg-tile text-value" : "bg-tile-spent text-white/45",
                      isSelected && "bg-stage text-ink",
                      cellFocus
                    )}
                  >
                    ${value}
                  </button>
                );
              })
            )}
          </div>
          <div className="flex items-center justify-between gap-4 pt-3">
            <p className="font-bold">
              {written} of {total} squares written
            </p>
            <div className="flex items-center gap-3">
              <Label htmlFor="category-count" className="text-base">
                Categories
              </Label>
              <Select value={categoryCount.toString()} onValueChange={handleCategoryCountChange}>
                <SelectTrigger id="category-count" className="h-11 w-20 border-2 bg-white text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Keyed so each square gets fresh inputs */}
        <div key={`${fields[selected.category]?.id}-${selected.clue}`} className="space-y-4">
          <FormField
            control={form.control}
            name={`categories.${selected.category}.name`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">Category {selected.category + 1}</FormLabel>
                <FormControl>
                  <Input {...field} autoComplete="off" />
                </FormControl>
                <FormMessage className="font-bold" />
              </FormItem>
            )}
          />
          <p className="pt-2 font-headline text-6xl font-black leading-none">${dollarValues[selected.clue]}</p>
          <FormField
            control={form.control}
            name={`${path}.clueText`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">Clue, shown on the TV</FormLabel>
                <FormControl>
                  <Textarea {...field} rows={3} className="rounded-sm border-2 bg-white text-base md:text-base" />
                </FormControl>
                <FormMessage className="font-bold" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name={`${path}.answer`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">Answer</FormLabel>
                <FormControl>
                  <Input {...field} autoComplete="off" />
                </FormControl>
                <FormMessage className="font-bold" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name={`${path}.isDailyDouble`}
            render={({ field }) => (
              <FormItem className="flex items-center gap-3 space-y-0">
                <FormControl>
                  <Checkbox checked={field.value} onCheckedChange={field.onChange} className="h-6 w-6 border-2 bg-white" />
                </FormControl>
                <FormLabel className="text-base">Make this a Daily Double</FormLabel>
              </FormItem>
            )}
          />
          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="button" variant={written === total ? "outline" : "default"} size="lg" onClick={goToNext}>
              Next square
            </Button>
            <Button type="submit" variant={written === total ? "default" : "outline"} size="lg" disabled={isSubmitting}>
              Start the game
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
