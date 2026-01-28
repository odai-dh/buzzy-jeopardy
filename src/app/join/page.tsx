import { Suspense } from 'react';
import { JoinGameForm } from '@/components/jeopardy/join-game-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

function JoinGameFormLoader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-3xl text-primary">Join Game</CardTitle>
          <CardDescription>Enter your name to join the fun!</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center h-24">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


export default function JoinPage() {
  return (
    <Suspense fallback={<JoinGameFormLoader />}>
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <CardTitle className="font-headline text-3xl text-primary">Join Game</CardTitle>
            <CardDescription>Enter your name to join the fun!</CardDescription>
          </CardHeader>
          <CardContent>
            <JoinGameForm />
          </CardContent>
        </Card>
      </div>
    </Suspense>
  );
}
