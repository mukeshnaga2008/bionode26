'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Lock,
  Unlock,
  Save,
  AlertTriangle,
  Sparkles,
  Info,
  ChevronRight,
  ShieldCheck,
  Send,
  Edit3,
  Search,
  RotateCcw,
} from 'lucide-react';
import { ROUND2_MAX_SCORES } from '@/lib/types';

export default function JudgeRound2Page() {
  const [teams, setTeams] = useState<any[]>([]);
  const [scores, setScores] = useState<any[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [judgeId, setJudgeId] = useState('Judge_1');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Criteria Scores (8 Criteria - Total 80 Marks)
  const [pu, setPu] = useState<number>(0);
  const [bd, setBd] = useState<number>(0);
  const [an, setAn] = useState<number>(0);
  const [bi, setBi] = useState<number>(0);
  const [inno, setInno] = useState<number>(0);
  const [pr, setPr] = useState<number>(0);
  const [im, setIm] = useState<number>(0);
  const [pres, setPres] = useState<number>(0);
  const [comments, setComments] = useState('');

  const loadData = async () => {
    try {
      const [teamsRes, scoresRes] = await Promise.all([
        fetch('/api/teams'),
        fetch('/api/scores/round2'),
      ]);

      const teamsData = await teamsRes.json();
      const scoresData = await scoresRes.json();

      if (teamsData.success) {
        setTeams(teamsData.teams || []);
        if (!selectedTeamId && teamsData.teams?.length > 0) {
          setSelectedTeamId(teamsData.teams[0].team_id);
        }
      }
      if (scoresData.success) {
        setScores(scoresData.scores || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!selectedTeamId) return;
    const existing = scores.find((s) => s.team_id === selectedTeamId);
    if (existing) {
      setPu(existing.problem_understanding ?? 0);
      setBd(existing.biological_data ?? 0);
      setAn(existing.analysis ?? 0);
      setBi(existing.biological_insight ?? 0);
      setInno(existing.innovation ?? 0);
      setPr(existing.prototype ?? 0);
      setIm(existing.impact ?? 0);
      setPres(existing.presentation ?? 0);
      setComments(existing.comments || '');
      setJudgeId(existing.judge_id || judgeId);
      setIsEditing(existing.status !== 'FINALIZED');
    } else {
      setPu(0);
      setBd(0);
      setAn(0);
      setBi(0);
      setInno(0);
      setPr(0);
      setIm(0);
      setPres(0);
      setComments('');
      setIsEditing(true);
    }
    setFeedback(null);
  }, [selectedTeamId, scores]);

  const activeTeam = teams.find((t) => t.team_id === selectedTeamId);
  const activeScore = scores.find((s) => s.team_id === selectedTeamId);
  const isFinalized = activeScore?.status === 'FINALIZED';

  // Total calculation
  const totalScore = Number((pu + bd + an + bi + inno + pr + im + pres).toFixed(2));

  const handleCancelEdit = () => {
    if (activeScore) {
      setPu(activeScore.problem_understanding ?? 0);
      setBd(activeScore.biological_data ?? 0);
      setAn(activeScore.analysis ?? 0);
      setBi(activeScore.biological_insight ?? 0);
      setInno(activeScore.innovation ?? 0);
      setPr(activeScore.prototype ?? 0);
      setIm(activeScore.impact ?? 0);
      setPres(activeScore.presentation ?? 0);
      setComments(activeScore.comments || '');
    }
    setIsEditing(false);
    setFeedback(null);
  };

  const handleUnlockToDraft = async () => {
    if (!selectedTeamId) return;
    try {
      setSubmitting(true);
      setFeedback(null);

      const res = await fetch('/api/scores/round2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'UNLOCK',
          team_id: selectedTeamId,
          judge_id: judgeId,
          reason: 'Jury unlocked for score revision',
        }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      setIsEditing(true);
      setFeedback({
        type: 'success',
        text: `🔓 Round 2 score unlocked to Draft mode for ${activeTeam?.team_name}. You can edit marks and re-finalize.`,
      });

      await loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSave = async (finalize = false) => {
    try {
      setSubmitting(true);
      setFeedback(null);

      const res = await fetch('/api/scores/round2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          team_id: selectedTeamId,
          judge_id: judgeId,
          problem_understanding: pu,
          biological_data: bd,
          analysis: an,
          biological_insight: bi,
          innovation: inno,
          prototype: pr,
          impact: im,
          presentation: pres,
          comments,
          finalize,
          allow_edit: true,
        }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      setFeedback({
        type: 'success',
        text: finalize
          ? `✓ Round 2 Score (${totalScore}/80) successfully updated & finalized for ${activeTeam?.team_name}!`
          : `✓ Draft score (${totalScore}/80) saved successfully.`,
      });

      if (finalize) {
        setIsEditing(false);
      }

      await loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTeams = teams.filter((t) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.team_id.toLowerCase().includes(q) ||
      t.team_name.toLowerCase().includes(q) ||
      (t.problem_title && t.problem_title.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-[#050811] text-[#f0f6ff] p-6 lg:p-10 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Navigation & Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-teal-500/15 pb-6">
          <div>
            <div className="flex items-center space-x-3">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
              <h1 className="text-2xl font-bold font-mono tracking-widest text-teal-300">
                BIONODE ’26 // JURY EVALUATION & EDIT PORTAL
              </h1>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              STAGE 02: PROTOTYPE & SCIENTIFIC DEFENCE — MAXIMUM 80 MARKS (WITH REAL-TIME JURY EDIT ACCESS)
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-teal-500/20 text-xs font-mono">
              <span className="text-slate-400">JUDGE:</span>
              <select
                value={judgeId}
                onChange={(e) => setJudgeId(e.target.value)}
                className="bg-transparent text-teal-300 font-bold focus:outline-none cursor-pointer"
              >
                <option value="Judge_1" className="bg-slate-900 text-white">Judge 1 (Biotechnology Lead)</option>
                <option value="Judge_2" className="bg-slate-900 text-white">Judge 2 (Data Science Expert)</option>
                <option value="Judge_3" className="bg-slate-900 text-white">Judge 3 (Clinical / Pharma Evaluator)</option>
                <option value="Jury_Panel" className="bg-slate-900 text-white">External Jury Panel</option>
              </select>
            </div>

            <Link
              href="/judge/round1"
              className="text-xs font-mono px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              ← SWITCH TO ROUND 1 (/20)
            </Link>

            <Link
              href="/admin"
              className="text-xs font-mono px-3 py-2 text-slate-400 hover:text-teal-300 transition-colors"
            >
              ADMIN
            </Link>
          </div>
        </div>

        {/* Judging Mandate Banner */}
        <div className="p-4 rounded-2xl bg-teal-950/30 border border-teal-500/30 backdrop-blur-md flex items-start gap-3">
          <Info className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
          <div className="text-xs font-mono text-slate-300 leading-relaxed">
            <strong className="text-teal-300">ROUND 2 SCIENTIFIC BENCHMARK:</strong> Evaluate genuine biological logic, algorithmic reproducibility, data curation rigour, clinical/industrial utility, and defense clarity. You have full edit access to modify any team&apos;s scores as evaluations progress.
          </div>
        </div>

        {/* Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Team List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase tracking-widest px-1">
              <span>TEAMS ({filteredTeams.length})</span>
              <span className="text-teal-400">
                {scores.filter((s) => s.status === 'FINALIZED').length} / {teams.length} FIN
              </span>
            </div>

            {/* Search Box */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search team ID or name..."
                className="w-full pl-9 pr-3 py-2 bg-slate-900/80 border border-slate-800 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
              />
            </div>

            <div className="max-h-[700px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {filteredTeams.map((team) => {
                const s = scores.find((sc) => sc.team_id === team.team_id);
                const isFin = s?.status === 'FINALIZED';
                const isSelected = team.team_id === selectedTeamId;

                return (
                  <div
                    key={team.team_id}
                    onClick={() => setSelectedTeamId(team.team_id)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all font-mono text-xs flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-teal-500/15 border-teal-400/60 shadow-[0_0_20px_rgba(13,223,186,0.2)]'
                        : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-teal-400">{team.team_id}</span>
                        {isFin && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400" title="Finalized" />
                        )}
                      </div>
                      <div className="font-bold text-white text-sm mt-0.5 truncate max-w-[170px]">
                        {team.team_name}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[180px]">
                        {team.problem_title || 'Unassigned'}
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-2">
                      <div>
                        {isFin ? (
                          <div className="text-emerald-400 font-bold text-sm">
                            {s.total_score} <span className="text-[10px] text-slate-500">/ 80</span>
                          </div>
                        ) : s ? (
                          <div className="text-amber-400 text-xs">
                            {s.total_score} <span className="text-[10px] text-slate-500">draft</span>
                          </div>
                        ) : (
                          <div className="text-slate-600 text-[10px]">Unscored</div>
                        )}
                      </div>

                      {/* Quick Edit Icon */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTeamId(team.team_id);
                          setIsEditing(true);
                        }}
                        title="Open & Edit Marks"
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-teal-500/20 text-slate-400 hover:text-teal-300 border border-slate-700 hover:border-teal-500/40 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Scoring & Edit Form */}
          <div className="lg:col-span-8 space-y-6">
            {activeTeam && (
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-teal-500/20 backdrop-blur-md space-y-6">
                {/* Active Team Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-500/30">
                        {activeTeam.team_id}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        {activeTeam.department}
                      </span>
                    </div>
                    <h2 className="text-2xl font-black text-white font-mono mt-1">
                      {activeTeam.team_name}
                    </h2>
                    <p className="text-xs text-teal-300 font-mono mt-0.5">
                      {activeTeam.problem_id}: {activeTeam.problem_title}
                    </p>
                  </div>

                  {/* Cumulative Score Gauge */}
                  <div className="text-right p-4 rounded-xl bg-slate-950 border border-teal-500/30 shrink-0">
                    <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      TOTAL ROUND 2 SCORE
                    </div>
                    <div className="text-4xl font-black font-mono text-teal-300">
                      {totalScore} <span className="text-base text-slate-500 font-normal">/ 80</span>
                    </div>
                    <div className="text-[10px] font-mono mt-1">
                      {isFinalized && !isEditing ? (
                        <span className="text-emerald-400 font-bold flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3 h-3" /> FINALIZED
                        </span>
                      ) : isFinalized && isEditing ? (
                        <span className="text-amber-400 font-bold flex items-center justify-end gap-1">
                          <Edit3 className="w-3 h-3" /> EDITING FINALIZED
                        </span>
                      ) : (
                        <span className="text-amber-400">DRAFT (Unfinalized)</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Jury Edit Access Control Banner */}
                {isFinalized && !isEditing ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold font-mono text-emerald-300">
                          SCORE LOCKED & FINALIZED ({activeScore.total_score} / 80)
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          Evaluated by {activeScore.judge_id} on {new Date(activeScore.finalized_at).toLocaleString()}.
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/50 text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(13,223,186,0.15)] shrink-0"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>UNLOCK & EDIT MARKS</span>
                    </button>
                  </div>
                ) : isFinalized && isEditing ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 animate-pulse shrink-0">
                        <Unlock className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold font-mono text-amber-300">
                          JURY EDIT ACCESS ACTIVE
                        </div>
                        <div className="text-[11px] font-mono text-slate-300">
                          You are currently modifying marks for <strong className="text-white">{activeTeam.team_name}</strong>. Changes will update the leaderboard immediately upon saving.
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleUnlockToDraft}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono transition-colors"
                      >
                        Revert to Draft
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* 8 Criteria Scoring Inputs */}
                <div className="space-y-4">
                  {/* Criterion 1 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          1. Problem Understanding & Context Refinement
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Granular mastery of disease mechanisms, molecular etiology, and clinical endpoints.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND2_MAX_SCORES.problem_understanding}
                          step="0.25"
                          value={pu}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setPu(Math.min(ROUND2_MAX_SCORES.problem_understanding, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-teal-500/40 rounded text-right font-mono font-bold text-teal-300 text-sm focus:outline-none focus:border-teal-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND2_MAX_SCORES.problem_understanding}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND2_MAX_SCORES.problem_understanding}
                      step="0.25"
                      value={pu}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setPu(parseFloat(e.target.value))}
                      className="w-full accent-teal-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 2 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          2. Biological Data Selection & Depth
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Data curation, quality control, multi-omics integration, and adherence to scientific standards.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND2_MAX_SCORES.biological_data}
                          step="0.25"
                          value={bd}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setBd(Math.min(ROUND2_MAX_SCORES.biological_data, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-teal-500/40 rounded text-right font-mono font-bold text-teal-300 text-sm focus:outline-none focus:border-teal-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND2_MAX_SCORES.biological_data}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND2_MAX_SCORES.biological_data}
                      step="0.25"
                      value={bd}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setBd(parseFloat(e.target.value))}
                      className="w-full accent-teal-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 3 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          3. Analytical Rigour & Biological Pipelines
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Robustness of algorithms, statistical validity, reproducibility, and computational integrity.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND2_MAX_SCORES.analysis}
                          step="0.25"
                          value={an}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setAn(Math.min(ROUND2_MAX_SCORES.analysis, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-teal-500/40 rounded text-right font-mono font-bold text-teal-300 text-sm focus:outline-none focus:border-teal-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND2_MAX_SCORES.analysis}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND2_MAX_SCORES.analysis}
                      step="0.25"
                      value={an}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setAn(parseFloat(e.target.value))}
                      className="w-full accent-teal-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 4 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          4. Biological Insight & Scientific Deduction
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Target discovery, docking significance, predictive validity, and biomarker extraction.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND2_MAX_SCORES.biological_insight}
                          step="0.25"
                          value={bi}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setBi(Math.min(ROUND2_MAX_SCORES.biological_insight, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-teal-500/40 rounded text-right font-mono font-bold text-teal-300 text-sm focus:outline-none focus:border-teal-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND2_MAX_SCORES.biological_insight}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND2_MAX_SCORES.biological_insight}
                      step="0.25"
                      value={bi}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setBi(parseFloat(e.target.value))}
                      className="w-full accent-teal-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 5 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          5. Innovation & Novelty
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Breakthrough ideas, creative pipelines, and technological disruption beyond status quo.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND2_MAX_SCORES.innovation}
                          step="0.25"
                          value={inno}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setInno(Math.min(ROUND2_MAX_SCORES.innovation, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-teal-500/40 rounded text-right font-mono font-bold text-teal-300 text-sm focus:outline-none focus:border-teal-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND2_MAX_SCORES.innovation}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND2_MAX_SCORES.innovation}
                      step="0.25"
                      value={inno}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setInno(parseFloat(e.target.value))}
                      className="w-full accent-teal-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 6 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          6. Prototype Execution & User Interface
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Functional web tool, API, pipeline execution, interactive visualizations, and usability.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND2_MAX_SCORES.prototype}
                          step="0.25"
                          value={pr}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setPr(Math.min(ROUND2_MAX_SCORES.prototype, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-teal-500/40 rounded text-right font-mono font-bold text-teal-300 text-sm focus:outline-none focus:border-teal-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND2_MAX_SCORES.prototype}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND2_MAX_SCORES.prototype}
                      step="0.25"
                      value={pr}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setPr(parseFloat(e.target.value))}
                      className="w-full accent-teal-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 7 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          7. Translation & Healthcare Impact
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Real-world hospital applicability, patient outcome enhancement, and commercial scalability.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND2_MAX_SCORES.impact}
                          step="0.25"
                          value={im}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setIm(Math.min(ROUND2_MAX_SCORES.impact, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-teal-500/40 rounded text-right font-mono font-bold text-teal-300 text-sm focus:outline-none focus:border-teal-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND2_MAX_SCORES.impact}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND2_MAX_SCORES.impact}
                      step="0.25"
                      value={im}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setIm(parseFloat(e.target.value))}
                      className="w-full accent-teal-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 8 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          8. Jury Defense & Scientific Presentation
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Clarity under cross-examination, handling of scientific limitations, and team cohesion.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND2_MAX_SCORES.presentation}
                          step="0.25"
                          value={pres}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setPres(Math.min(ROUND2_MAX_SCORES.presentation, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-teal-500/40 rounded text-right font-mono font-bold text-teal-300 text-sm focus:outline-none focus:border-teal-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND2_MAX_SCORES.presentation}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND2_MAX_SCORES.presentation}
                      step="0.25"
                      value={pres}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setPres(parseFloat(e.target.value))}
                      className="w-full accent-teal-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Comments */}
                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-400">
                    Confidential Jury Observations & Defense Notes:
                  </label>
                  <textarea
                    rows={3}
                    disabled={isFinalized && !isEditing}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Provide constructive biological and methodological feedback for the team..."
                    className="w-full p-3 bg-slate-950 border border-teal-500/20 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-teal-400 disabled:bg-slate-900 disabled:text-slate-500"
                  />
                </div>

                {/* Feedback */}
                {feedback && (
                  <div
                    className={`p-3 rounded-xl font-mono text-xs ${
                      feedback.type === 'success'
                        ? 'bg-emerald-500/10 border border-emerald-400/40 text-emerald-300'
                        : 'bg-red-950/60 border border-red-500/40 text-red-300'
                    }`}
                  >
                    {feedback.text}
                  </div>
                )}

                {/* Actions */}
                {(!isFinalized || isEditing) && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                    <div className="text-xs font-mono text-slate-400">
                      {isFinalized && isEditing ? (
                        <span className="text-amber-400 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5" /> Modifying previously finalized Round 2 score
                        </span>
                      ) : (
                        <span>Cumulative score out of 100 updates live</span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      {isFinalized && isEditing && (
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors"
                        >
                          CANCEL
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleSave(false)}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition-colors disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        <span>{isFinalized && isEditing ? 'SAVE AS DRAFT' : 'SAVE DRAFT'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleSave(true)}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-black text-xs font-mono transition-all shadow-[0_0_20px_rgba(13,223,186,0.3)] disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isFinalized && isEditing ? 'UPDATE & RE-FINALIZE' : 'FINALIZE ROUND 2'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
