import { Suspense } from 'react';
import { PlayerView } from '@/components/jeopardy/player-view';
import { ScreenMessage } from '@/components/jeopardy/screen-message';

export default async function PlayPage({ params }: { params: Promise<{ gameCode: string }> }) {
  const { gameCode } = await params;
  
  return (
    <Suspense fallback={<ScreenMessage>Finding your seat</ScreenMessage>}>
        <PlayerView gameCode={gameCode} />
    </Suspense>
  );
}
