'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  FileQuestion,
  Link2,
  CheckCircle2,
  Award,
  Lock,
  Unlock,
  Tv,
  ArrowRight,
  Download,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { PublicationState } from '@/lib/types';

export default function AdminOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTeams: 0,
    totalProblems: 10,
    mappedTeams: 0,
    r1Finalized: 0,
    r2Finalized: 0,
    publicationState: 'PRE_EVENT' as PublicationState,
    round1Published: false,
    finalPublished: false,
  });
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const loadData = async () => {
    try {
      const [stateRes, teamsRes, r1Res, r2Res, auditRes] = await Promise.all([
        fetch('/api/realtime/state'),
        fetch('/api/teams'),
        fetch('/api/scores/round1'),
        fetch('/api/scores/round2'),
        fetch('/api/audit?limit=6'),
      ]);

      const stateData = await stateRes.json();
      const teamsData = await teamsRes.json();
      const r1Data = await r1Res.json();
      const r2Data = await r2Res.json();
      const auditData = await auditRes.json();

      const totalTeams = teamsData.teams?.length || 0;
      const mapped = teamsData.teams?.filter((t: any) => t.problem_id).length || 0;
      const r1Fin = r1Data.scores?.filter((s: any) => s.status === 'FINALIZED').length || 0;
      const r2Fin = r2Data.scores?.filter((s: any) => s.status === 'FINALIZED').length || 0;

      setStats({
        totalTeams,
        totalProblems: 10,
        mappedTeams: mapped,
        r1Finalized: r1Fin,
        r2Finalized: r2Fin,
        publicationState: stateData.state?.publication_state || 'PRE_EVENT',
        round1Published: Boolean(stateData.state?.round1_published),
        finalPublished: Boolean(stateData.state?.final_results_published),
      });

      if (auditData.success) {
        setAuditLogs(auditData.logs || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const r1Percent = stats.totalTeams > 0 ? Math.round((stats.r1Finalized / stats.totalTeams) * 100) : 0;
  const r2Percent = stats.totalTeams > 0 ? Math.round((stats.r2Finalized / stats.totalTeams) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-8 rounded-2xl bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-cyan-950/40 border border-cyan-500/20 backdrop-blur-xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 font-mono text-xs mb-3">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            BIONODE ’26 COMMAND SYSTEM
          </div>
          <h1 className="text-3xl font-extrabold font-mono tracking-tight text-white">
            EVENT CONTROL CENTER
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time synchronization across Admin Laptop, Stage Projector LED, and Participant Results Portal.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/display-control"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-300 text-xs font-mono font-bold tracking-wider transition-all"
          >
            <Tv className="w-4 h-4" />
            <span>DISPLAY REMOTE</span>
          </Link>

          <a
            href="/api/admin/export?type=backup"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono tracking-wider transition-all"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>EXPORT BACKUP</span>
          </a>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Total Teams */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono uppercase">
            <span>TOTAL TEAMS</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-black font-mono text-white mt-3">
            {stats.totalTeams}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 font-mono">
            Dynamic database support
          </div>
        </div>

        {/* Problems */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono uppercase">
            <span>PROBLEMS</span>
            <FileQuestion className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-3xl font-black font-mono text-white mt-3">
            {stats.totalProblems}
          </div>
          <div className="text-[11px] text-teal-400/80 mt-1 font-mono">
            PS01 - PS10 Official
          </div>
        </div>

        {/* Mapped */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono uppercase">
            <span>MAPPED</span>
            <Link2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-black font-mono text-cyan-300 mt-3">
            {stats.mappedTeams} / {stats.totalTeams}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 font-mono">
            {stats.mappedTeams === stats.totalTeams ? '✓ All teams assigned' : 'Mapping in progress'}
          </div>
        </div>

        {/* Round 1 */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono uppercase">
            <span>ROUND 1 (/20)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black font-mono text-emerald-400 mt-3">
            {stats.r1Finalized} / {stats.totalTeams}
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${r1Percent}%` }}
            />
          </div>
          <div className="text-[10px] text-slate-400 mt-1 font-mono">
            {stats.round1Published ? '✓ PUBLISHED' : `${r1Percent}% finalized`}
          </div>
        </div>

        {/* Round 2 */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono uppercase">
            <span>ROUND 2 (/80)</span>
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-black font-mono text-cyan-300 mt-3">
            {stats.r2Finalized} / {stats.totalTeams}
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${r2Percent}%` }}
            />
          </div>
          <div className="text-[10px] text-slate-400 mt-1 font-mono">
            {stats.finalPublished ? '✓ PUBLISHED' : `${r2Percent}% finalized`}
          </div>
        </div>

        {/* Final Status */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono uppercase">
            <span>FINAL /100</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-black font-mono mt-3">
            {stats.finalPublished ? (
              <span className="text-amber-400">ANNOUNCED</span>
            ) : (
              <span className="text-slate-400">LOCKED</span>
            )}
          </div>
          <div className="text-[11px] text-slate-500 mt-2 font-mono">
            {stats.finalPublished ? 'Podium live on LED' : 'Awaiting completion'}
          </div>
        </div>
      </div>

      {/* Workflow Stepper */}
      <div className="p-6 rounded-2xl bg-slate-900/50 border border-cyan-500/20 backdrop-blur-md">
        <h2 className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-6">
          EVENT EXECUTION WORKFLOW PIPELINE
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Step 1 */}
          <Link
            href="/admin/mapping"
            className="p-4 rounded-xl border border-cyan-500/20 bg-slate-950/40 hover:border-cyan-400/50 transition-all group"
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>PHASE 01</span>
              <span className={stats.mappedTeams === stats.totalTeams ? 'text-emerald-400' : 'text-amber-400'}>
                {stats.mappedTeams === stats.totalTeams ? 'COMPLETE' : 'IN PROGRESS'}
              </span>
            </div>
            <h3 className="text-base font-bold font-mono text-white mt-2 group-hover:text-cyan-300 transition-colors">
              Problem Statement Mapping
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Assign PS01–PS10 to registered teams & lock mappings with administrative audit.
            </p>
          </Link>

          {/* Step 2 */}
          <Link
            href="/admin/round1"
            className="p-4 rounded-xl border border-cyan-500/20 bg-slate-950/40 hover:border-cyan-400/50 transition-all group"
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>PHASE 02</span>
              <span className={stats.round1Published ? 'text-emerald-400' : stats.r1Finalized === stats.totalTeams ? 'text-cyan-400' : 'text-slate-500'}>
                {stats.round1Published ? 'PUBLISHED' : stats.r1Finalized === stats.totalTeams ? 'READY TO PUBLISH' : 'EVALUATION'}
              </span>
            </div>
            <h3 className="text-base font-bold font-mono text-white mt-2 group-hover:text-cyan-300 transition-colors">
              Round 1 Evaluation /20
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              6 pitch deck criteria. Review finalized scores and launch Top 3 projector reveal.
            </p>
          </Link>

          {/* Step 3 */}
          <Link
            href="/admin/round2"
            className="p-4 rounded-xl border border-cyan-500/20 bg-slate-950/40 hover:border-cyan-400/50 transition-all group"
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>PHASE 03</span>
              <span className={stats.r2Finalized === stats.totalTeams ? 'text-emerald-400' : 'text-slate-500'}>
                {stats.r2Finalized === stats.totalTeams ? 'COMPLETE' : 'EVALUATION'}
              </span>
            </div>
            <h3 className="text-base font-bold font-mono text-white mt-2 group-hover:text-cyan-300 transition-colors">
              Round 2 Evaluation /80
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              8 scientific & prototype criteria. Automatic cumulative addition (R1 + R2 = 100).
            </p>
          </Link>

          {/* Step 4 */}
          <Link
            href="/admin/results"
            className="p-4 rounded-xl border border-cyan-500/20 bg-slate-950/40 hover:border-cyan-400/50 transition-all group"
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>PHASE 04</span>
              <span className={stats.finalPublished ? 'text-amber-400 font-bold' : 'text-slate-500'}>
                {stats.finalPublished ? 'ANNOUNCED' : 'PENDING'}
              </span>
            </div>
            <h3 className="text-base font-bold font-mono text-white mt-2 group-hover:text-cyan-300 transition-colors">
              Grand Winner Ceremony
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Trigger dramatic sequential Top 3 podium reveal on stage LED & publish public rankings.
            </p>
          </Link>
        </div>
      </div>

      {/* Two Column Layout: Quick Actions & Recent Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Quick Actions Panel */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/50 border border-cyan-500/20 backdrop-blur-md space-y-4">
          <h2 className="text-xs font-mono uppercase tracking-widest text-slate-400">
            RAPID ACTION DISPATCH
          </h2>

          <div className="space-y-3">
            <Link
              href="/admin/mapping"
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-cyan-500/15 hover:border-cyan-400/40 transition-colors"
            >
              <div>
                <div className="text-sm font-bold text-white font-mono">Review Problem Mapping</div>
                <div className="text-xs text-slate-400">Lock mappings or reassign with administrative justification</div>
              </div>
              <ArrowRight className="w-4 h-4 text-cyan-400" />
            </Link>

            <Link
              href="/admin/round1"
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-cyan-500/15 hover:border-cyan-400/40 transition-colors"
            >
              <div>
                <div className="text-sm font-bold text-white font-mono">Publish Round 1 Results</div>
                <div className="text-xs text-slate-400">
                  {stats.round1Published
                    ? 'Round 1 already published (view leaderboard)'
                    : stats.r1Finalized === stats.totalTeams
                    ? '✓ 45/45 Ready — Click to launch live reveal'
                    : `Pending ${stats.totalTeams - stats.r1Finalized} teams`}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-cyan-400" />
            </Link>

            <Link
              href="/admin/results"
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-cyan-500/15 hover:border-cyan-400/40 transition-colors"
            >
              <div>
                <div className="text-sm font-bold text-white font-mono">Announce Final Champions</div>
                <div className="text-xs text-slate-400">
                  {stats.finalPublished
                    ? 'Final results live on LED stage & public portal'
                    : stats.r2Finalized === stats.totalTeams
                    ? '✓ Ready — Trigger grand podium sequence'
                    : 'Requires all Round 2 scores finalized'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-cyan-400" />
            </Link>

            <Link
              href="/admin/import-export"
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-cyan-500/15 hover:border-cyan-400/40 transition-colors"
            >
              <div>
                <div className="text-sm font-bold text-white font-mono">Excel Data Management</div>
                <div className="text-xs text-slate-400">Import/export spreadsheets, download 7-sheet event backup</div>
              </div>
              <ArrowRight className="w-4 h-4 text-cyan-400" />
            </Link>

            <Link
              href="/admin/bgm"
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-yellow-500/20 hover:border-yellow-400/50 transition-colors group"
            >
              <div>
                <div className="text-sm font-bold text-yellow-300 font-mono flex items-center gap-1.5">
                  <span>🎵 Ceremony Winner BGM Audio</span>
                </div>
                <div className="text-xs text-slate-400">Upload & test custom audio tracks for 1st, 2nd, 3rd place grand reveals</div>
              </div>
              <ArrowRight className="w-4 h-4 text-yellow-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Live Audit Log */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/50 border border-cyan-500/20 backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-mono uppercase tracking-widest text-slate-400">
                LATEST AUDIT TRAIL LOGS
              </h2>
              <Link
                href="/admin/audit"
                className="text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                VIEW FULL AUDIT →
              </Link>
            </div>

            <div className="divide-y divide-slate-800/80">
              {auditLogs.length === 0 ? (
                <div className="text-xs text-slate-500 font-mono py-4">No recent audit logs</div>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="py-2.5 flex items-center justify-between text-xs font-mono">
                    <div>
                      <span className="text-cyan-400 font-bold">{log.action}</span>
                      <span className="text-slate-500 ml-2">by {log.user_id}</span>
                      {log.reason && (
                        <div className="text-[11px] text-slate-400 italic">“{log.reason}”</div>
                      )}
                    </div>
                    <div className="text-slate-500 text-right shrink-0 ml-4">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 text-[11px] text-slate-500 font-mono">
            Every critical scoring and mapping action creates an immutable cryptographic audit record.
          </div>
        </div>
      </div>
    </div>
  );
}
