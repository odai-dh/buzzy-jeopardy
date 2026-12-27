"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { doc, setDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { cn, generateGameCode } from "@/lib/utils";
import { generateGameCategoriesAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "@/hooks/use-toast";
import type { GameData } from "@/lib/types";

const topicIdeas = ["e.g. capitals", "90s movies", "football", "food", "inventions"];

const aiGameSchema = z.object({
  categories: z.array(z.object({
    name: z.string().min(1, "Give this one a topic."),
  })).length(5, "You must provide 5 category names."),
});

type AIGameFormValues = z.infer<typeof aiGameSchema>;

export function CreateGameAIForm() {
  const router = useRouter();
  const firestore = useFirestore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedClues, setGeneratedClues] = useState<any[]>([]);
  
  const form = useForm<AIGameFormValues>({
    resolver: zodResolver(aiGameSchema),
    defaultValues: {
      categories: Array.from({ length: 5 }, () => ({ name: "" })),
    },
  });

  const { isSubmitting } = form.formState;

  async function generateAllClues(categories: { name: string }[]) {
    setIsGenerating(true);
    setGeneratedClues([]);

    try {
      // Single API call for all categories (instead of 5 separate calls)
      const result = await generateGameCategoriesAction({
        categoryNames: categories.map(c => c.name),
      });

      setGeneratedClues(result.categories);
      return result.categories;
    } catch (error) {
      console.error("Error generating clues:", error);
      toast({
        variant: "destructive",
        title: "The AI could not write the clues",
        description: "Try again in a moment, or write the board yourself.",
      });
      throw error;
    } finally {
      setIsGenerating(false);
    }
  }

  async function onSubmit(data: AIGameFormValues) {
    let hasClues = false;
    try {
      // First, generate all the clues
      const categoriesWithClues = await generateAllClues(data.categories);
      hasClues = true;

      // Then create the game
      const gameCode = generateGameCode();
      const gameRef = doc(firestore, `games/${gameCode}`);

      // Add active/answered fields to each clue
      const categoriesForGame = categoriesWithClues.map(category => ({
        ...category,
        clues: category.clues.map(clue => ({
          ...clue,
          active: true,
          answered: false,
        })),
      }));

      const gameData: GameData = {
        id: gameCode,
        code: gameCode,
        categories: categoriesForGame,
        gameState: {
          activeClue: null,
          buzzedPlayer: null,
          boardControl: null,
          gameEnded: false,
          timerStartedAt: null,
          timerDuration: 30,
        }
      };

      // Wait for the save, or the host screen can look for the game before it exists
      await setDoc(gameRef, gameData);

      router.push(`/host/${gameCode}`);
    } catch (error) {
      console.error("Error creating AI game:", error);
      // A failed generation has already shown its own message
      if (hasClues) {
        toast({
          variant: "destructive",
          title: "The game was not created",
          description: "Check your connection and try again.",
        });
      }
    }
  }

  const isBusy = isGenerating || isSubmitting;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <p className="max-w-2xl text-lg">
          Name five topics. The AI writes five clues for each, from easy to hard, and hides the Daily Doubles.
        </p>

        <div className="grid gap-1.5 bg-ink p-1.5 md:grid-cols-5 md:gap-2 md:p-3">
          {form.watch("categories").map((_, index) => (
            <FormField
              key={index}
              control={form.control}
              name={`categories.${index}.name`}
              render={({ field }) => (
                <FormItem className="flex flex-col space-y-0">
                  <FormLabel className="sr-only">Topic {index + 1}</FormLabel>
                  <FormControl>
                    <input
                      {...field}
                      placeholder={topicIdeas[index]}
                      autoComplete="off"
                      disabled={isBusy}
                      className="h-16 w-full bg-tile px-3 text-center font-headline text-3xl font-extrabold uppercase text-white outline-none placeholder:text-white/65 focus:bg-tile-lit focus:ring-4 focus:ring-inset focus:ring-white md:h-32 md:text-4xl"
                    />
                  </FormControl>
                  <FormMessage className="bg-white px-2 py-1 text-center font-bold" />
                  <div aria-hidden className="hidden flex-1 pt-2 flex-col gap-2 md:flex">
                    {[200, 400, 600, 800, 1000].map((value) => (
                      <div
                        key={value}
                        className={cn(
                          "flex h-16 items-center justify-center font-headline text-5xl font-black leading-none",
                          generatedClues[index] ? "bg-tile text-value" : "bg-tile-spent text-white/25",
                          isGenerating && "animate-pulse"
                        )}
                      >
                        ${value}
                      </div>
                    ))}
                  </div>
                </FormItem>
              )}
            />
          ))}
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Button type="submit" size="lg" disabled={isBusy}>
            {isGenerating ? "Writing 25 clues" : isSubmitting ? "Opening the game" : "Write the clues and start"}
          </Button>
          <p aria-live="polite">{isGenerating && "This can take up to a minute."}</p>
        </div>
      </form>
    </Form>
  );
}
