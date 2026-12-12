'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Trophy, Award, ArrowLeft, Search, Sparkles } from 'lucide-react';
import DnaCanvas from '@/components/DnaCanvas';
import GrandCinematicReveal, { RevealTeam } from '@/components/GrandCinematicReveal';

export default function FinalPublicResultsPage() {
  const [results, setResults] = useState<any[]>([]);
  const [top3, setTop3] = useState<any[]>([]);
  const [allTeams, setAllTeams] = useState<any[]>([]);
  const [published, setPublished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showReveal, setShowReveal] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/results').then((res) => res.json()),
      fetch('/api/teams').then((res) => res.json()),
    ])
      .then(([data, teamsData]) => {
        if (data.success && data.final) {
          setPublished(data.final.published);
          setResults(data.final.results || []);
          setTop3(data.final.top3 || []);
        }
        if (teamsData.success && teamsData.teams) {
          setAllTeams(teamsData.teams);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const revealTeams: RevealTeam[] = useMemo(() => {
    const list = (results && results.length > 0) ? results : allTeams;
    if (list && list.length > 0) {
      const mapped = list.map((t: any) => {
        const r1 = t.round1_score || 0;
        const r2 = t.round2_score || 0;
        const final = t.final_score > 0 ? t.final_score : Number((r1 + r2).toFixed(2));
        return {
          rank: t.rank || 1,
          team_id: t.team_id,
          team_name: t.team_name,
          problem_id: t.problem_id || 'PS01',
          problem_title: t.problem_title || 'Assigned Problem',
          track: t.track,
          department: t.department,
          round1_score: r1,
          round2_score: r2,
          final_score: final,
        };
      });

      mapped.sort((a: any, b: any) => b.final_score - a.final_score || b.round1_score - a.round1_score);
      return mapped.map((m: any, idx: number) => ({ ...m, rank: idx + 1 }));
    }
    return [];
  }, [results, allTeams]);

  const filtered = results.filter((r) =>
    r.team_name.toLowerCase().includes(search.toLowerCase()) ||
    r.team_id.toLowerCase().includes(search.toLowerCase()) ||
    r.problem_title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#020914]/30 text-[#D9E8F5] relative selection:bg-cyan-400 selection:text-slate-950 flex flex-col justify-between font-sans">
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
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-mono tracking-widest uppercase">
            CUMULATIVE EVALUATION // MAXIMUM 100 MARKS
          </div>
          <h1 className="text-4xl lg:text-5xl font-black font-mono text-white tracking-tight">
            FINAL RESULTS & CHAMPIONS
          </h1>
          <p className="text-sm text-slate-400 font-mono">
            Round 1 (/20) + Round 2 (/80) = Total Score (/100)
          </p>
        </div>

        {/* GRAND CINEMATIC RESULT ANNOUNCEMENT HERO TRIGGER BANNER */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-amber-400/50 bg-gradient-to-r from-slate-950 via-[#0a1128] to-amber-950/60 p-8 shadow-[0_0_50px_rgba(245,158,11,0.25)] flex flex-col md:flex-row items-center justify-between gap-6 group">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-cyber text-xs font-bold tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              <span>GRAND CINEMATIC CEREMONY</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-black text-white">
              WATCH WINNER ANNOUNCEMENT
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl font-sans">
              Experience results revealed <strong className="text-amber-300">one by one with grand cinematic audio-visual entry</strong>, concluding with the release of <strong className="text-cyan-300">all 45 tournament results</strong>!
            </p>
          </div>

          <button
            onClick={() => setShowReveal(true)}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200 hover:from-amber-300 hover:to-white text-slate-950 font-cyber font-black text-sm tracking-widest uppercase transition-all shadow-[0_0_35px_rgba(245,158,11,0.6)] hover:scale-105 shrink-0 flex items-center gap-3"
          >
            <Trophy className="w-5 h-5 text-slate-950" />
            <span>START ANNOUNCEMENT REVEAL</span>
          </button>
        </div>

        {!published && results.length === 0 ? (
          <div className="p-12 rounded-3xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-xl text-center space-y-4 font-mono">
            <h2 className="text-2xl font-bold text-white">FINAL RESULTS WILL BE ANNOUNCED SOON</h2>
            <p className="text-xs text-slate-400">Round 2 defence scores are currently being verified by the jury panel. You can preview the announcement ceremony above.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Grand Podium */}
            <div className="p-8 rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40 border-2 border-amber-400/40 backdrop-blur-2xl shadow-2xl space-y-6">
              <div className="text-center space-y-1">
                <span className="text-xs font-mono text-amber-300 uppercase tracking-widest font-bold">
                  OFFICIAL HACKATHON WINNERS
                </span>
                <h2 className="text-3xl font-black font-mono text-white">
                  GRAND PODIUM
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                {/* Runner Up 2nd */}
                {top3[1] && (
                  <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-300/40 flex flex-col items-center text-center shadow-lg h-[280px] justify-between">
                    <span className="text-5xl">🥈</span>
                    <div>
                      <span className="text-[10px] font-mono text-slate-300 uppercase font-bold">2ND PLACE</span>
                      <h4 className="text-xl font-bold font-mono text-white mt-1 line-clamp-2">
                        {top3[1].team_name}
                      </h4>
                      <p className="text-xs text-cyan-300 font-mono mt-1">
                        {top3[1].problem_title}
                      </p>
                    </div>
                    <div className="text-3xl font-black font-mono text-slate-100">
                      {top3[1].final_score} <span className="text-sm text-slate-500">/ 100</span>
                    </div>
                  </div>
                )}

                {/* Champion 1st */}
                {top3[0] && (
                  <div className="p-8 rounded-3xl bg-slate-900/95 border-2 border-amber-400 flex flex-col items-center text-center shadow-[0_0_60px_rgba(245,158,11,0.35)] h-[340px] justify-between relative overflow-hidden">
                    <span className="text-7xl animate-bounce">🥇</span>
                    <div>
                      <span className="text-xs font-mono text-amber-400 uppercase font-black tracking-widest">
                        CHAMPION
                      </span>
                      <h4 className="text-2xl font-black font-mono text-white mt-1 line-clamp-2">
                        {top3[0].team_name}
                      </h4>
                      <p className="text-xs text-cyan-300 font-mono mt-1">
                        {top3[0].problem_title}
                      </p>
                    </div>
                    <div className="text-4xl font-black font-mono text-amber-300">
                      {top3[0].final_score} <span className="text-base text-slate-500">/ 100</span>
                    </div>
                  </div>
                )}

                {/* 3rd Place */}
                {top3[2] && (
                  <div className="p-6 rounded-2xl bg-slate-900/80 border border-amber-600/40 flex flex-col items-center text-center shadow-lg h-[260px] justify-between">
                    <span className="text-4xl">🥉</span>
                    <div>
                      <span className="text-[10px] font-mono text-amber-500 uppercase font-bold">3RD PLACE</span>
                      <h4 className="text-xl font-bold font-mono text-white mt-1 line-clamp-2">
                        {top3[2].team_name}
                      </h4>
                      <p className="text-xs text-cyan-300 font-mono mt-1">
                        {top3[2].problem_title}
                      </p>
                    </div>
                    <div className="text-3xl font-black font-mono text-amber-400">
                      {top3[2].final_score} <span className="text-sm text-slate-500">/ 100</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Search Filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter by team name, ID, or problem..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-cyan-500/20 rounded-xl text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Complete Leaderboard */}
            <div className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-950/70 backdrop-blur-xl">
              <div className="grid grid-cols-12 gap-3 px-6 py-3.5 bg-slate-900/80 border-b border-cyan-500/20 text-[11px] font-mono font-bold text-cyan-300 uppercase">
                <span className="col-span-1">RANK</span>
                <span className="col-span-2">TEAM ID</span>
                <span className="col-span-4">TEAM NAME</span>
                <span className="col-span-2">PROBLEM</span>
                <span className="col-span-1 text-center">R1 /20</span>
                <span className="col-span-1 text-center">R2 /80</span>
                <span className="col-span-1 text-right">TOTAL</span>
              </div>

              <div className="divide-y divide-slate-800/60 text-xs font-mono">
                {filtered.map((team) => (
                  <Link
                    key={team.team_id}
                    href={`/team/${team.team_id}`}
                    className="grid grid-cols-12 gap-3 px-6 py-3.5 items-center hover:bg-cyan-500/5 transition-colors"
                  >
                    <span className={`col-span-1 font-black ${
                      team.rank === 1 ? 'text-amber-400' : team.rank === 2 ? 'text-slate-300' : team.rank === 3 ? 'text-amber-500' : 'text-cyan-400'
                    }`}>
                      {team.rank === 1 ? '🥇 1' : team.rank === 2 ? '🥈 2' : team.rank === 3 ? '🥉 3' : `#${team.rank}`}
                    </span>
                    <span className="col-span-2 text-slate-400 font-bold">{team.team_id}</span>
                    <span className="col-span-4 font-bold text-white truncate">{team.team_name}</span>
                    <span className="col-span-2 text-slate-300 text-xs truncate">{team.problem_title}</span>
                    <span className="col-span-1 text-center text-slate-400">{team.round1_score}</span>
                    <span className="col-span-1 text-center text-slate-400">{team.round2_score}</span>
                    <span className="col-span-1 text-right font-black text-amber-300 text-sm">{team.final_score}</span>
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

      {/* Grand Cinematic Reveal Modal */}
      <GrandCinematicReveal
        teams={revealTeams}
        isOpen={showReveal}
        onClose={() => setShowReveal(false)}
      />
    </div>
  );
}
