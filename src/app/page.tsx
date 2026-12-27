import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { DemoRound } from '@/components/jeopardy/demo-round';
import { JoinByCode } from '@/components/jeopardy/join-by-code';
import { SiteFooter, SiteHeader } from '@/components/site-header';

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto grid w-full max-w-[1500px] flex-1 content-start gap-x-10 gap-y-5 px-4 md:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_auto_1fr]">
        <h1 className="text-balance pt-1 font-headline text-[2.6rem] font-black uppercase leading-[0.88] lg:col-start-2 lg:pt-0 lg:text-[4.4rem]">
          Quiz board on the TV. Buzzers on your phones.
        </h1>

        <div className="space-y-2 lg:order-last lg:col-start-2">
          <p className="font-bold">Joining someone else&apos;s game?</p>
          <JoinByCode />
        </div>

        <DemoRound className="h-[118vw] max-h-[74dvh] sm:h-[74dvh] lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:h-[calc(100dvh-8rem)] lg:max-h-none lg:min-h-[480px]" />

        <div className="space-y-5 lg:col-start-2 lg:row-start-2">
          <p className="text-lg leading-snug">
            Try the board: pick a square. When your friends are here, make one with your own topics.
          </p>
          <Button asChild size="lg" className="w-full">
            <Link href="/create">Host a game</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
