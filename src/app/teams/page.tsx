'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Users, Sparkles, Filter, ExternalLink } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DnaCanvas from '@/components/DnaCanvas';
import { OFFICIAL_TRACKS } from '@/lib/types';

export default function PublicTeamsPage() {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('ALL');

  useEffect(() => {
    fetch('/api/teams')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setTeams(data.teams || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = teams.filter((t) => {
    const matchSearch =
      t.team_name.toLowerCase().includes(search.toLowerCase()) ||
      t.team_id.toLowerCase().includes(search.toLowerCase()) ||
      t.department.toLowerCase().includes(search.toLowerCase()) ||
      (t.problem_title && t.problem_title.toLowerCase().includes(search.toLowerCase()));
    const matchTrack = selectedTrack === 'ALL' || t.track === selectedTrack;
    return matchSearch && matchTrack;
  });

  return (
    <div className="min-h-screen bg-[#020914]/25 text-[#D9E8F5] relative selection:bg-cyan-400 selection:text-slate-950 flex flex-col justify-between">
      <DnaCanvas className="opacity-40" speed={0.01} particlesCount={40} />

      {/* Glass Navbar */}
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
          <Link href="/teams" className="text-cyan-300 font-bold">
            TEAMS
          </Link>
          <Link href="/problems" className="text-slate-300 hover:text-cyan-300 transition-colors">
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
      <main className="relative z-10 flex-1 max-w-7xl mx-auto w-full px-6 lg:px-12 py-12 space-y-8">
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono tracking-widest uppercase">
            <Users className="w-3.5 h-3.5" />
            PARTICIPANT ROSTER // BIONODE ’26
          </div>
          <h1 className="text-4xl lg:text-5xl font-black font-display text-white tracking-tight">
            COMPETITION TEAMS DIRECTORY
          </h1>
          <p className="text-sm text-slate-400 font-mono">
            Explore participating teams, assigned problem challenges, and biological research tracks at Bannari Amman Institute of Technology.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between bg-slate-900/60 p-4 rounded-2xl border border-cyan-500/20 backdrop-blur-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Team ID (e.g. BN-01), team name, or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-cyan-500/20 rounded-xl text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <select
            value={selectedTrack}
            onChange={(e) => setSelectedTrack(e.target.value)}
            className="bg-slate-950 border border-cyan-500/20 rounded-xl px-4 py-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400"
          >
            <option value="ALL">All Technical Tracks</option>
            {OFFICIAL_TRACKS.map((track) => (
              <option key={track} value={track}>
                {track}
              </option>
            ))}
          </select>
        </div>

        {/* Teams Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((team) => (
            <Link
              key={team.team_id}
              href={`/team/${team.team_id}`}
              className="p-6 rounded-2xl bg-slate-900/60 hover:bg-slate-900/90 border border-cyan-500/20 hover:border-cyan-400/50 backdrop-blur-md transition-all group flex flex-col justify-between h-[230px] shadow-lg hover:shadow-[0_0_30px_rgba(0,240,255,0.15)]"
            >
              <div>
                <div className="flex items-center justify-between mb-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/30 text-cyan-300 font-numbers font-bold">
                    {team.team_id}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(team as any).round1_score !== undefined && (team as any).round1_score > 0 && (
                      <span className="px-2 py-0.5 rounded bg-cyan-950/90 border border-cyan-400/50 text-cyan-300 font-mono font-bold text-[10px] shadow-[0_0_10px_rgba(0,240,255,0.2)]">
                        R1: {(team as any).round1_score}/20
                      </span>
                    )}
                    <span className="text-slate-500 font-mono uppercase tracking-wider text-[10px]">
                      {team.status}
                    </span>
                  </div>
                </div>

                <h2 className="text-xl font-bold font-display text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                  {team.team_name}
                </h2>
                <p className="text-xs text-slate-400 font-mono mt-0.5 truncate">
                  {team.department}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">
                    PROBLEM STATEMENT
                  </div>
                  <div className="text-xs font-tech text-slate-200 font-bold mt-0.5 truncate">
                    {team.problem_title ? (
                      <span className="text-cyan-400">
                        {team.problem_id}: {team.problem_title}
                      </span>
                    ) : (
                      <span className="text-slate-500">Mapping in progress</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-2 border-t border-slate-800/60">
                <span className="truncate text-[11px] max-w-[180px]">{team.track}</span>
                <span className="text-cyan-400 group-hover:translate-x-1 transition-transform flex items-center gap-1 font-bold">
                  DETAILS →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-cyan-500/15 bg-slate-950/70 backdrop-blur-md py-6 text-center text-xs font-mono text-slate-500">
        BIONODE ’26 // BIOINFORMATICS & DATA ANALYTICS COMMUNITY // DEPARTMENT OF BIOTECHNOLOGY // BIT SATHY
      </footer>
    </div>
  );
}
