import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight } from 'lucide-react';

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'jeopardy-hero');

  return (
    <main className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-primary"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
              <path d="M12 12v-2" />
              <path d="M12 18h.01" />
            </svg>
            <span className="text-lg font-bold font-headline text-primary">JeopardyVerse</span>
          </Link>
          <Button asChild>
            <Link href="/create">
              Create Game
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </header>

      <div className="flex-1">
        <section className="relative w-full py-12 md:py-24 lg:py-32">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              data-ai-hint={heroImage.imageHint}
              fill
              className="object-cover object-center opacity-10"
            />
          )}
          <div className="container relative mx-auto px-4 md:px-6 text-center">
            <div className="max-w-3xl mx-auto space-y-4">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline text-primary">
                Welcome to JeopardyVerse
              </h1>
              <p className="text-lg text-foreground/80 md:text-xl">
                The ultimate platform to create and host your own Jeopardy-style quiz games. Challenge your friends, test your knowledge, and have fun!
              </p>
              <Button asChild size="lg">
                <Link href="/create">
                  Create Your First Game <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 bg-card border-y">
          <div className="container mx-auto px-4 md:px-6">
            <div className="grid gap-10 md:grid-cols-3">
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="p-3 rounded-full bg-primary/10 text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8"><path d="M12 2a10 10 0 1 0 10 10" /><path d="M12 18a10 10 0 0 0 10-10" /><path d="M2 12a10 10 0 0 0 10 10" /><path d="M12 2a10 10 0 0 0-10 10" /><path d="M12 12v-2" /><path d="M12 18h.01" /></svg>
                </div>
                <h3 className="text-2xl font-bold font-headline">1. Create</h3>
                <p className="text-muted-foreground">
                  Easily build your game board. Define categories, write clues and answers, and even set Daily Doubles.
                </p>
              </div>
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="p-3 rounded-full bg-primary/10 text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8"><path d="M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8"/><path d="M10 19v-3.96 3.15"/><path d="m10 15-3.5-3.5 3.5-3.5"/><path d="M14 13h6"/><path d="M17 10v6"/></svg>
                </div>
                <h3 className="text-2xl font-bold font-headline">2. Share</h3>
                <p className="text-muted-foreground">
                  Generate a unique game code and QR code. Players can join instantly from their smartphones.
                </p>
              </div>
              <div className="flex flex-col items-center text-center space-y-2">
                 <div className="p-3 rounded-full bg-primary/10 text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8"><path d="M3.85 8.62a4 4 0 0 1 6.3-1.7l1.7 1.7a4 4 0 0 1-1.7 6.3l-1.7-1.7a.5.5 0 1 1 .7-.7l1.7 1.7a3 3 0 0 0 4.25-4.24l-1.7-1.7a3 3 0 0 0-4.24 0l-.7.7"/><path d="m19.25 14.25-3.5-3.5 3.5-3.5"/><path d="M20.15 15.38a4 4 0 0 1-6.3 1.7l-1.7-1.7a4 4 0 0 1 1.7-6.3l1.7 1.7a.5.5 0 1 1-.7.7l-1.7-1.7a3 3 0 0 0-4.25 4.24l1.7 1.7a3 3 0 0 0 4.24 0l.7-.7"/></svg>
                </div>
                <h3 className="text-2xl font-bold font-headline">3. Play</h3>
                <p className="text-muted-foreground">
                  Experience real-time gameplay with live buzzers, scoring, and AI-assisted answer validation for the host.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
      <footer className="bg-muted text-muted-foreground py-6">
        <div className="container mx-auto text-center">
            <p>Built for fun. Inspired by a classic.</p>
        </div>
      </footer>
    </main>
  );
}
