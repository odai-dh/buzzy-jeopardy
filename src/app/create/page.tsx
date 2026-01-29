"use client";

import { useState } from "react";
import Link from "next/link";
import { CreateGameForm } from "@/components/jeopardy/create-game-form";
import { CreateGameAIForm } from "@/components/jeopardy/create-game-ai-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, PenTool, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CreateGamePage() {
  return (
    <main className="min-h-screen gradient-game-bg">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-[hsl(var(--game-blue))]/20 rounded-full blur-3xl animate-pulse delay-700" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-border glass">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <div className="absolute inset-0 gradient-accent rounded-lg blur group-hover:blur-md transition-all" />
              <div className="relative gradient-accent p-2 rounded-lg">
                <Sparkles className="h-5 w-5 text-background" />
              </div>
            </div>
            <span className="text-xl font-bold text-gradient-accent font-headline">
              JeopardyVerse
            </span>
          </Link>
          <Button asChild variant="ghost" className="text-muted-foreground hover:text-foreground">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back Home
            </Link>
          </Button>
        </div>
      </header>

      <div className="relative z-10 container mx-auto py-8 px-4 md:px-6">
        <div className="max-w-4xl mx-auto">
          <Card className="glass-card border-border">
            <CardHeader>
              <CardTitle className="font-headline text-3xl text-gradient-primary">Create a New Game</CardTitle>
              <CardDescription className="text-muted-foreground">Choose how you want to create your Jeopardy! game.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="ai" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6 bg-secondary">
                  <TabsTrigger value="ai" className="flex items-center gap-2 data-[state=active]:gradient-primary data-[state=active]:text-white">
                    <Sparkles className="h-4 w-4" />
                    AI Generated
                  </TabsTrigger>
                  <TabsTrigger value="manual" className="flex items-center gap-2 data-[state=active]:gradient-cool data-[state=active]:text-white">
                    <PenTool className="h-4 w-4" />
                    Manual Entry
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="ai" className="space-y-4">
                  <div className="bg-accent/10 border border-accent/30 rounded-lg p-4 mb-4">
                    <p className="text-sm text-foreground">
                      <strong className="text-accent">✨ AI Mode:</strong> Just enter category names and let AI generate all the clues, answers, and Daily Doubles for you automatically!
                    </p>
                  </div>
                  <CreateGameAIForm />
                </TabsContent>
                
                <TabsContent value="manual" className="space-y-4">
                  <div className="bg-secondary rounded-lg p-4 mb-4 border border-border">
                    <p className="text-sm text-muted-foreground">
                      <strong className="text-foreground">✏️ Manual Mode:</strong> Create your game from scratch by filling in every clue and answer yourself.
                    </p>
                  </div>
                  <CreateGameForm />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
