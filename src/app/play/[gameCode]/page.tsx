import { Suspense } from 'react';
import { PlayerView } from '@/components/jeopardy/player-view';
import { Loader2 } from 'lucide-react';
import { FirebaseClientProvider } from '@/firebase';

function PlayerViewLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background text-primary">
      <Loader2 className="h-16 w-16 animate-spin" />
    </div>
  );
}

export default function PlayPage({ params }: { params: { gameCode: string } }) {
  const { gameCode } = params;
  return (
    <Suspense fallback={<PlayerViewLoader />}>
        <PlayerView gameCode={gameCode} />
    </Suspense>
  );
}
