'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Award, Info, Sparkles, Edit3, ShieldCheck } from 'lucide-react';

export default function JudgeIndexPage() {
  return (
    <div className="min-h-screen bg-[#050811] text-[#f0f6ff] flex items-center justify-center p-6 font-mono">
      <div className="max-w-2xl w-full bg-slate-900/80 border border-cyan-500/30 rounded-3xl p-8 backdrop-blur-2xl shadow-2xl space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 text-xs mb-3 border border-cyan-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            BIONODE ’26 JURY PORTAL
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            SCORING COMMAND CENTER
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Department of Biotechnology // Bannari Amman Institute of Technology
          </p>
        </div>

        <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/20 text-xs text-slate-300 space-y-1.5 leading-relaxed">
          <p className="font-bold text-cyan-300 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-cyan-400" /> IMPORTANT JURY MANDATE:
          </p>
          <p>
            BIONODE ’26 is NOT a coding competition. Coding and AI algorithms are enabling tools. Scores must reflect biological insight, scientific rigor, data validity, and clinical feasibility.
          </p>
          <p className="text-[11px] text-amber-300/90 pt-1 border-t border-cyan-500/10 flex items-center gap-1.5">
            <Edit3 className="w-3.5 h-3.5 text-amber-400" />
            <span><strong>FULL JURY EDIT ACCESS:</strong> Judges can unlock, adjust, and re-finalize criteria marks for any team at any time directly inside each round portal.</span>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/judge/round1"
            className="p-5 rounded-2xl bg-slate-950 border border-cyan-500/30 hover:border-cyan-400 flex flex-col justify-between transition-all group hover:shadow-[0_0_25px_rgba(0,240,255,0.15)]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-cyan-400 font-bold">STAGE 01</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 flex items-center gap-1">
                  <Edit3 className="w-2.5 h-2.5" /> EDIT ACCESS
                </span>
              </div>
              <h2 className="text-lg font-bold text-white mt-1.5 group-hover:text-cyan-300 transition-colors">
                Round 1 Evaluation
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Pitch Deck Scoring & Mark Revision (6 criteria, maximum 20 marks).
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-bold mt-4">
              <span>ENTER & EDIT SCORES</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/judge/round2"
            className="p-5 rounded-2xl bg-slate-950 border border-teal-500/30 hover:border-teal-400 flex flex-col justify-between transition-all group hover:shadow-[0_0_25px_rgba(13,223,186,0.15)]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-teal-400 font-bold">STAGE 02</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/20 flex items-center gap-1">
                  <Edit3 className="w-2.5 h-2.5" /> EDIT ACCESS
                </span>
              </div>
              <h2 className="text-lg font-bold text-white mt-1.5 group-hover:text-teal-300 transition-colors">
                Round 2 Evaluation
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Prototype & Scientific Defence (8 criteria, maximum 80 marks).
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-teal-400 font-bold mt-4">
              <span>ENTER & EDIT SCORES</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
          <Link href="/" className="hover:text-slate-300 transition-colors">
            ← Return to Public Homepage
          </Link>
          <Link href="/admin" className="hover:text-cyan-300 transition-colors">
            Event Control Center →
          </Link>
        </div>
      </div>
    </div>
  );
}
