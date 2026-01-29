"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { collection, getDoc, doc } from "firebase/firestore";
import { useFirestore, addDocumentNonBlocking } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "@/hooks/use-toast";
import { Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
          description: "The game code you entered is invalid. Please check and try again.",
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
      
      toast({
        title: `Welcome, ${data.name}!`,
        description: "You have successfully joined the game.",
      });

      router.push(`/play/${gameCode}`);
    } catch (error) {
      console.error("Error joining game:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "Could not join the game. Please check the game code and try again.",
      });
    }
  }

  if (!gameCode) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          No game code provided. Please scan the QR code again or use a valid join link.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Your Name</FormLabel>
              <FormControl>
                <Input placeholder="Alex Trebek" {...field} className="bg-secondary border-border" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full gradient-primary hover:opacity-90 glow-primary border-0" size="lg" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            "Join Game"
          )}
        </Button>
      </form>
    </Form>
  );
}
