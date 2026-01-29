"use client";

import { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Copy } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface QRCodeDisplayProps {
  gameCode: string;
}

export function QRCodeDisplay({ gameCode }: QRCodeDisplayProps) {
  const [joinUrl, setJoinUrl] = useState('');

  useEffect(() => {
    // Use NEXT_PUBLIC_APP_URL for a publicly accessible URL in development,
    // otherwise fall back to window.location.origin.
    const origin = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
    const url = `${origin}/join?code=${gameCode}`;
    setJoinUrl(url);
  }, [gameCode]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(joinUrl);
    toast({
      title: 'Copied to clipboard!',
      description: 'The join link has been copied.',
    });
  };

  if (!joinUrl) {
    return null; // Or a loading spinner
  }

  return (
    <Card className="w-full max-w-md text-center glass-card border-border">
      <CardHeader>
        <CardTitle className="font-headline text-2xl text-gradient-primary">Players, Join Here!</CardTitle>
        <CardDescription className="text-muted-foreground">Scan the QR code with your phone or use the link below.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="p-4 bg-white rounded-xl shadow-lg">
          <QRCodeCanvas value={joinUrl} size={256} level="H" />
        </div>
        <div className="flex w-full items-center space-x-2">
          <Input value={joinUrl} readOnly className="bg-secondary border-border" />
          <Button variant="outline" size="icon" onClick={copyToClipboard} className="border-border hover:bg-secondary">
            <Copy className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
