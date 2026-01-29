'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { JoinGameForm } from '@/components/jeopardy/join-game-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Sparkles, Users } from 'lucide-react';

// This component contains the actual UI, and will be rendered by the Suspense boundary
function JoinGamePageContent() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen gradient-game-bg p-4">
            {/* Background effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-[hsl(var(--game-pink))]/20 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/20 rounded-full blur-3xl animate-pulse delay-500" />
            </div>

            {/* Logo */}
            <Link href="/" className="relative z-10 flex items-center gap-2 mb-8 group">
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

            <Card className="relative z-10 w-full max-w-sm glass-card border-border">
                <CardHeader className="text-center">
                    <div className="mx-auto w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mb-4 glow-primary">
                        <Users className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="font-headline text-3xl text-gradient-primary">Join Game</CardTitle>
                    <CardDescription className="text-muted-foreground">Enter your name to join the fun!</CardDescription>
                </CardHeader>
                <CardContent>
                    {/* The form now fetches its own data */}
                    <JoinGameForm />
                </CardContent>
            </Card>
        </div>
    );
}


export default function JoinPage() {
    return (
        // The Suspense boundary is crucial for useSearchParams to work correctly
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen gradient-game-bg">
                <Loader2 className="h-16 w-16 animate-spin text-primary" />
            </div>
        }>
            <JoinGamePageContent />
        </Suspense>
    );
}
