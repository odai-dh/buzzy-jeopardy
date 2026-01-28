"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { doc } from "firebase/firestore";
import { useFirestore, setDocumentNonBlocking } from "@/firebase";
import { generateGameCode } from "@/lib/utils";
import { generateCategoryCluesAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { toast } from "@/hooks/use-toast";
import { Loader2, Sparkles, RefreshCw } from "lucide-react";
import type { GameData } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const aiGameSchema = z.object({
  categories: z.array(z.object({
    name: z.string().min(1, "Category name is required."),
  })).length(5, "You must provide 5 category names."),
});

type AIGameFormValues = z.infer<typeof aiGameSchema>;

export function CreateGameAIForm() {
  const router = useRouter();
  const firestore = useFirestore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedClues, setGeneratedClues] = useState<any[]>([]);
  const [currentGeneratingIndex, setCurrentGeneratingIndex] = useState<number | null>(null);
  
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
    const allClues: any[] = [];

    try {
      for (let i = 0; i < categories.length; i++) {
        setCurrentGeneratingIndex(i);
        const result = await generateCategoryCluesAction({
          categoryName: categories[i].name,
        });
        allClues.push({
          name: categories[i].name,
          clues: result.clues,
        });
        setGeneratedClues([...allClues]); // Update UI progressively
      }
      
      setCurrentGeneratingIndex(null);
      return allClues;
    } catch (error) {
      console.error("Error generating clues:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "Failed to generate clues with AI. Please try again.",
      });
      setIsGenerating(false);
      setCurrentGeneratingIndex(null);
      throw error;
    } finally {
      setIsGenerating(false);
    }
  }

  async function onSubmit(data: AIGameFormValues) {
    try {
      // First, generate all the clues
      const categoriesWithClues = await generateAllClues(data.categories);

      // Then create the game
      const gameCode = generateGameCode();
      const gameRef = doc(firestore, `games/${gameCode}`);
      
      const gameData: GameData = {
        id: gameCode,
        code: gameCode,
        categories: categoriesWithClues,
        gameState: {
          activeClue: null,
          buzzedPlayer: null,
          boardControl: null,
          gameEnded: false,
          timerStartedAt: null,
          timerDuration: 30,
        }
      };

      setDocumentNonBlocking(gameRef, gameData, {});

      toast({
        title: "AI Game Created!",
        description: `Your game code is ${gameCode}. Redirecting to host page...`,
      });

      router.push(`/host/${gameCode}`);
    } catch (error) {
      console.error("Error creating AI game:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem creating your game. Please try again.",
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Sparkles className="h-5 w-5 text-accent" />
            <p className="text-sm">
              Just enter 5 category names, and AI will generate all the clues, answers, and Daily Doubles for you!
            </p>
          </div>
          
          {form.watch("categories").map((_, index) => (
            <FormField
              key={index}
              control={form.control}
              name={`categories.${index}.name`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category {index + 1}</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder={`e.g., "World Capitals", "Famous Scientists", "90s Movies"...`}
                      {...field}
                      disabled={isGenerating || isSubmitting}
                    />
                  </FormControl>
                  {generatedClues[index] && (
                    <FormDescription className="text-green-600 dark:text-green-400 flex items-center gap-2">
                      ✓ Generated {generatedClues[index].clues.length} clues
                    </FormDescription>
                  )}
                  {currentGeneratingIndex === index && (
                    <FormDescription className="flex items-center gap-2 text-accent">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating clues...
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
        </div>

        {/* Preview Generated Clues */}
        {generatedClues.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Preview Generated Clues</h3>
              {!isGenerating && generatedClues.length === 5 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setGeneratedClues([]);
                    generateAllClues(form.getValues("categories"));
                  }}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Regenerate All
                </Button>
              )}
            </div>
            
            <div className="grid gap-4">
              {generatedClues.map((category, catIndex) => (
                <Card key={catIndex}>
                  <CardHeader>
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {category.clues.map((clue: any, clueIndex: number) => (
                        <div key={clueIndex} className="flex items-start gap-2 text-sm border-l-2 border-primary pl-3 py-1">
                          <div className="flex-shrink-0 font-bold text-accent">${clue.value}</div>
                          <div className="flex-grow">
                            <p className="font-medium">{clue.clueText}</p>
                            <p className="text-muted-foreground text-xs">Answer: {clue.answer}</p>
                          </div>
                          {clue.isDailyDouble && (
                            <Badge variant="secondary" className="flex-shrink-0">DD</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button 
            type="submit" 
            size="lg" 
            disabled={isGenerating || isSubmitting}
            className="min-w-[200px]"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating with AI...
              </>
            ) : isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Game...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate & Create Game
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
