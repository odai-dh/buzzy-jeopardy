import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles, Users, Zap, Trophy, Star } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen gradient-game-bg overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-40 right-20 w-96 h-96 bg-[hsl(var(--game-blue))]/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-[hsl(var(--game-pink))]/20 rounded-full blur-3xl animate-pulse delay-500" />
        <div className="absolute -bottom-20 right-10 w-64 h-64 bg-accent/20 rounded-full blur-3xl animate-pulse delay-700" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-border glass">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <img src="/favicon_io/android-chrome-192x192.png" alt="BuzzyJeopardy" className="w-10 h-10" />
            </div>
            <span className="text-xl font-bold text-gradient-accent font-headline">
              BuzzyJeopardy
            </span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/how-to-play" className="text-muted-foreground hover:text-accent transition-colors font-medium">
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

      {/* Hero Section */}
      <section className="relative z-10 py-20 md:py-32">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Floating badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass animate-bounce">
              <Star className="h-4 w-4 text-accent fill-accent" />
              <span className="text-sm text-muted-foreground">The #1 Quiz Game Platform</span>
              <Star className="h-4 w-4 text-accent fill-accent" />
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight font-headline">
              <span className="text-gradient-cool">
                Play. Compete.
              </span>
              <br />
              <span className="text-gradient-accent">
                Win Big!
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Create epic trivia battles with friends! Build custom game boards, 
              challenge players in real-time, and crown the ultimate champion. 🏆
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button asChild size="lg" className="text-lg px-8 py-6 gradient-accent hover:opacity-90 text-background font-bold glow-accent border-0">
                <Link href="/create">
                  <Zap className="mr-2 h-5 w-5" />
                  Start a Game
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
        </div>
      </section>

      {/* How It Works - Fun Cards */}
      <section className="relative z-10 py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 font-headline">
            How It <span className="text-gradient-cool">Works</span>
          </h2>
          
          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            <div className="group relative">
              <div className="absolute inset-0 bg-[hsl(var(--game-blue))] rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity" />
              <div className="relative glass-card rounded-2xl p-8 h-full hover:scale-105 transition-transform duration-300">
                <div className="w-16 h-16 rounded-2xl gradient-cool flex items-center justify-center mb-6 glow-cool">
                  <span className="text-3xl font-bold text-white">1</span>
                </div>
                <h3 className="text-2xl font-bold mb-3 font-headline">Create</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Write your own custom questions or pick a category and let AI generate them for you! Your game, your rules. ✨
                </p>
              </div>
            </div>

            {/* Card 2 */}
            <div className="group relative md:mt-8">
              <div className="absolute inset-0 bg-primary rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity" />
              <div className="relative glass-card rounded-2xl p-8 h-full hover:scale-105 transition-transform duration-300">
                <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mb-6 glow-primary">
                  <span className="text-3xl font-bold text-white">2</span>
                </div>
                <h3 className="text-2xl font-bold mb-3 font-headline">Share</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Share the game code or scan the QR code. Players join from their phones on the same WiFi – perfect for game nights! 📱
                </p>
              </div>
            </div>

            {/* Card 3 */}
            <div className="group relative">
              <div className="absolute inset-0 bg-accent rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity" />
              <div className="relative glass-card rounded-2xl p-8 h-full hover:scale-105 transition-transform duration-300">
                <div className="w-16 h-16 rounded-2xl gradient-accent flex items-center justify-center mb-6 glow-accent">
                  <span className="text-3xl font-bold text-background">3</span>
                </div>
                <h3 className="text-2xl font-bold mb-3 font-headline">Play!</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Real-time buzzers, live scoring, and AI-powered answer checking. May the smartest player win! 🎯
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fun Stats/Features */}
      <section className="relative z-10 py-16">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="text-center p-6 rounded-2xl glass">
              <div className="text-4xl mb-2">🎮</div>
              <div className="text-2xl font-bold">Easy</div>
              <div className="text-muted-foreground text-sm">To Setup</div>
            </div>
            <div className="text-center p-6 rounded-2xl glass">
              <div className="text-4xl mb-2">⚡</div>
              <div className="text-2xl font-bold">Real-time</div>
              <div className="text-muted-foreground text-sm">Gameplay</div>
            </div>
            <div className="text-center p-6 rounded-2xl glass">
              <div className="text-4xl mb-2">🤖</div>
              <div className="text-2xl font-bold">AI</div>
              <div className="text-muted-foreground text-sm">Powered</div>
            </div>
            <div className="text-center p-6 rounded-2xl glass">
              <div className="text-4xl mb-2">📱</div>
              <div className="text-2xl font-bold">Mobile</div>
              <div className="text-muted-foreground text-sm">Friendly</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="relative max-w-3xl mx-auto">
            <div className="absolute inset-0 gradient-primary rounded-3xl blur-2xl opacity-50" />
            <div className="relative gradient-primary rounded-3xl p-10 md:p-16 text-center">
              <Trophy className="h-16 w-16 text-accent mx-auto mb-6 drop-shadow-lg" />
              <h2 className="text-3xl md:text-4xl font-bold mb-4 font-headline">
                Ready to Host Your Game Night?
              </h2>
              <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                Create your first game in minutes. It's free, fun, and your friends will love it!
              </p>
              <Button asChild size="lg" className="text-lg px-10 py-6 bg-white hover:bg-white/90 text-primary font-bold shadow-xl">
                <Link href="/create">
                  Let's Go! <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border py-8">
        <div className="container mx-auto text-center space-y-2">
          <p className="text-muted-foreground">Inspired by Jeopardy! Built for game nights. 👾</p>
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
