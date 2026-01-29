import { Suspense } from 'react';
import { PlayerView } from '@/components/jeopardy/player-view';
import { Loader2 } from 'lucide-react';

function PlayerViewLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen gradient-game-bg">
      <Loader2 className="h-16 w-16 animate-spin text-primary" />
    </div>
  );
}

export default async function PlayPage({ params }: { params: Promise<{ gameCode: string }> }) {
  const { gameCode } = await params;
  
  return (
    <Suspense fallback={<PlayerViewLoader />}>
        <PlayerView gameCode={gameCode} />
    </Suspense>
  );
}
