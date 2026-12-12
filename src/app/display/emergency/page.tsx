'use client';

import React from 'react';
import DnaCanvas from '@/components/DnaCanvas';
import { ShieldAlert } from 'lucide-react';
import Link from 'next/link';

export default function DisplayEmergencyPage() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#030712] text-[#f0f6ff] font-mono flex flex-col items-center justify-center p-8 select-none">
      <DnaCanvas className="opacity-40" speed={0.01} particlesCount={40} />

      <div className="relative z-10 flex flex-col items-center text-center max-w-3xl p-12 rounded-3xl border-2 border-amber-500/40 bg-slate-950/80 backdrop-blur-2xl shadow-[0_0_80px_rgba(245,158,11,0.25)]">
        <ShieldAlert className="w-24 h-24 text-amber-400 animate-pulse mb-6" />
        <h1 className="text-4xl lg:text-6xl font-black text-amber-300 tracking-widest mb-4">
          BIONODE ’26
        </h1>
        <div className="h-1 w-32 bg-amber-400/50 mb-6 rounded-full" />
        <p className="text-2xl lg:text-3xl font-bold text-slate-100 uppercase tracking-widest mb-4">
          PLEASE STAND BY
        </p>
        <p className="text-lg text-slate-400 uppercase tracking-wider mb-8">
          EVALUATION & RESULTS VERIFICATION IN PROGRESS
        </p>

        <div className="text-xs text-slate-500 tracking-widest">
          BIT SATHY // BIOTECHNOLOGY SEMINAR HALL
        </div>
      </div>
    </div>
  );
}
