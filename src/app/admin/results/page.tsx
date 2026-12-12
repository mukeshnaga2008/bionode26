'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Award,
  Trophy,
  Sparkles,
  AlertTriangle,
  Send,
  ExternalLink,
  Search,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export default function FinalResultsAdminControl() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [eventState, setEventState] = useState<any>(null);

  // Announce Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [announcing, setAnnouncing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    try {
      const [resData, stateRes] = await Promise.all([
        fetch('/api/results?scope=admin'),
        fetch('/api/realtime/state'),
      ]);

      const data = await resData.json();
      const stateData = await stateRes.json();

      if (data.success && data.final) {
        setResults(data.final.results || []);
      }
      if (stateData.success) {
        setEventState(stateData.state);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 4000);
    return () => clearInterval(interval);
  }, []);

  const totalTeams = results.length;
  const isAlreadyPublished = Boolean(eventState?.final_results_published);
  const top3 = results.slice(0, 3);
  const tieCount = results.filter((r) => r.is_tied).length;

  const handleAnnounce = async () => {
    try {
      setAnnouncing(true);
      setErrorMsg('');
      const res = await fetch('/api/results/publish-final', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_user: 'ADMIN' }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setAnnouncing(false);
    }
  };

  const filtered = results.filter((r) => {
    return (
      r.team_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.team_id?.toLowerCase().includes(search.toLowerCase()) ||
      r.department?.toLowerCase().includes(search.toLowerCase()) ||
      r.problem_title?.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-400 mb-1">
            <Trophy className="w-3.5 h-3.5" />
            FINAL RESULTS & RANKING COMMAND
          </div>
          <h1 className="text-2xl font-extrabold font-mono text-white">
            FINAL RESULTS CONTROL CENTER
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Cumulative scoring engine: Round 1 (/20) + Round 2 (/80) = Total (/100). Announce grand winners to live stage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isAlreadyPublished ? (
            <div className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-400/40 text-amber-300 font-mono text-xs font-bold">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>FINAL RESULTS ANNOUNCED</span>
              <Link href="/results/final" className="underline ml-2">
                VIEW PUBLIC →
              </Link>
            </div>
          ) : (
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black font-mono text-xs tracking-wider shadow-[0_0_30px_rgba(245,158,11,0.4)] transition-all animate-pulse"
            >
              <Award className="w-4 h-4" />
              <span>ANNOUNCE FINAL WINNERS</span>
            </button>
          )}
        </div>
      </div>

      {/* Top 3 Podium Preview */}
      {top3.length >= 3 && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40 border border-amber-500/30 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-mono uppercase tracking-widest text-amber-300">
              LEADERBOARD PODIUM PREVIEW (/100)
            </h2>
            {tieCount > 0 && (
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-mono">
                <AlertTriangle className="w-3.5 h-3.5" />
                {tieCount} Teams Tied — Jury Review Recommended
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Runner Up 2nd */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-400/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🥈</span>
                <div>
                  <div className="text-[10px] font-mono text-slate-400 tracking-wider">2ND PLACE</div>
                  <div className="text-base font-bold text-white font-mono">{top3[1]?.team_name}</div>
                  <div className="text-xs text-slate-400">{top3[1]?.team_id}</div>
                </div>
              </div>
              <div className="text-2xl font-black font-mono text-slate-200">
                {top3[1]?.final_score} <span className="text-xs text-slate-500">/ 100</span>
              </div>
            </div>

            {/* Champion 1st */}
            <div className="p-4 rounded-xl bg-slate-900/90 border-2 border-amber-400/60 shadow-[0_0_30px_rgba(245,158,11,0.2)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-4xl">🥇</span>
                <div>
                  <div className="text-[10px] font-mono text-amber-400 font-bold tracking-wider">CHAMPION</div>
                  <div className="text-lg font-black text-white font-mono">{top3[0]?.team_name}</div>
                  <div className="text-xs text-cyan-300">{top3[0]?.team_id}</div>
                </div>
              </div>
              <div className="text-3xl font-black font-mono text-amber-300">
                {top3[0]?.final_score} <span className="text-xs text-slate-500">/ 100</span>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-amber-600/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🥉</span>
                <div>
                  <div className="text-[10px] font-mono text-amber-500 tracking-wider">3RD PLACE</div>
                  <div className="text-base font-bold text-white font-mono">{top3[2]?.team_name}</div>
                  <div className="text-xs text-slate-400">{top3[2]?.team_id}</div>
                </div>
              </div>
              <div className="text-2xl font-black font-mono text-amber-400">
                {top3[2]?.final_score} <span className="text-xs text-slate-500">/ 100</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Filter */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search team ID, name, department, or problem statement..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-cyan-500/20 rounded-xl text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
        />
      </div>

      {/* Complete Rankings Table */}
      <div className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-950/70 backdrop-blur-xl">
        <div className="grid grid-cols-12 gap-3 px-6 py-3 bg-slate-900/80 border-b border-cyan-500/20 text-[11px] font-mono font-bold text-cyan-300 tracking-wider uppercase">
          <span className="col-span-1">RANK</span>
          <span className="col-span-2">TEAM ID</span>
          <span className="col-span-3">TEAM NAME & DEPT</span>
          <span className="col-span-2">PROBLEM STATEMENT</span>
          <span className="col-span-1 text-center">R1 /20</span>
          <span className="col-span-1 text-center">R2 /80</span>
          <span className="col-span-1 text-center font-black">TOTAL /100</span>
          <span className="col-span-1 text-right">TIE STATUS</span>
        </div>

        <div className="divide-y divide-slate-800/60 text-xs font-mono">
          {filtered.map((r) => {
            const isPodium = r.rank <= 3;
            return (
              <div
                key={r.team_id}
                className={`grid grid-cols-12 gap-3 px-6 py-3.5 items-center transition-colors ${
                  isPodium ? 'bg-amber-500/5 hover:bg-amber-500/10' : 'hover:bg-cyan-500/5'
                }`}
              >
                <div className={`col-span-1 font-black text-sm ${
                  r.rank === 1 ? 'text-amber-400' : r.rank === 2 ? 'text-slate-300' : r.rank === 3 ? 'text-amber-500' : 'text-cyan-400'
                }`}>
                  {r.rank === 1 ? '🥇 #1' : r.rank === 2 ? '🥈 #2' : r.rank === 3 ? '🥉 #3' : `#${r.rank}`}
                </div>
                <div className="col-span-2 font-bold text-slate-300">{r.team_id}</div>
                <div className="col-span-3">
                  <div className="font-bold text-white text-sm truncate">{r.team_name}</div>
                  <div className="text-[10px] text-slate-400 truncate">{r.department}</div>
                </div>
                <div className="col-span-2 text-slate-300 text-xs truncate">
                  {r.problem_title}
                </div>
                <div className="col-span-1 text-center text-slate-400 font-bold">
                  {r.round1_score}
                </div>
                <div className="col-span-1 text-center text-slate-400 font-bold">
                  {r.round2_score}
                </div>
                <div className="col-span-1 text-center font-black text-base text-amber-300">
                  {r.final_score}
                </div>
                <div className="col-span-1 text-right">
                  {r.is_tied ? (
                    <span
                      className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-bold"
                      title={r.tie_reason}
                    >
                      TIED
                    </span>
                  ) : (
                    <span className="text-slate-600 text-[10px]">--</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Announce Confirmation Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-slate-900 border-2 border-amber-400/60 rounded-3xl p-8 shadow-2xl space-y-6">
            <div className="flex items-center gap-3 text-amber-400">
              <Trophy className="w-7 h-7 animate-bounce" />
              <h3 className="text-xl font-bold font-mono uppercase tracking-wide">
                ANNOUNCE FINAL WINNERS?
              </h3>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-300 space-y-2 leading-relaxed">
              <p>
                • This will publish the official <strong className="text-white">Final /100 rankings</strong> to all participants and public visitors.
              </p>
              <p>
                • The <strong className="text-amber-300">Live Stage Projector LED</strong> will immediately begin the dramatic grand winner reveal sequence:
              </p>
              <ul className="list-disc pl-5 text-slate-400 space-y-1">
                <li>🥉 3rd Place announcement with sound riser</li>
                <li>🥈 2nd Place announcement with chime</li>
                <li>🥇 <strong>BIONODE ’26 Champion</strong> announcement with victory fanfare</li>
                <li>Grand 3D Podium & Complete Final Leaderboard</li>
              </ul>
              <p>
                • This action will be permanently recorded in the event audit log.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-mono">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-4 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={handleAnnounce}
                disabled={announcing}
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs font-mono transition-all shadow-[0_0_30px_rgba(245,158,11,0.5)] disabled:opacity-50"
              >
                {announcing ? 'ANNOUNCING...' : 'ANNOUNCE FINAL RESULTS'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
