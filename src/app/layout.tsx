import type { Metadata } from 'next';
import './globals.css';
import CinematicBackground from '@/components/CinematicBackground';

export const metadata: Metadata = {
  title: 'BIONODE ’26 | Biohealth & Digital Innovation | BIT Sathy',
  description:
    'BIONODE ’26 — Biohealth & Digital Innovation hackathon organized by the Bioinformatics & Data Analytics Community at Bannari Amman Institute of Technology.',
  keywords: [
    'BIONODE 26',
    'Biohealth',
    'Digital Innovation',
    'Bioinformatics',
    'BIT Sathy',
    'Bannari Amman Institute of Technology',
    'Hackathon',
    'Healthcare AI',
    'Genomics',
    'Drug Discovery',
  ],
  authors: [{ name: 'Bioinformatics & Data Analytics Community' }],
  openGraph: {
    title: 'BIONODE ’26 | Biohealth & Digital Innovation | BIT Sathy',
    description:
      'DECODE LIFE. BUILD THE FUTURE. Where biology meets data. Where ideas become impact.',
    siteName: 'BIONODE ’26',
    locale: 'en_US',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#050811] text-[#f0f6ff] antialiased min-h-screen relative selection:bg-cyan-400 selection:text-slate-950">
        <CinematicBackground />
        <div className="relative z-10 min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
