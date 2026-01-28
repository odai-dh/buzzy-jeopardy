"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { ref, push, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "@/hooks/use-toast";
import { Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const joinSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(20, "Name cannot be longer than 20 characters."),
});

type JoinFormValues = z.infer<typeof joinSchema>;

export function JoinGameForm() {
  const router = useRouter();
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
      const playersRef = ref(db, `games/${gameCode}/players`);
      const newPlayerRef = push(playersRef);
      const playerId = newPlayerRef.key;

      if (!playerId) {
        throw new Error("Could not generate player ID");
      }

      await set(newPlayerRef, {
        id: playerId,
        name: data.name,
        score: 0,
      });

      localStorage.setItem(`jeopardy-player-${gameCode}`, playerId);
      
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
                <Input placeholder="Alex Trebek" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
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
