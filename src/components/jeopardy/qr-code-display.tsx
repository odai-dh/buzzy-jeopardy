"use client";

import { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Button } from '../ui/button';
import { toast } from '@/hooks/use-toast';

interface QRCodeDisplayProps {
  gameCode: string;
}

export function QRCodeDisplay({ gameCode }: QRCodeDisplayProps) {
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    // Use NEXT_PUBLIC_APP_URL for a publicly accessible URL in development,
    // otherwise fall back to window.location.origin.
    setOrigin(process.env.NEXT_PUBLIC_APP_URL || window.location.origin);
  }, []);

  const joinUrl = `${origin}/join?code=${gameCode}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      toast({ title: 'Join link copied' });
    } catch {
      toast({ variant: 'destructive', title: 'Could not copy the link', description: joinUrl });
    }
  };

  if (!origin) {
    return null;
  }

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center lg:gap-10">
      <div className="w-fit border-[10px] border-ink bg-white p-4">
        <QRCodeCanvas value={joinUrl} size={512} level="M" bgColor="#ffffff" fgColor="#0c0f1d" style={{ width: 'min(60vw, 34dvh)', height: 'min(60vw, 34dvh)' }} />
      </div>
      <div>
        <p className="text-xl md:text-2xl">
          Point your phone camera at this, or go to{' '}
          <span className="font-bold [overflow-wrap:anywhere]">{origin.replace(/^https?:\/\//, '')}/join</span> and type
        </p>
        <p className="py-2 font-headline text-[clamp(4.5rem,10vw,10rem)] font-black leading-[0.85]">{gameCode}</p>
        <Button variant="outline" onClick={copyToClipboard}>
          Copy join link
        </Button>
      </div>
    </div>
  );
}
