'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Search,
  ArrowRight,
} from 'lucide-react';

export default function Round2AdminMonitor() {
  const [scores, setScores] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadData = async () => {
    try {
      const [scoresRes, teamsRes] = await Promise.all([
        fetch('/api/scores/round2'),
        fetch('/api/teams'),
      ]);

      const scoresData = await scoresRes.json();
      const teamsData = await teamsRes.json();

      if (scoresData.success) setScores(scoresData.scores || []);
      if (teamsData.success) setTeams(teamsData.teams || []);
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

  const scoresByTeamId = new Map(scores.map((s) => [s.team_id, s]));

  const combined = teams.map((team) => {
    const s = scoresByTeamId.get(team.team_id);
    return {
      team_id: team.team_id,
      team_name: team.team_name,
      department: team.department,
      track: team.track,
      problem_id: team.problem_id || 'PS--',
      problem_title: team.problem_title || 'Unassigned',
      judge_id: s?.judge_id || '--',
      score: s ? s.total_score : 0,
      status: s?.status || 'PENDING',
      finalized_at: s?.finalized_at,
    };
  });

  const totalTeams = teams.length;
  const finalizedCount = combined.filter((t) => t.status === 'FINALIZED').length;
  const pendingCount = totalTeams - finalizedCount;
  const progressPercent = totalTeams > 0 ? Math.round((finalizedCount / totalTeams) * 100) : 0;
  const isComplete = totalTeams > 0 && finalizedCount === totalTeams;

  const filtered = combined.filter((t) => {
    return (
      t.team_name.toLowerCase().includes(search.toLowerCase()) ||
      t.team_id.toLowerCase().includes(search.toLowerCase()) ||
      t.department.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            EVALUATION PHASE 02
          </div>
          <h1 className="text-2xl font-extrabold font-mono text-white">
            ROUND 2 SCORING MONITOR — PROTOTYPE & DEFENCE
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Maximum 80 marks across 8 rigorous criteria. Feeds automatically into cumulative final scores (/100).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/judge/round2"
            className="text-xs font-mono px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/20 text-cyan-300"
          >
            OPEN ROUND 2 JUDGE ENTRY
          </Link>
          <Link
            href="/admin/results"
            className="flex items-center gap-1.5 text-xs font-mono px-4 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/30 text-cyan-300"
          >
            <span>REVIEW FINAL RANKINGS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Progress Card */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-slate-400">
              ROUND 2 COMPLETION STATUS
            </div>
            <div className="text-2xl font-black font-mono text-white mt-1">
              <span className="text-cyan-400">{finalizedCount}</span> / {totalTeams} FINALIZED
              <span className="text-xs text-slate-400 font-normal ml-3">
                ({pendingCount} pending)
              </span>
            </div>
          </div>

          <div>
            {isComplete ? (
              <div className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-400/40 text-emerald-300 font-mono text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>ALL ROUND 2 SCORES FINALIZED — READY FOR WINNER ANNOUNCEMENT</span>
              </div>
            ) : (
              <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-400 font-mono text-xs">
                Awaiting {pendingCount} team evaluations
              </div>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-700"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search team ID, name, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-cyan-500/20 rounded-xl text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
        />
      </div>

      {/* Scores Table */}
      <div className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-950/70 backdrop-blur-xl">
        <div className="grid grid-cols-12 gap-3 px-6 py-3 bg-slate-900/80 border-b border-cyan-500/20 text-[11px] font-mono font-bold text-cyan-300 tracking-wider uppercase">
          <span className="col-span-2">TEAM ID</span>
          <span className="col-span-4">TEAM NAME & DEPT</span>
          <span className="col-span-3">PROBLEM STATEMENT</span>
          <span className="col-span-1 text-center">JUDGE</span>
          <span className="col-span-1 text-center">SCORE /80</span>
          <span className="col-span-1 text-right">STATUS</span>
        </div>

        <div className="divide-y divide-slate-800/60 text-xs font-mono">
          {filtered.map((t) => {
            const isFin = t.status === 'FINALIZED';
            return (
              <div
                key={t.team_id}
                className="grid grid-cols-12 gap-3 px-6 py-3.5 items-center hover:bg-cyan-500/5 transition-colors"
              >
                <div className="col-span-2 font-bold text-cyan-400">{t.team_id}</div>
                <div className="col-span-4">
                  <div className="font-bold text-white text-sm truncate">{t.team_name}</div>
                  <div className="text-[10px] text-slate-400 truncate">{t.department}</div>
                </div>
                <div className="col-span-3 text-slate-300 text-xs truncate">
                  <span className="text-cyan-400 font-bold">{t.problem_id}: </span>
                  {t.problem_title}
                </div>
                <div className="col-span-1 text-center text-slate-400">{t.judge_id}</div>
                <div className="col-span-1 text-center font-bold text-base text-cyan-300">
                  {isFin ? t.score : '--'}
                </div>
                <div className="col-span-1 text-right">
                  {isFin ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                      <CheckCircle2 className="w-3 h-3" />
                      Finalized
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-400">
                      <AlertCircle className="w-3 h-3" />
                      Pending
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
