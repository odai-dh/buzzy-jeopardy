'use client';

import { Suspense } from 'react';
import { JoinGameForm } from '@/components/jeopardy/join-game-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

// This component contains the actual UI, and will be rendered by the Suspense boundary
function JoinGamePageContent() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <CardTitle className="font-headline text-3xl text-primary">Join Game</CardTitle>
                    <CardDescription>Enter your name to join the fun!</CardDescription>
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
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-16 w-16 animate-spin text-primary" />
            </div>
        }>
            <JoinGamePageContent />
        </Suspense>
    );
}
