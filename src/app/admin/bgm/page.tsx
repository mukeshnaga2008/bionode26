'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Music, Tv, ExternalLink } from 'lucide-react';
import DnaCanvas from '@/components/DnaCanvas';
import WinnerBgmManager from '@/components/WinnerBgmManager';

export default function AdminBgmManagementPage() {
  return (
    <div className="min-h-screen bg-[#020914]/30 text-[#D9E8F5] relative selection:bg-cyan-400 selection:text-slate-950 flex flex-col justify-between font-sans">
      <DnaCanvas className="opacity-40" speed={0.01} particlesCount={40} />

      {/* Glass Header */}
      <header className="sticky top-0 z-40 border-b border-cyan-500/15 bg-slate-950/70 backdrop-blur-xl px-6 lg:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link href="/admin" className="p-2 rounded-lg bg-slate-900 border border-cyan-500/20 text-slate-400 hover:text-cyan-300 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xl font-bold font-mono tracking-widest text-cyan-300">
              BIONODE ’26 // BGM AUDIO CONTROLLER
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono">
          <Link
            href="/admin/display-control"
            className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 flex items-center gap-1.5 transition-colors"
          >
            <Tv className="w-3.5 h-3.5" />
            <span>DISPLAY CONTROL ROOM</span>
          </Link>
          <Link
            href="/display"
            target="_blank"
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 flex items-center gap-1.5 transition-colors"
          >
            <span>STAGE LED DISPLAY</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-6 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-black font-mono tracking-tight text-white flex items-center gap-3">
              <Music className="w-7 h-7 text-cyan-400" />
              Ceremony Winner BGM Management
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Upload custom background music for 1st, 2nd, and 3rd place winners. Tracks trigger automatically during the Grand Reveal.
            </p>
          </div>
        </div>

        {/* The Audio Suite */}
        <WinnerBgmManager />
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-cyan-500/10 bg-slate-950/60 backdrop-blur-md px-6 py-4 text-center text-xs font-mono text-slate-500">
        BIONODE ’26 AUDIO SYSTEM // Department of Biotechnology & Bioinformatics Community // BIT Sathy
      </footer>
    </div>
  );
}
