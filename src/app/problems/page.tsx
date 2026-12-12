'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileQuestion, Sparkles, ArrowRight, Shield } from 'lucide-react';
import DnaCanvas from '@/components/DnaCanvas';
import { ProblemRecord } from '@/lib/types';

export default function PublicProblemsPage() {
  const [problems, setProblems] = useState<ProblemRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/problems')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setProblems(data.problems || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#020914]/25 text-[#D9E8F5] relative selection:bg-cyan-400 selection:text-slate-950 flex flex-col justify-between font-sans">
      <DnaCanvas className="opacity-40" speed={0.01} particlesCount={40} />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-cyan-500/15 bg-slate-950/70 backdrop-blur-xl px-6 lg:px-12 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-3">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xl font-bold font-mono tracking-widest text-cyan-300">
            BIONODE ’26
          </span>
        </Link>

        <nav className="hidden md:flex items-center space-x-6 text-xs font-mono">
          <Link href="/" className="text-slate-300 hover:text-cyan-300 transition-colors">
            HOME
          </Link>
          <Link href="/teams" className="text-slate-300 hover:text-cyan-300 transition-colors">
            TEAMS
          </Link>
          <Link href="/problems" className="text-cyan-300 font-bold">
            PROBLEMS
          </Link>
          <Link href="/results" className="text-slate-300 hover:text-cyan-300 transition-colors">
            RESULTS
          </Link>
          <Link
            href="/admin"
            className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/30 text-cyan-300"
          >
            COMMAND CENTER
          </Link>
        </nav>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl mx-auto w-full px-6 lg:px-12 py-12 space-y-10">
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono tracking-widest uppercase">
            <FileQuestion className="w-3.5 h-3.5" />
            10 OFFICIAL RESEARCH CHALLENGES
          </div>
          <h1 className="text-4xl lg:text-5xl font-black font-mono text-white tracking-tight">
            PROBLEM STATEMENTS
          </h1>
          <p className="text-sm text-slate-400 font-mono">
            Scientific grand challenges spanning computational biology, antimicrobial resistance, pharmacogenomics, and digital health safety.
          </p>
        </div>

        {/* Problems Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {problems.map((prob) => (
            <div
              key={prob.problem_id}
              className="p-8 rounded-3xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-xl hover:border-cyan-400/50 transition-all flex flex-col justify-between shadow-xl space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 rounded-full bg-cyan-950 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold">
                    {prob.problem_id}
                  </span>
                  <span className="text-xs font-mono text-teal-400 uppercase tracking-wider">
                    {prob.track}
                  </span>
                </div>

                <h2 className="text-2xl font-black font-mono text-white tracking-wide">
                  {prob.problem_title}
                </h2>

                <p className="text-sm text-slate-300 font-sans leading-relaxed mt-3">
                  {prob.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>BIT SATHY BIOTECHNOLOGY</span>
                <Link
                  href={`/teams?problem=${prob.problem_id}`}
                  className="text-cyan-400 hover:underline flex items-center gap-1 font-bold"
                >
                  <span>VIEW ASSIGNED TEAMS</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-cyan-500/15 bg-slate-950/70 backdrop-blur-md py-6 text-center text-xs font-mono text-slate-500">
        BIONODE ’26 // BIOINFORMATICS & DATA ANALYTICS COMMUNITY // BIT SATHY
      </footer>
    </div>
  );
}
