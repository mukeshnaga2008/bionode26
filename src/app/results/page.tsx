'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Trophy,
  Award,
  Sparkles,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  Play,
} from 'lucide-react';
import DnaCanvas from '@/components/DnaCanvas';
import GrandCinematicReveal, { RevealTeam } from '@/components/GrandCinematicReveal';
import { PublicationState } from '@/lib/types';

export default function PublicResultsPage() {
  const [loading, setLoading] = useState(true);
  const [eventState, setEventState] = useState<any>(null);
  const [showCinematicReveal, setShowCinematicReveal] = useState(false);
  const [allTeams, setAllTeams] = useState<any[]>([]);
  const [round1Data, setRound1Data] = useState<{ published: boolean; results: any[]; top3: any[] }>({
    published: false,
    results: [],
    top3: [],
  });
  const [finalData, setFinalData] = useState<{ published: boolean; results: any[]; top3: any[] }>({
    published: false,
    results: [],
    top3: [],
  });

  // Team search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedTeam, setSearchedTeam] = useState<any>(null);
  const [searchError, setSearchError] = useState('');
  const [searching, setSearching] = useState(false);

  const fetchResults = async () => {
    try {
      const [res, teamsRes] = await Promise.all([
        fetch('/api/results'),
        fetch('/api/teams'),
      ]);
      const data = await res.json();
      const teamsData = await teamsRes.json();

      if (data.success) {
        setEventState(data.eventState);
        if (data.round1) setRound1Data(data.round1);
        if (data.final) setFinalData(data.final);
      }
      if (teamsData.success && teamsData.teams) {
        setAllTeams(teamsData.teams);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      setSearching(true);
      setSearchError('');
      setSearchedTeam(null);

      const res = await fetch(`/api/teams/${encodeURIComponent(searchQuery.trim())}`);
      const data = await res.json();

      if (!data.success || !data.team) {
        setSearchError(`No team found matching "${searchQuery}". Please check your Team ID or Registration ID.`);
      } else {
        setSearchedTeam(data);
      }
    } catch (err: any) {
      setSearchError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const hasAnyEvaluated = Boolean(
    round1Data.results.length > 0 ||
    finalData.results.some((f) => f.final_score > 0) ||
    allTeams.some((t) => (t.round1_score || 0) > 0)
  );

  const isR1Published = Boolean(round1Data.published || hasAnyEvaluated);
  const isFinalPublished = Boolean(finalData.published || finalData.results.some((f) => f.final_score > 0));

  const revealTeams: RevealTeam[] = useMemo(() => {
    if (allTeams && allTeams.length > 0) {
      const mapped = allTeams.map((t) => {
        const r1 = t.round1_score || 0;
        const r2 = t.round2_score || 0;
        const final = t.final_score > 0 ? t.final_score : Number((r1 + r2).toFixed(2));
        return {
          rank: 1,
          team_id: t.team_id,
          team_name: t.team_name,
          problem_id: t.problem_id || 'PS01',
          problem_title: t.problem_title || 'Biotechnology & Digital Innovation',
          track: t.track,
          department: t.department,
          leader_name: t.leader_name,
          round1_score: r1,
          round2_score: r2,
          final_score: final,
        };
      });

      mapped.sort((a, b) => b.final_score - a.final_score || b.round1_score - a.round1_score);
      return mapped.map((m, idx) => ({ ...m, rank: idx + 1 }));
    }
    return [];
  }, [allTeams]);

  return (
    <div className="min-h-screen bg-[#020914]/30 text-[#D9E8F5] relative selection:bg-cyan-400 selection:text-slate-950 flex flex-col justify-between font-sans">
      <DnaCanvas className="opacity-40" speed={0.01} particlesCount={40} />

      {/* Grand Cinematic Reveal Modal */}
      <GrandCinematicReveal
        teams={revealTeams}
        isOpen={showCinematicReveal}
        onClose={() => setShowCinematicReveal(false)}
      />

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
          <Link href="/problems" className="text-slate-300 hover:text-cyan-300 transition-colors">
            PROBLEMS
          </Link>
          <Link href="/results" className="text-cyan-300 font-bold">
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
      <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-6 lg:px-12 py-12 space-y-10">
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono tracking-widest uppercase">
            <Trophy className="w-3.5 h-3.5" />
            RESULTS PUBLICATION CENTER
          </div>
          <h1 className="text-4xl lg:text-5xl font-black font-display text-white tracking-tight">
            OFFICIAL EVALUATION RESULTS
          </h1>
          <p className="text-sm text-slate-400 font-mono">
            Verified scores and rankings for BIONODE ’26: Biohealth & Digital Innovation hackathon.
          </p>
        </div>

        {/* GRAND CINEMATIC RESULT ANNOUNCEMENT HERO TRIGGER BANNER */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-cyan-400/50 bg-gradient-to-r from-slate-950 via-[#0a1128] to-cyan-950/60 p-8 shadow-[0_0_50px_rgba(0,240,255,0.25)] flex flex-col md:flex-row items-center justify-between gap-6 group">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-cyber text-xs font-bold tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
              <span>GRAND CINEMATIC CEREMONY</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-black text-white">
              RESULT ANNOUNCEMENT PROTOCOL
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl font-sans">
              Watch results released <strong className="text-cyan-300">one by one with grand cinematic audio-visual entry</strong> (Bronze 3rd Place, Silver 2nd Place, Gold Overall Champion) followed by the release of <strong className="text-amber-300">all 45 tournament results</strong>!
            </p>
          </div>

          <button
            onClick={() => setShowCinematicReveal(true)}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-amber-300 hover:from-cyan-400 hover:to-amber-200 text-slate-950 font-cyber font-black text-sm tracking-widest uppercase transition-all shadow-[0_0_35px_rgba(0,240,255,0.6)] hover:scale-105 shrink-0 flex items-center gap-3"
          >
            <Trophy className="w-5 h-5 text-slate-950" />
            <span>START RESULT ANNOUNCEMENT</span>
          </button>
        </div>

        {/* SEARCH YOUR TEAM PROMINENT WIDGET */}
        <div className="p-8 rounded-3xl bg-slate-900/80 border border-cyan-500/30 backdrop-blur-2xl shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-mono uppercase tracking-widest text-cyan-300 font-bold flex items-center gap-2">
              <Search className="w-4 h-4" />
              SEARCH YOUR TEAM SCORE
            </h2>
            <span className="text-[11px] font-mono text-slate-400">
              Instant participant result lookup
            </span>
          </div>

          <form onSubmit={handleSearch} className="flex gap-3">
            <input
              type="text"
              placeholder="Enter your Team ID (e.g. BN-01) or Registration ID (e.g. BN26-0001)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-3 bg-slate-950 border border-cyan-500/30 rounded-xl text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={searching}
              className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-bold text-xs tracking-wider transition-all disabled:opacity-50"
            >
              {searching ? 'SEARCHING...' : 'SEARCH'}
            </button>
          </form>

          {searchError && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-mono">
              {searchError}
            </div>
          )}

          {/* Searched Team Result Card */}
          {searchedTeam && (
            <div className="mt-4 p-6 rounded-2xl bg-slate-950 border-2 border-cyan-400/50 shadow-[0_0_30px_rgba(0,240,255,0.15)] font-mono space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300 text-xs font-bold">
                      {searchedTeam.team.team_id}
                    </span>
                    <span className="text-xs text-slate-400">
                      {searchedTeam.team.department}
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-white mt-1">
                    {searchedTeam.team.team_name}
                  </h3>
                  <p className="text-xs text-cyan-400 mt-0.5">
                    Problem Statement: {searchedTeam.team.problem_id}: {searchedTeam.team.problem_title}
                  </p>
                </div>

                {searchedTeam.finalResult && isFinalPublished ? (
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 uppercase">OFFICIAL RANK</div>
                    <div className="text-3xl font-black text-amber-400">
                      #{searchedTeam.finalResult.rank}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                {/* Round 1 Score */}
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">ROUND 1 (PITCH DECK)</div>
                  {searchedTeam.round1 && searchedTeam.round1.total_score !== undefined ? (
                    <div className="text-2xl font-black text-cyan-300 mt-1">
                      {searchedTeam.round1.total_score} <span className="text-xs text-slate-500">/ 20</span>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 mt-2 italic">Not Yet Evaluated</div>
                  )}
                </div>

                {/* Round 2 Score */}
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">ROUND 2 (PROTOTYPE)</div>
                  {searchedTeam.round2 && searchedTeam.round2.total_score !== undefined ? (
                    <div className="text-2xl font-black text-teal-300 mt-1">
                      {searchedTeam.round2.total_score} <span className="text-xs text-slate-500">/ 80</span>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 mt-2 italic">Awaiting Round 2</div>
                  )}
                </div>

                {/* Final Score */}
                <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/30">
                  <div className="text-[10px] text-amber-400 uppercase font-bold">CUMULATIVE SCORE</div>
                  {searchedTeam.finalResult && searchedTeam.finalResult.final_score > 0 ? (
                    <div className="text-2xl font-black text-amber-300 mt-1">
                      {searchedTeam.finalResult.final_score} <span className="text-xs text-slate-500">/ 100</span>
                    </div>
                  ) : searchedTeam.round1?.total_score > 0 ? (
                    <div className="text-2xl font-black text-amber-300/80 mt-1">
                      {searchedTeam.round1.total_score} <span className="text-xs text-slate-500">/ 100</span>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 mt-2 italic">0.00 / 100</div>
                  )}
                </div>
              </div>

              <div className="text-right pt-2">
                <Link
                  href={`/team/${searchedTeam.team.team_id}`}
                  className="text-xs text-cyan-400 hover:underline inline-flex items-center gap-1 font-bold"
                >
                  <span>VIEW FULL CRITERIA BREAKDOWN</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* STATE MACHINE DISPLAY */}

        {/* Case 1: Pre-Event or Before Round 1 Publish */}
        {!isR1Published && !isFinalPublished && (
          <div className="p-12 rounded-3xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-xl text-center space-y-6">
            <Clock className="w-16 h-16 text-cyan-400 animate-spin mx-auto" />
            <h2 className="text-3xl font-black font-mono text-white">
              RESULTS WILL BE ANNOUNCED SOON
            </h2>
            <p className="text-sm text-slate-400 font-mono max-w-lg mx-auto">
              Evaluation sessions are actively underway in the Biotechnology Seminar Hall. Results will unlock live once finalized by the Jury Committee.
            </p>
          </div>
        )}

        {/* Case 2: Final Results Published */}
        {isFinalPublished && (
          <div className="space-y-8">
            {/* Grand Top 3 Showcase */}
            <div className="p-8 rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40 border-2 border-amber-400/40 backdrop-blur-2xl shadow-2xl space-y-6">
              <div className="text-center space-y-2">
                <span className="px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-mono tracking-widest uppercase">
                  OFFICIAL HACKATHON WINNERS // BIONODE ’26
                </span>
                <h2 className="text-3xl lg:text-4xl font-black font-mono text-white">
                  GRAND FINAL TOP 3
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                {/* Runner Up 2nd */}
                {finalData.top3[1] && (
                  <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-300/40 flex flex-col items-center text-center shadow-lg h-[280px] justify-between">
                    <span className="text-5xl">🥈</span>
                    <div>
                      <span className="text-[10px] font-mono text-slate-300 uppercase font-bold">2ND PLACE</span>
                      <h4 className="text-xl font-bold font-mono text-white mt-1 line-clamp-2">
                        {finalData.top3[1].team_name}
                      </h4>
                      <p className="text-xs text-cyan-300 font-mono mt-1">
                        {finalData.top3[1].problem_title}
                      </p>
                    </div>
                    <div className="text-3xl font-black font-mono text-slate-100">
                      {finalData.top3[1].final_score} <span className="text-sm text-slate-500">/ 100</span>
                    </div>
                  </div>
                )}

                {/* Champion 1st */}
                {finalData.top3[0] && (
                  <div className="p-8 rounded-3xl bg-slate-900/95 border-2 border-amber-400 flex flex-col items-center text-center shadow-[0_0_60px_rgba(245,158,11,0.35)] h-[340px] justify-between relative overflow-hidden">
                    <span className="text-7xl animate-bounce">🥇</span>
                    <div>
                      <span className="text-xs font-mono text-amber-400 uppercase font-black tracking-widest">
                        CHAMPION
                      </span>
                      <h4 className="text-2xl font-black font-mono text-white mt-1 line-clamp-2">
                        {finalData.top3[0].team_name}
                      </h4>
                      <p className="text-xs text-cyan-300 font-mono mt-1">
                        {finalData.top3[0].problem_title}
                      </p>
                    </div>
                    <div className="text-4xl font-black font-mono text-amber-300">
                      {finalData.top3[0].final_score} <span className="text-base text-slate-500">/ 100</span>
                    </div>
                  </div>
                )}

                {/* 3rd Place */}
                {finalData.top3[2] && (
                  <div className="p-6 rounded-2xl bg-slate-900/80 border border-amber-600/40 flex flex-col items-center text-center shadow-lg h-[260px] justify-between">
                    <span className="text-4xl">🥉</span>
                    <div>
                      <span className="text-[10px] font-mono text-amber-500 uppercase font-bold">3RD PLACE</span>
                      <h4 className="text-xl font-bold font-mono text-white mt-1 line-clamp-2">
                        {finalData.top3[2].team_name}
                      </h4>
                      <p className="text-xs text-cyan-300 font-mono mt-1">
                        {finalData.top3[2].problem_title}
                      </p>
                    </div>
                    <div className="text-3xl font-black font-mono text-amber-400">
                      {finalData.top3[2].final_score} <span className="text-sm text-slate-500">/ 100</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Complete Final Results Table */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold font-mono text-white">
                ALL FINAL RESULTS (/100)
              </h2>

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
                  {finalData.results.map((team) => (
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
          </div>
        )}

        {/* Case 3: Only Round 1 Published (Final not published yet) */}
        {isR1Published && !isFinalPublished && (
          <div className="space-y-8">
            <div className="p-8 rounded-3xl bg-slate-900/80 border border-cyan-500/30 backdrop-blur-2xl space-y-6">
              <div className="text-center space-y-2">
                <span className="px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono tracking-widest uppercase">
                  PITCH DECK EVALUATION // MAXIMUM 20 MARKS
                </span>
                <h2 className="text-3xl font-black font-mono text-white">
                  TOP 3 — ROUND 1
                </h2>
                <p className="text-xs text-slate-400 font-mono">
                  * Note: These are stage 1 scores. Round 2 prototype evaluation determines the overall championship.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {round1Data.top3.map((t, idx) => (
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

            {/* All Round 1 Table */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold font-mono text-white">
                ALL ROUND 1 SCORES (/20)
              </h2>

              <div className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-950/70 backdrop-blur-xl">
                <div className="grid grid-cols-12 gap-3 px-6 py-3.5 bg-slate-900/80 border-b border-cyan-500/20 text-[11px] font-mono font-bold text-cyan-300 uppercase">
                  <span className="col-span-1">RANK</span>
                  <span className="col-span-2">TEAM ID</span>
                  <span className="col-span-5">TEAM NAME</span>
                  <span className="col-span-3">PROBLEM STATEMENT</span>
                  <span className="col-span-1 text-right">SCORE /20</span>
                </div>

                <div className="divide-y divide-slate-800/60 text-xs font-mono">
                  {round1Data.results.map((team, idx) => (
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
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-cyan-500/15 bg-slate-950/70 backdrop-blur-md py-6 text-center text-xs font-mono text-slate-500">
        BIONODE ’26 // BIOHEALTH & DIGITAL INNOVATION // BIT SATHY
      </footer>
    </div>
  );
}
