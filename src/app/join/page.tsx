'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { JoinGameForm } from '@/components/jeopardy/join-game-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

function JoinGameFlow() {
  const searchParams = useSearchParams();
  const gameCode = searchParams.get('code');

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-3xl text-primary">Join Game</CardTitle>
          <CardDescription>Enter your name to join the fun!</CardDescription>
        </CardHeader>
        <CardContent>
          <JoinGameForm gameCode={gameCode ?? undefined} />
        </CardContent>
      </Card>
    </div>
  );
}

export default function JoinPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    }>
      <JoinGameFlow />
    </Suspense>
  );
}
