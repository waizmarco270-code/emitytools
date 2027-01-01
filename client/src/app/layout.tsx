import { ClerkProvider } from '@clerk/nextjs';
import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import '@/styles/index.css';
import { AppShell } from '@/components/layout/AppShell';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
  weight: ['400', '500', '600', '700'],
});

export const viewport: Viewport = {
  themeColor: '#080808',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://emitytools.com'),
  title: {
    default: 'EmityTools — Powerful tools. Simpler workflows.',
    template: '%s — EmityTools',
  },
  description:
    'Discover powerful online tools designed to simplify everyday tasks, save time and help you work smarter. Built with precision by WaizMarco for EmityGate.',
  keywords: [
    'EmityTools',
    'EmityGate',
    'WaizMarco',
    'WaizCipher',
    'online tools',
    'PDF toolkit',
    'image optimizer',
    'invoice generator',
    'GST calculator',
    'EMI calculator',
    'QR scanner',
    'text utilities',
  ],
  authors: [{ name: 'WaizMarco', url: 'https://emitytools.com/founder' }],
  creator: 'WaizMarco',
  publisher: 'EmityGate',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon.png', type: 'image/png' },
      { url: '/logo-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://emitytools.com',
    siteName: 'EmityTools',
    title: 'EmityTools — Powerful tools. Simpler workflows.',
    description:
      'Discover powerful online tools designed to simplify everyday tasks, save time and help you work smarter. An EmityGate product created by WaizMarco.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'EmityTools — Minimal Luxury Online Tools by WaizMarco',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EmityTools — Powerful tools. Simpler workflows.',
    description:
      'Discover powerful online tools designed to simplify everyday tasks, save time and help you work smarter. An EmityGate product created by WaizMarco.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body
        className={`${inter.variable} ${mono.variable} font-sans bg-[#080808] text-text-primary antialiased min-h-screen selection:bg-white/20 selection:text-white`}
      >
        <ClerkProvider
          appearance={{
            variables: {
              colorPrimary: '#ffffff',
              colorBackground: '#111111',
              borderRadius: '0.75rem',
            },
            elements: {
              card: 'bg-[#111111] border border-white/10 shadow-2xl',
              formButtonPrimary: 'bg-white text-black hover:bg-neutral-200 font-bold',
              socialButtonsBlockButton: 'bg-[#181818] border border-white/10 text-white hover:bg-white/10',
              footerActionLink: 'text-white hover:text-neutral-300',
            },
          }}
        >
          <AppShell>{children}</AppShell>
        </ClerkProvider>
      </body>
    </html>
  );
}