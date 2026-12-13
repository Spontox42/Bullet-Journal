import type { Metadata } from 'next';
import { Playfair_Display, Caveat_Brush } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AppShell } from '@/components/AppShell';
import { ThemeProvider } from '@/components/ThemeProvider';
import { LanguageProvider } from '@/components/LanguageProvider';

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair-display',
});

const caveatBrush = Caveat_Brush({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-caveat-brush',
  weight: '400'
});

export const metadata: Metadata = {
  title: 'Mon Bullet Journal',
  description: 'Votre application de bullet journal personnel.',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${playfairDisplay.variable} ${caveatBrush.variable}`} suppressHydrationWarning>
       <head>
        <meta name="theme-color" content="#f8b4d1" />
      </head>
      <body className={playfairDisplay.className}>
        <ThemeProvider>
          <LanguageProvider>
            <AppShell>{children}</AppShell>
          </LanguageProvider>
        </ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}
