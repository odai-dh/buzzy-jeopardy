import type { ReactNode } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SiteFooter, SiteHeader } from '@/components/site-header';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-3 border-t-4 border-ink py-7 md:grid-cols-[260px_minmax(0,1fr)] md:py-9">
      <h2 className="font-headline text-4xl font-black uppercase leading-[0.9] md:text-5xl">{title}</h2>
      <div className="max-w-2xl space-y-4 text-lg leading-relaxed">{children}</div>
    </section>
  );
}

export default function HowToPlay() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader current="how-to-play" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-6 pt-4 md:px-8">
        <h1 className="pb-8 font-headline text-8xl font-black uppercase leading-[0.8] md:text-[11rem]">Rules</h1>

        <Section title="You need">
          <p>
            One big screen for the board, a phone for each player, and one person to host. The host runs the board and
            decides which answers count, so they don&apos;t play.
          </p>
        </Section>

        <Section title="Setting up">
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold">
            <li>The host makes a board. Name five topics for the AI, or write every clue yourself.</li>
            <li>Open the game on the big screen. It shows a QR code and a six-character code.</li>
            <li>Players scan it, write their names, and appear on the screen. Then the host starts the game.</li>
          </ol>
          <p>If you are running the game from your own computer, everyone has to be on the same WiFi.</p>
        </Section>

        <Section title="Each turn">
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold">
            <li>One player calls out a category and an amount, and the host opens that square.</li>
            <li>The clue shows on every phone and the buzzers light up. The first one in gets to answer.</li>
            <li>They type the answer. In the TV tradition, put it as a question: &ldquo;What is Stockholm?&rdquo;</li>
            <li>The host marks it right or wrong. If it&apos;s a close call, the AI can give a second opinion.</li>
          </ol>
        </Section>

        <Section title="Scoring">
          <div className="flex flex-wrap gap-3 font-headline text-4xl font-black leading-none text-white md:text-5xl">
            <p className="bg-tile px-5 py-4">Right +$400</p>
            <p className="bg-buzzer px-5 py-4">Wrong −$400</p>
          </div>
          <p>
            A right answer wins the value of the square and the next pick. A wrong one loses the same amount, and the
            pick goes to whoever is in the lead. Yes, you can go below zero.
          </p>
        </Section>

        <Section title="Daily Double">
          <p>
            Some squares hide one. Only the player who picked it can answer, and they bet before they see the clue. The
            smallest bet is $5. The largest is your whole score, or $1,000 if you have less than that.
          </p>
        </Section>

        <Section title="Winning">
          <p>The game ends when the board is empty, or when the host ends it. Highest score wins.</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg">
              <Link href="/create">Host a game</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/join">Join a game</Link>
            </Button>
          </div>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
