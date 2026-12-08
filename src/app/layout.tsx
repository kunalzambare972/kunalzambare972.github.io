import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, Martian_Mono, Outfit } from 'next/font/google';
import { person, siteDescription } from '@/content';
import { siteUrl } from '@/lib/site';
import { Shell } from '@/components/Shell';
import './globals.css';

const sans = Outfit({ subsets: ['latin'], variable: '--font-outfit', display: 'swap' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: 'italic', variable: '--font-instrument', display: 'swap' });
const mono = Martian_Mono({ subsets: ['latin'], variable: '--font-martian', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: { canonical: './' },
  title: { default: `${person.name} — AI/ML Engineer, Computer Vision & Reinforcement Learning`, template: `%s — ${person.name}` },
  description: siteDescription,
  authors: [{ name: person.name, url: person.github }],
  openGraph: { title: person.name, description: siteDescription, type: 'website', images: ['/og.jpg'] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#050f11', width: 'device-width', initialScale: 1 };

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: person.name,
  jobTitle: person.role,
  image: `${siteUrl}/media/portrait.jpg`,
  email: `mailto:${person.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Mumbai', addressCountry: 'IN' },
  alumniOf: 'University of Mumbai',
  sameAs: [person.github, person.linkedin],
};

/** Runs before first paint: hides the intro for returning visitors and modest hardware. */
const skipIntro = `try{var n=navigator;if(n.deviceMemory<=4||n.hardwareConcurrency<=4||(n.connection&&n.connection.saveData)||sessionStorage.getItem('kz972'))document.documentElement.classList.add('no-intro')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: skipIntro }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
