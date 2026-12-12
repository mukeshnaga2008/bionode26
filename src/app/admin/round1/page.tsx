'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ExternalLink,
  Search,
  Send,
  Eye,
} from 'lucide-react';

export default function Round1AdminMonitor() {
  const [scores, setScores] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [eventState, setEventState] = useState<any>(null);

  // Publish Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    try {
      const [scoresRes, teamsRes, stateRes] = await Promise.all([
        fetch('/api/scores/round1'),
        fetch('/api/teams'),
        fetch('/api/realtime/state'),
      ]);

      const scoresData = await scoresRes.json();
      const teamsData = await teamsRes.json();
      const stateData = await stateRes.json();

      if (scoresData.success) setScores(scoresData.scores || []);
      if (teamsData.success) setTeams(teamsData.teams || []);
      if (stateData.success) setEventState(stateData.state);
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

  // Merge scores with all teams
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
  const isReadyToPublish = totalTeams > 0 && finalizedCount === totalTeams;
  const isAlreadyPublished = Boolean(eventState?.round1_published);

  const handlePublish = async () => {
    try {
      setPublishing(true);
      setErrorMsg('');
      const res = await fetch('/api/results/publish-round1', {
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
      setPublishing(false);
    }
  };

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
          <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400 mb-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            EVALUATION PHASE 01
          </div>
          <h1 className="text-2xl font-extrabold font-mono text-white">
            ROUND 1 SCORING MONITOR — PITCH DECK
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Maximum 20 marks across 6 criteria. Track judge submissions and trigger official public release.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/judge/round1"
            className="text-xs font-mono px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/20 text-cyan-300"
          >
            OPEN JUDGE ENTRY
          </Link>
        </div>
      </div>

      {/* Progress & Ready Banner */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-slate-400">
              EVALUATION PROGRESS
            </div>
            <div className="text-2xl font-black font-mono text-white mt-1">
              <span className="text-emerald-400">{finalizedCount}</span> / {totalTeams} FINALIZED
              <span className="text-xs text-slate-400 font-normal ml-3">
                ({pendingCount} pending)
              </span>
            </div>
          </div>

          <div>
            {isAlreadyPublished ? (
              <div className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-cyan-950/80 border border-cyan-400/40 text-cyan-300 font-mono text-xs">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>ROUND 1 RESULTS PUBLISHED & LIVE ON STAGE</span>
                <Link href="/results/round1" className="underline ml-2">
                  VIEW PUBLIC →
                </Link>
              </div>
            ) : isReadyToPublish ? (
              <button
                onClick={() => setModalOpen(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black font-mono text-xs tracking-wider shadow-[0_0_30px_rgba(52,211,153,0.4)] transition-all animate-pulse"
              >
                <Send className="w-4 h-4" />
                <span>PUBLISH ROUND 1 RESULTS</span>
              </button>
            ) : (
              <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-400 font-mono text-xs">
                Awaiting {pendingCount} team evaluations to unlock publication
              </div>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
          <div
            className={`h-full transition-all duration-700 ${
              isReadyToPublish ? 'bg-emerald-400' : 'bg-gradient-to-r from-cyan-500 to-emerald-400'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {isReadyToPublish && !isAlreadyPublished && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              ✓ All {totalTeams} teams have finalized Round 1 scores. System is ready for official public reveal!
            </span>
          </div>
        )}
      </div>

      {/* Search & Filter */}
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
          <span className="col-span-1 text-center">SCORE /20</span>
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

      {/* Publish Confirmation Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-slate-900 border-2 border-emerald-400/50 rounded-3xl p-8 shadow-2xl space-y-6">
            <div className="flex items-center gap-3 text-emerald-400">
              <Sparkles className="w-6 h-6 animate-spin" />
              <h3 className="text-xl font-bold font-mono uppercase tracking-wide">
                PUBLISH ROUND 1 RESULTS?
              </h3>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-300 space-y-2 leading-relaxed">
              <p>
                • All <strong className="text-white">{totalTeams} finalized scores</strong> will become immediately visible to all participants and public visitors.
              </p>
              <p>
                • The <strong className="text-cyan-300">Live Projector LED Display</strong> will launch the cinematic Round 1 Reveal sequence (3rd → 2nd → 1st Top 3 reveal).
              </p>
              <p>
                • An immutable cryptographic record will be permanently etched into the audit log.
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
                onClick={handlePublish}
                disabled={publishing}
                className="px-6 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs font-mono transition-all shadow-[0_0_20px_rgba(52,211,153,0.4)] disabled:opacity-50"
              >
                {publishing ? 'PUBLISHING...' : 'CONFIRM & PUBLISH'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
