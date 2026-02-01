import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, Zap, Users, Trophy, Star, Monitor, Smartphone, HelpCircle } from 'lucide-react';

export default function HowToPlay() {
  return (
    <main className="min-h-screen gradient-game-bg overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-40 right-20 w-96 h-96 bg-[hsl(var(--game-blue))]/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-[hsl(var(--game-pink))]/20 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-border glass">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2 group">
            <img src="/favicon_io/android-chrome-192x192.png" alt="BuzzyJeopardy" className="w-10 h-10" />
            <span className="text-xl font-bold text-gradient-accent font-headline">
              BuzzyJeopardy
            </span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/how-to-play" className="text-accent font-medium">
              How to Play
            </Link>
            <Button asChild className="gradient-primary hover:opacity-90 border-0 glow-primary">
              <Link href="/create">
                Create Game
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto text-center space-y-4">
            <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <h1 className="text-4xl md:text-6xl font-extrabold font-headline">
              <span className="text-gradient-cool">How to</span>{' '}
              <span className="text-gradient-accent">Play</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to know to host an epic game night!
            </p>
          </div>
        </div>
      </section>

      {/* Quick Start */}
      <section className="relative z-10 py-12">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold text-center mb-12 font-headline">
            <span className="text-gradient-cool">Quick Start</span> - Play in 2 Minutes!
          </h2>

          <div className="grid gap-6 md:grid-cols-4 max-w-5xl mx-auto">
            {[
              { step: 1, title: "Create", desc: "Click 'Create Game' and choose AI or manual mode", icon: "✨" },
              { step: 2, title: "Share", desc: "Share the game code or QR code with players", icon: "📱" },
              { step: 3, title: "Join", desc: "Players scan QR or enter code on their phones", icon: "👥" },
              { step: 4, title: "Play!", desc: "Host clicks clues, players buzz in to answer!", icon: "🎯" },
            ].map((item) => (
              <div key={item.step} className="relative group">
                <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <Card className="relative glass-card border-border h-full hover:scale-105 transition-transform">
                  <CardHeader className="text-center pb-2">
                    <div className="text-4xl mb-2">{item.icon}</div>
                    <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center mx-auto mb-2">
                      <span className="text-lg font-bold text-white">{item.step}</span>
                    </div>
                    <CardTitle className="font-headline">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center text-muted-foreground text-sm">
                    {item.desc}
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Host vs Player */}
      <section className="relative z-10 py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid gap-8 md:grid-cols-2 max-w-5xl mx-auto">
            {/* Host Card */}
            <Card className="glass-card border-border overflow-hidden">
              <CardHeader className="gradient-primary">
                <CardTitle className="flex items-center gap-3 text-white font-headline text-2xl">
                  <Monitor className="h-8 w-8" />
                  Host (Game Master)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <p className="text-muted-foreground">
                  The host controls the game from a computer or tablet (main screen).
                </p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-accent">▸</span>
                    <div>
                      <strong>Start game</strong> - Click any clue on the board
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent">▸</span>
                    <div>
                      <strong>Reveal answer</strong> - Click "Reveal Answer" button
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent">▸</span>
                    <div>
                      <strong>Judge answers</strong> - Click ✅ Correct or ❌ Incorrect
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent">▸</span>
                    <div>
                      <strong>Skip question</strong> - Click "Mark as No Answer"
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Player Card */}
            <Card className="glass-card border-border overflow-hidden">
              <CardHeader className="gradient-accent">
                <CardTitle className="flex items-center gap-3 text-background font-headline text-2xl">
                  <Smartphone className="h-8 w-8" />
                  Players
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <p className="text-muted-foreground">
                  Players join from their phones and compete to buzz in first!
                </p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-accent">▸</span>
                    <div>
                      <strong>Join game</strong> - Enter code or scan QR
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent">▸</span>
                    <div>
                      <strong>Buzz in</strong> - Tap the big BUZZ button
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent">▸</span>
                    <div>
                      <strong>Answer</strong> - Type your answer and submit
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent">▸</span>
                    <div>
                      <strong>Win!</strong> - Get the most points to win
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Special Features */}
      <section className="relative z-10 py-12">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold text-center mb-12 font-headline">
            <Star className="inline h-8 w-8 text-accent mr-2" />
            Special Features
          </h2>

          <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
            <Card className="glass-card border-border text-center p-6">
              <div className="text-5xl mb-4">⭐</div>
              <h3 className="text-xl font-bold mb-2 font-headline text-accent">Daily Double</h3>
              <p className="text-muted-foreground text-sm">
                Special clues where you can wager your points! High risk, high reward!
              </p>
            </Card>

            <Card className="glass-card border-border text-center p-6">
              <div className="text-5xl mb-4">🤖</div>
              <h3 className="text-xl font-bold mb-2 font-headline text-accent">AI Generated</h3>
              <p className="text-muted-foreground text-sm">
                Enter any topic and let AI create questions for you automatically!
              </p>
            </Card>

            <Card className="glass-card border-border text-center p-6">
              <div className="text-5xl mb-4">🎵</div>
              <h3 className="text-xl font-bold mb-2 font-headline text-accent">Sound Effects</h3>
              <p className="text-muted-foreground text-sm">
                Authentic thinking music and clapping sounds for correct answers!
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Tips */}
      <section className="relative z-10 py-12">
        <div className="container mx-auto px-4 md:px-6">
          <Card className="glass-card border-border max-w-3xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 font-headline text-2xl">
                <HelpCircle className="h-6 w-6 text-accent" />
                Pro Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">💡</span>
                <div>
                  <strong>Phrase as a question</strong> - Like real Jeopardy, say "What is..." or "Who is..."
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">⚡</span>
                <div>
                  <strong>Speed matters</strong> - First to buzz gets to answer, so be quick!
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">📱</span>
                <div>
                  <strong>Same WiFi</strong> - Make sure all players are on the same WiFi network
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">🏆</span>
                <div>
                  <strong>Board control</strong> - The player who answers correctly picks the next clue!
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-16">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl font-bold mb-6 font-headline">Ready to Play?</h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="text-lg px-8 py-6 gradient-accent hover:opacity-90 text-background font-bold glow-accent border-0">
              <Link href="/create">
                <Zap className="mr-2 h-5 w-5" />
                Create a Game
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="text-lg px-8 py-6 glass hover:bg-white/10">
              <Link href="/join">
                <Users className="mr-2 h-5 w-5" />
                Join a Game
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border py-8">
        <div className="container mx-auto text-center space-y-2">
          <p className="text-muted-foreground">Inspired by Jeopardy! Built for game nights.</p>
          <p className="text-sm text-muted-foreground/70">
            Made with ❤️ by{' '}
            <a
              href="https://www.odaidh.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:text-accent/80 underline underline-offset-2 transition-colors"
            >
              Odai
            </a>
          </p>
        </div>
      </footer>
    </main>
  );
}
