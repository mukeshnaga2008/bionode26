'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Trophy,
  Dna,
  Search,
  ArrowRight,
  Shield,
  Activity,
  Cpu,
  Microscope,
  FileQuestion,
  Users,
  Award,
  ChevronRight,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import DnaCanvas from '@/components/DnaCanvas';
import GrandCinematicReveal, { RevealTeam } from '@/components/GrandCinematicReveal';
import { OFFICIAL_TRACKS, OFFICIAL_PROBLEMS } from '@/lib/types';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedTeam, setSearchedTeam] = useState<any>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [eventState, setEventState] = useState<any>(null);
  const [showReveal, setShowReveal] = useState(false);
  const [teams, setTeams] = useState<any[]>([]);
  const [finalResults, setFinalResults] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/realtime/state')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setEventState(data.state);
      })
      .catch(() => {});

    fetch('/api/teams')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.teams) setTeams(data.teams);
      })
      .catch(() => {});

    fetch('/api/results')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.final?.results) setFinalResults(data.final.results);
      })
      .catch(() => {});
  }, []);

  const revealTeams: RevealTeam[] = React.useMemo(() => {
    if (finalResults && finalResults.length > 0) {
      return finalResults.map((r, idx) => ({
        rank: r.rank || idx + 1,
        team_id: r.team_id,
        team_name: r.team_name,
        problem_id: r.problem_id || 'PS01',
        problem_title: r.problem_title || 'Assigned Problem',
        track: r.track,
        department: r.department,
        round1_score: r.round1_score || 0,
        round2_score: r.round2_score || 0,
        final_score: r.final_score || 0,
      }));
    }
    return teams.map((t, idx) => ({
      rank: idx + 1,
      team_id: t.team_id,
      team_name: t.team_name,
      problem_id: t.problem_id || 'PS01',
      problem_title: t.problem_title || 'Biotechnology & Digital Innovation',
      track: t.track,
      department: t.department,
      leader_name: t.leader_name,
      round1_score: 0,
      round2_score: 0,
      final_score: 0,
    }));
  }, [finalResults, teams]);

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
        setSearchError(`No team found matching "${searchQuery}". Enter Team ID (e.g. BN-01) or Team Name.`);
      } else {
        setSearchedTeam(data);
      }
    } catch (err: any) {
      setSearchError(err.message);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#020914]/30 text-[#D9E8F5] selection:bg-cyan-400 selection:text-slate-950 font-sans overflow-x-hidden">
      {/* 3D Animated DNA Double-Helix Canvas */}
      <DnaCanvas className="opacity-60" speed={0.015} particlesCount={55} />

      {/* Top Navbar */}
      <Navbar />

      <main className="relative z-10">
        {/* ==================================================== */}
        {/* HERO SECTION */}
        {/* ==================================================== */}
        <section className="relative min-h-[92vh] flex flex-col items-center justify-center px-6 lg:px-12 text-center pt-24 pb-16">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Status Pill */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-cyan-950/70 border border-cyan-400/40 text-cyan-300 font-mono text-xs tracking-widest uppercase shadow-[0_0_20px_rgba(0,240,255,0.2)]">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>DEPARTMENT OF BIOTECHNOLOGY // BIT SATHY</span>
            </div>

            {/* Official Grand Hackathon Cinematic Visual Banner */}
            <div className="relative mx-auto w-full max-w-4xl my-2 rounded-3xl overflow-hidden border border-cyan-400/40 shadow-[0_0_50px_rgba(0,168,255,0.35)] backdrop-blur-md group">
              <img
                src="/bionode26-hero-banner.png"
                alt="BIONODE ’26 — Biohealth & Digital Innovation"
                className="w-full h-auto object-cover transform transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020914]/80 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[10px] sm:text-xs font-mono tracking-widest text-cyan-200/90 uppercase">
                <span>BIT SATHY // BIOTECHNOLOGY</span>
                <span>OFFICIAL EVALUATION & RESULTS PLATFORM</span>
              </div>
            </div>

            {/* Tagline */}
            <div className="h-px w-48 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mx-auto my-3" />

            <p className="text-2xl sm:text-3xl font-serif italic text-amber-200/90 font-light tracking-wide">
              “DECODE LIFE. BUILD THE FUTURE.”
            </p>

            <p className="text-base sm:text-lg font-mono text-slate-400 tracking-widest uppercase max-w-2xl mx-auto">
              WHERE BIOLOGY MEETS DATA. WHERE IDEAS BECOME IMPACT.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2 font-mono">
              <button
                onClick={() => setShowReveal(true)}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200 hover:from-amber-300 hover:to-white text-slate-950 font-black text-sm tracking-wider uppercase transition-all shadow-[0_0_30px_rgba(245,158,11,0.6)] hover:scale-105 flex items-center gap-2 cursor-pointer font-cyber"
              >
                <Trophy className="w-4 h-4 text-slate-950" />
                <span>RESULT ANNOUNCEMENT</span>
              </button>
              <Link
                href="/results"
                className="px-8 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm tracking-wider uppercase transition-all shadow-[0_0_30px_rgba(0,240,255,0.5)] hover:scale-105 font-cyber"
              >
                LIVE RESULTS PORTAL
              </Link>
              <Link
                href="/teams"
                className="px-8 py-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 font-bold text-sm tracking-wider uppercase transition-all hover:scale-105 font-cyber"
              >
                VIEW 45 TEAMS
              </Link>
              <Link
                href="/display"
                className="px-8 py-3.5 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 font-bold text-sm tracking-wider uppercase transition-all hover:scale-105 font-cyber"
              >
                STAGE LED DISPLAY
              </Link>
            </div>

            {/* 4 Core Facts Metrics Banner */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-6 text-center">
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-cyan-500/20 backdrop-blur-xl">
                <div className="text-4xl lg:text-5xl font-black font-numbers score-stat-cyan">45</div>
                <div className="text-xs text-cyan-400 font-cyber tracking-wider mt-1 uppercase font-bold">TEAMS</div>
              </div>
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-cyan-500/20 backdrop-blur-xl">
                <div className="text-4xl lg:text-5xl font-black font-numbers score-stat-cyan">10</div>
                <div className="text-xs text-teal-400 font-cyber tracking-wider mt-1 uppercase font-bold">PROBLEM STATEMENTS</div>
              </div>
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-cyan-500/20 backdrop-blur-xl">
                <div className="text-4xl lg:text-5xl font-black font-numbers score-stat-cyan">2</div>
                <div className="text-xs text-cyan-400 font-cyber tracking-wider mt-1 uppercase font-bold">EVALUATION ROUNDS</div>
              </div>
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-cyan-500/20 backdrop-blur-xl">
                <div className="text-4xl lg:text-5xl font-black font-numbers score-stat-gold">100</div>
                <div className="text-xs text-amber-400 font-cyber tracking-wider mt-1 uppercase font-bold">TOTAL MARKS</div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================== */}
        {/* PROMINENT SEARCH YOUR TEAM WIDGET */}
        {/* ==================================================== */}
        <section id="search-team" className="max-w-4xl mx-auto px-6 py-12">
          <div className="p-8 rounded-3xl bg-slate-900/80 border-2 border-cyan-500/40 backdrop-blur-2xl shadow-2xl space-y-4 font-mono">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-cyan-300 uppercase tracking-widest flex items-center gap-2">
                <Search className="w-5 h-5 text-cyan-400" />
                SEARCH YOUR TEAM
              </h2>
              <span className="text-xs text-slate-400">e.g. BN-01 or Novacore</span>
            </div>

            <form onSubmit={handleSearch} className="flex gap-3">
              <input
                type="text"
                placeholder="Enter Team ID (e.g. BN-01) or Team Name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-3.5 bg-slate-950 border border-cyan-500/30 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={searching}
                className="px-6 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs tracking-wider transition-all disabled:opacity-50"
              >
                {searching ? 'SEARCHING...' : 'SEARCH'}
              </button>
            </form>

            {searchError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs">
                {searchError}
              </div>
            )}

            {searchedTeam && (
              <div className="p-6 rounded-2xl bg-slate-950 border border-cyan-400/40 space-y-4 mt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-xs text-cyan-400 font-bold">{searchedTeam.team.team_id}</span>
                    <h3 className="text-2xl font-black text-white">{searchedTeam.team.team_name}</h3>
                    <p className="text-xs text-slate-400">{searchedTeam.team.department}</p>
                  </div>
                  {searchedTeam.finalResult && (
                    <div className="text-right">
                      <div className="text-[10px] text-slate-500 uppercase">OFFICIAL RANK</div>
                      <div className="text-3xl font-black text-amber-400">
                        #{searchedTeam.finalResult.rank}
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3 text-center text-xs">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-slate-500 text-[10px] uppercase">ROUND 1</div>
                    <div className="text-xl font-black text-cyan-300 mt-1">
                      {searchedTeam.round1 ? `${searchedTeam.round1.total_score} / 20` : 'Pending'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-slate-500 text-[10px] uppercase">ROUND 2</div>
                    <div className="text-xl font-black text-teal-300 mt-1">
                      {searchedTeam.round2 ? `${searchedTeam.round2.total_score} / 80` : 'Pending'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-amber-500/30">
                    <div className="text-amber-400 text-[10px] uppercase font-bold">FINAL SCORE</div>
                    <div className="text-xl font-black text-amber-300 mt-1">
                      {searchedTeam.finalResult ? `${searchedTeam.finalResult.final_score} / 100` : 'Pending'}
                    </div>
                  </div>
                </div>

                <div className="text-right pt-1">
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
        </section>

        {/* ==================================================== */}
        {/* IMPORTANT JUDGING PHILOSOPHY (Section 31) */}
        {/* ==================================================== */}
        <section className="max-w-5xl mx-auto px-6 py-12">
          <div className="p-8 lg:p-12 rounded-3xl bg-slate-950/80 border-2 border-teal-500/30 backdrop-blur-2xl shadow-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/10 text-teal-300 font-mono text-xs border border-teal-500/30">
              <Shield className="w-4 h-4" />
              OFFICIAL EVALUATION MANDATE
            </div>

            <h2 className="text-3xl lg:text-4xl font-black font-mono text-white tracking-tight">
              BIONODE ’26 IS NOT A CODING COMPETITION
            </h2>

            <p className="text-base text-slate-300 font-sans leading-relaxed">
              Software engineering, machine learning architectures, and artificial intelligence frameworks are{' '}
              <strong className="text-white">enabling tools</strong>. The core evaluation strictly focuses on:
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-cyan-400 font-bold block mb-1">01. BIOLOGICAL</span>
                Problem Understanding & Relevance
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-cyan-400 font-bold block mb-1">02. EVIDENCE</span>
                Biological Data & Dataset Rigor
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-teal-400 font-bold block mb-1">03. INSIGHT</span>
                Scientific Deductions & Validity
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-amber-400 font-bold block mb-1">04. IMPACT</span>
                Clinical Translation & Feasibility
              </div>
            </div>

            <p className="text-xs font-mono text-slate-400 border-t border-slate-800/80 pt-4">
              * The platform maintains complete department neutrality and will never automatically favor solutions purely due to software or neural complexity.
            </p>
          </div>
        </section>

        {/* ==================================================== */}
        {/* 5 HACKATHON TRACKS */}
        {/* ==================================================== */}
        <section className="max-w-6xl mx-auto px-6 py-12 space-y-8 font-mono">
          <div className="text-center space-y-2">
            <span className="text-xs text-cyan-400 tracking-widest uppercase">TECHNICAL FOCUS</span>
            <h2 className="text-3xl lg:text-4xl font-black text-white">
              5 INTERDISCIPLINARY TRACKS
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {OFFICIAL_TRACKS.map((track, idx) => (
              <div
                key={track}
                className="p-6 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md flex flex-col justify-between h-[180px]"
              >
                <div>
                  <span className="text-cyan-400 text-xs font-bold">TRACK 0{idx + 1}</span>
                  <h3 className="text-base font-bold text-white mt-1">{track}</h3>
                </div>
                <Link
                  href={`/teams?track=${encodeURIComponent(track)}`}
                  className="text-xs text-teal-400 hover:underline flex items-center gap-1 font-bold"
                >
                  <span>VIEW TRACK TEAMS</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ==================================================== */}
        {/* 10 OFFICIAL PROBLEMS PREVIEW */}
        {/* ==================================================== */}
        <section className="max-w-6xl mx-auto px-6 py-12 space-y-8 font-mono">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs text-cyan-400 tracking-widest uppercase">RESEARCH CHALLENGES</span>
              <h2 className="text-3xl font-black text-white mt-1">10 PROBLEM STATEMENTS</h2>
            </div>
            <Link
              href="/problems"
              className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-bold"
            >
              <span>EXPLORE ALL 10 PROBLEMS</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {OFFICIAL_PROBLEMS.slice(0, 6).map((prob) => (
              <div
                key={prob.problem_id}
                className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded bg-cyan-950 border border-cyan-400/40 text-cyan-300 text-xs font-bold">
                    {prob.problem_id}
                  </span>
                  <span className="text-[10px] text-teal-400">{prob.track}</span>
                </div>
                <h3 className="text-base font-bold text-white">{prob.problem_title}</h3>
                <p className="text-xs text-slate-400 font-sans mt-2 line-clamp-2">
                  {prob.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-cyan-500/15 bg-slate-950/70 backdrop-blur-md py-8 text-center text-xs font-mono text-slate-500 space-y-2">
        <div>
          BIONODE ’26 // BIOHEALTH & DIGITAL INNOVATION // 22 SEPTEMBER 2026
        </div>
        <div>
          BIOINFORMATICS & DATA ANALYTICS COMMUNITY // DEPARTMENT OF BIOTECHNOLOGY // BIT SATHY
        </div>
      </footer>

      {/* Grand Cinematic Reveal Modal (One by One & All 45 Results) */}
      <GrandCinematicReveal
        teams={revealTeams}
        isOpen={showReveal}
        onClose={() => setShowReveal(false)}
      />
    </div>
  );
}
