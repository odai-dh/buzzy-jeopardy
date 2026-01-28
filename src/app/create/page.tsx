"use client";

import { useState } from "react";
import { CreateGameForm } from "@/components/jeopardy/create-game-form";
import { CreateGameAIForm } from "@/components/jeopardy/create-game-ai-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, PenTool } from "lucide-react";

export default function CreateGamePage() {
  return (
    <main className="container mx-auto py-8 px-4 md:px-6">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl text-primary">Create a New Game</CardTitle>
            <CardDescription>Choose how you want to create your Jeopardy! game.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="ai" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="ai" className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  AI Generated
                </TabsTrigger>
                <TabsTrigger value="manual" className="flex items-center gap-2">
                  <PenTool className="h-4 w-4" />
                  Manual Entry
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="ai" className="space-y-4">
                <div className="bg-accent/10 border border-accent rounded-lg p-4 mb-4">
                  <p className="text-sm text-foreground">
                    <strong>✨ AI Mode:</strong> Just enter category names and let AI generate all the clues, answers, and Daily Doubles for you automatically!
                  </p>
                </div>
                <CreateGameAIForm />
              </TabsContent>
              
              <TabsContent value="manual" className="space-y-4">
                <div className="bg-muted rounded-lg p-4 mb-4">
                  <p className="text-sm text-muted-foreground">
                    <strong>✏️ Manual Mode:</strong> Create your game from scratch by filling in every clue and answer yourself.
                  </p>
                </div>
                <CreateGameForm />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
