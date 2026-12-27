"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { collection, getDoc, doc } from "firebase/firestore";
import { useFirestore, addDocumentNonBlocking } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "@/hooks/use-toast";
import { JoinByCode } from "@/components/jeopardy/join-by-code";
import { cn } from "@/lib/utils";
import type { Player } from "@/lib/types";

const joinSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(20, "Name cannot be longer than 20 characters."),
});

type JoinFormValues = z.infer<typeof joinSchema>;

export function JoinGameForm() {
  const router = useRouter();
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const gameCode = searchParams.get('code');

  const form = useForm<JoinFormValues>({
    resolver: zodResolver(joinSchema),
    defaultValues: {
      name: "",
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(data: JoinFormValues) {
    if (!gameCode) return;

    try {
      const gameRef = doc(firestore, `games/${gameCode}`);
      const gameDoc = await getDoc(gameRef);

      if (!gameDoc.exists()) {
        toast({
          variant: "destructive",
          title: "Game not found",
          description: `Nothing is running with the code ${gameCode}. Check it against the TV.`,
        });
        return;
      }
      
      const playersRef = collection(firestore, `games/${gameCode}/players`);
      const newPlayer: Omit<Player, 'id'> = {
        name: data.name,
        score: 0,
      };

      const newPlayerRef = await addDocumentNonBlocking(playersRef, newPlayer);

      if (!newPlayerRef?.id) {
        throw new Error("Could not generate player ID");
      }

      localStorage.setItem(`jeopardy-player-${gameCode}`, newPlayerRef.id);
      
      router.push(`/play/${gameCode}`);
    } catch (error) {
      console.error("Error joining game:", error);
      toast({
        variant: "destructive",
        title: "Could not join",
        description: "Check your connection and try again.",
      });
    }
  }

  if (!gameCode) {
    return (
      <div className="space-y-6">
        <h1 className="font-headline text-7xl font-black uppercase leading-[0.85]">Join a game</h1>
        <p className="text-lg">Type the six characters from the TV, or point your camera at the QR code there.</p>
        <JoinByCode />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <h1 className="font-headline text-7xl font-black uppercase leading-[0.85]">Take a seat</h1>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel className="text-lg">Write your name on the desk</FormLabel>
              {/* The same desk the player gets on the TV */}
              <div className="border-4 border-ink bg-ink focus-within:ring-4 focus-within:ring-tile">
                <p aria-hidden className="bg-tile py-2 text-center font-headline text-6xl font-black leading-none text-white">$0</p>
                <FormControl>
                  <input
                    {...field}
                    autoComplete="given-name"
                    autoFocus
                    maxLength={20}
                    className={cn("h-24 w-full bg-white px-3 text-center font-hand text-ink outline-none", field.value.length > 11 ? "text-4xl" : "text-6xl")}
                  />
                </FormControl>
              </div>
              <FormMessage className="text-base font-bold" />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Joining" : `Join game ${gameCode}`}
        </Button>
      </form>
    </Form>
  );
}
