import { JoinGameForm } from '@/components/jeopardy/join-game-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function JoinPage({ searchParams }: { searchParams: { code?: string } }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-3xl text-primary">Join Game</CardTitle>
          <CardDescription>Enter your name to join the fun!</CardDescription>
        </CardHeader>
        <CardContent>
          <JoinGameForm gameCode={searchParams.code} />
        </CardContent>
      </Card>
    </div>
  );
}
