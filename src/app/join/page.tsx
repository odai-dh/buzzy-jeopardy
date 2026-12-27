import { Suspense } from 'react';
import { JoinGameForm } from '@/components/jeopardy/join-game-form';
import { SiteHeader } from '@/components/site-header';

export default function JoinPage() {
    return (
        <div className="flex min-h-dvh flex-col">
            <SiteHeader current="join" />
            <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-10 pt-6 md:pt-[12vh]">
                {/* The Suspense boundary is crucial for useSearchParams to work correctly */}
                <Suspense>
                    <JoinGameForm />
                </Suspense>
            </main>
        </div>
    );
}
