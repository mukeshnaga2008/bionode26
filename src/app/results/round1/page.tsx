'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, Trophy, ArrowLeft, Search } from 'lucide-react';
import DnaCanvas from '@/components/DnaCanvas';

export default function Round1PublicResultsPage() {
  const [results, setResults] = useState<any[]>([]);
  const [top3, setTop3] = useState<any[]>([]);
  const [published, setPublished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/results')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.round1) {
          setPublished(data.round1.published);
          setResults(data.round1.results || []);
          setTop3(data.round1.top3 || []);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = results.filter((r) =>
    r.team_name.toLowerCase().includes(search.toLowerCase()) ||
    r.team_id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#020914]/25 text-[#D9E8F5] relative selection:bg-cyan-400 selection:text-slate-950 flex flex-col justify-between font-sans">
      <DnaCanvas className="opacity-40" speed={0.01} particlesCount={40} />

      <header className="sticky top-0 z-40 border-b border-cyan-500/15 bg-slate-950/70 backdrop-blur-xl px-6 lg:px-12 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-3">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xl font-bold font-mono tracking-widest text-cyan-300">
            BIONODE ’26
          </span>
        </Link>
        <Link href="/results" className="text-xs font-mono text-slate-400 hover:text-cyan-300 flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> RESULTS OVERVIEW
        </Link>
      </header>

      <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-6 lg:px-12 py-12 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono tracking-widest uppercase">
            STAGE 01 EVALUATION // MAXIMUM 20 MARKS
          </div>
          <h1 className="text-4xl lg:text-5xl font-black font-mono text-white tracking-tight">
            ROUND 1 RESULTS
          </h1>
          <p className="text-sm text-slate-400 font-mono">
            Pitch deck evaluation scores across 6 criteria.
          </p>
        </div>

        {!published && results.length === 0 ? (
          <div className="p-12 rounded-3xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-xl text-center space-y-4 font-mono">
            <h2 className="text-2xl font-bold text-white">ROUND 1 RESULTS WILL BE ANNOUNCED SOON</h2>
            <p className="text-xs text-slate-400">Scores are currently being verified by the jury panel.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Top 3 */}
            <div className="p-8 rounded-3xl bg-slate-900/80 border border-cyan-500/30 backdrop-blur-2xl space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-black font-mono text-white tracking-wide">
                  TOP 3 — ROUND 1
                </h2>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  * Cumulative Round 2 evaluation determines overall champions.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {top3.map((t, idx) => (
                  <div
                    key={t.team_id}
                    className="p-6 rounded-2xl bg-slate-950 border border-cyan-500/30 flex flex-col justify-between h-[200px] text-center"
                  >
                    <span className="text-4xl">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                    </span>
                    <div>
                      <h4 className="font-bold text-white font-mono text-lg truncate">
                        {t.team_name}
                      </h4>
                      <p className="text-xs text-cyan-400 font-mono truncate">{t.problem_title}</p>
                    </div>
                    <div className="text-2xl font-black font-mono text-cyan-300">
                      {t.total_score} <span className="text-xs text-slate-500">/ 20</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter by team name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-cyan-500/20 rounded-xl text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-950/70 backdrop-blur-xl">
              <div className="grid grid-cols-12 gap-3 px-6 py-3.5 bg-slate-900/80 border-b border-cyan-500/20 text-[11px] font-mono font-bold text-cyan-300 uppercase">
                <span className="col-span-1">RANK</span>
                <span className="col-span-2">TEAM ID</span>
                <span className="col-span-5">TEAM NAME</span>
                <span className="col-span-3">PROBLEM STATEMENT</span>
                <span className="col-span-1 text-right">SCORE /20</span>
              </div>

              <div className="divide-y divide-slate-800/60 text-xs font-mono">
                {filtered.map((team, idx) => (
                  <Link
                    key={team.team_id}
                    href={`/team/${team.team_id}`}
                    className="grid grid-cols-12 gap-3 px-6 py-3.5 items-center hover:bg-cyan-500/5 transition-colors"
                  >
                    <span className="col-span-1 font-bold text-cyan-400">#{idx + 1}</span>
                    <span className="col-span-2 text-slate-400 font-bold">{team.team_id}</span>
                    <span className="col-span-5 font-bold text-white truncate">{team.team_name}</span>
                    <span className="col-span-3 text-slate-300 text-xs truncate">{team.problem_title}</span>
                    <span className="col-span-1 text-right font-black text-cyan-300 text-sm">
                      {team.total_score}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-cyan-500/15 bg-slate-950/70 backdrop-blur-md py-6 text-center text-xs font-mono text-slate-500">
        BIONODE ’26 // BIT SATHY BIOTECHNOLOGY
      </footer>
    </div>
  );
}
