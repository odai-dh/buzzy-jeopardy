"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { doc } from "firebase/firestore";
import { useFirestore, setDocumentNonBlocking } from "@/firebase";
import { generateGameCode } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import type { GameData } from "@/lib/types";

const clueSchema = z.object({
  clueText: z.string().min(1, "Clue text is required."),
  answer: z.string().min(1, "Answer is required."),
  isDailyDouble: z.boolean().default(false),
});

const categorySchema = z.object({
  name: z.string().min(1, "Category name is required."),
  clues: z.array(clueSchema).length(5, "Each category must have 5 clues."),
});

const gameSchema = z.object({
  categories: z.array(categorySchema).length(5, "You must create 5 categories."),
});

type GameFormValues = z.infer<typeof gameSchema>;

const dollarValues = [200, 400, 600, 800, 1000];

export function CreateGameForm() {
  const router = useRouter();
  const firestore = useFirestore();
  const form = useForm<GameFormValues>({
    resolver: zodResolver(gameSchema),
    defaultValues: {
      categories: Array.from({ length: 5 }, () => ({
        name: "",
        clues: dollarValues.map(() => ({
          clueText: "",
          answer: "",
          isDailyDouble: false,
        })),
      })),
    },
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: "categories",
  });
  
  const { isSubmitting } = form.formState;

  async function onSubmit(data: GameFormValues) {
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

      setDocumentNonBlocking(gameRef, gameData, {});

      toast({
        title: "Game Created!",
        description: `Your game code is ${gameCode}. Redirecting to host page...`,
      });

      router.push(`/host/${gameCode}`);
    } catch (error) {
      console.error("Error creating game:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem creating your game. Please try again.",
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Accordion type="multiple" defaultValue={["category-0"]} className="w-full">
          {fields.map((field, index) => (
            <AccordionItem value={`category-${index}`} key={field.id}>
              <AccordionTrigger className="font-headline text-xl">
                <FormField
                  control={form.control}
                  name={`categories.${index}.name`}
                  render={({ field }) => (
                    <FormItem className="w-full mr-4">
                      <FormControl>
                        <Input placeholder={`Category ${index + 1} Name`} {...field} className="text-lg" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                {dollarValues.map((value, clueIndex) => (
                  <div key={clueIndex} className="p-4 border rounded-md space-y-4 bg-muted/50">
                    <h4 className="font-bold text-primary">${value}</h4>
                    <FormField
                      control={form.control}
                      name={`categories.${index}.clues.${clueIndex}.clueText`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Clue</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter the clue text..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`categories.${index}.clues.${clueIndex}.answer`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Answer</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter the correct answer..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`categories.${index}.clues.${clueIndex}.isDailyDouble`}
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                          <FormControl>
                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                          <Label>This is a Daily Double</Label>
                        </FormItem>
                      )}
                    />
                  </div>
                ))}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        
        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Game
          </Button>
        </div>
      </form>
    </Form>
  );
}
