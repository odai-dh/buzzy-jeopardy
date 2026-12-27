import type { Metadata, Viewport } from 'next';
import { Besley, Caveat_Brush, Sofia_Sans, Sofia_Sans_Extra_Condensed } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase';

const headline = Sofia_Sans_Extra_Condensed({
  subsets: ['latin', 'latin-ext'],
  weight: ['800', '900'],
  variable: '--font-headline',
});
const body = Sofia_Sans({ subsets: ['latin', 'latin-ext'], variable: '--font-body' });
const clue = Besley({ subsets: ['latin', 'latin-ext'], variable: '--font-clue' });
const hand = Caveat_Brush({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--font-hand' });

export const metadata: Metadata = {
  title: 'BuzzyJeopardy',
  description: 'Put a quiz board on the TV and use your phones as buzzers.',
  icons: {
    icon: [
      { url: '/favicon_io/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon_io/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/favicon_io/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#ffc414',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${headline.variable} ${body.variable} ${clue.variable} ${hand.variable}`}
      suppressHydrationWarning
    >
      <body className="font-body antialiased" suppressHydrationWarning>
        <FirebaseClientProvider>
          {children}
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
