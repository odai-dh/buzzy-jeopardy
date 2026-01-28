import { CreateGameForm } from "@/components/jeopardy/create-game-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function CreateGamePage() {
  return (
    <main className="container mx-auto py-8 px-4 md:px-6">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl text-primary">Create a New Game</CardTitle>
            <CardDescription>Fill out the board below to start your own Jeopardy! game.</CardDescription>
          </CardHeader>
          <CardContent>
            <CreateGameForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
