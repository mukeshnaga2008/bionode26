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
import { ROUND1_MAX_SCORES } from '@/lib/types';

export default function JudgeRound1Page() {
  const [teams, setTeams] = useState<any[]>([]);
  const [scores, setScores] = useState<any[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [judgeId, setJudgeId] = useState('Judge_1');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Criteria Scores
  const [pu, setPu] = useState<number>(0);
  const [bi, setBi] = useState<number>(0);
  const [me, setMe] = useState<number>(0);
  const [ii, setIi] = useState<number>(0);
  const [inno, setInno] = useState<number>(0);
  const [com, setCom] = useState<number>(0);
  const [comments, setComments] = useState('');

  const loadData = async () => {
    try {
      const [teamsRes, scoresRes] = await Promise.all([
        fetch('/api/teams'),
        fetch('/api/scores/round1'),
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

  // Update inputs when selected team changes
  useEffect(() => {
    if (!selectedTeamId) return;
    const existing = scores.find((s) => s.team_id === selectedTeamId);
    if (existing) {
      setPu(existing.problem_understanding ?? 0);
      setBi(existing.biological_input ?? 0);
      setMe(existing.methodology ?? 0);
      setIi(existing.initial_insight ?? 0);
      setInno(existing.innovation ?? 0);
      setCom(existing.communication ?? 0);
      setComments(existing.comments || '');
      setJudgeId(existing.judge_id || judgeId);
      // If team is finalized, lock by default until judge toggles edit access
      setIsEditing(existing.status !== 'FINALIZED');
    } else {
      setPu(0);
      setBi(0);
      setMe(0);
      setIi(0);
      setInno(0);
      setCom(0);
      setComments('');
      setIsEditing(true);
    }
    setFeedback(null);
  }, [selectedTeamId, scores]);

  const activeTeam = teams.find((t) => t.team_id === selectedTeamId);
  const activeScore = scores.find((s) => s.team_id === selectedTeamId);
  const isFinalized = activeScore?.status === 'FINALIZED';

  // Dynamic Total Calculation
  const totalScore = Number((pu + bi + me + ii + inno + com).toFixed(2));

  const handleCancelEdit = () => {
    if (activeScore) {
      setPu(activeScore.problem_understanding ?? 0);
      setBi(activeScore.biological_input ?? 0);
      setMe(activeScore.methodology ?? 0);
      setIi(activeScore.initial_insight ?? 0);
      setInno(activeScore.innovation ?? 0);
      setCom(activeScore.communication ?? 0);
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

      const res = await fetch('/api/scores/round1', {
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
        text: `🔓 Score unlocked to Draft mode for ${activeTeam?.team_name}. You can edit marks and re-finalize.`,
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

      const res = await fetch('/api/scores/round1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          team_id: selectedTeamId,
          judge_id: judgeId,
          problem_understanding: pu,
          biological_input: bi,
          methodology: me,
          initial_insight: ii,
          innovation: inno,
          communication: com,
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
          ? `✓ Round 1 Score (${totalScore}/20) successfully updated & finalized for ${activeTeam?.team_name}!`
          : `✓ Draft score (${totalScore}/20) saved successfully.`,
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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cyan-500/15 pb-6">
          <div>
            <div className="flex items-center space-x-3">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <h1 className="text-2xl font-bold font-mono tracking-widest text-cyan-300">
                BIONODE ’26 // JURY EVALUATION & EDIT PORTAL
              </h1>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              STAGE 01: PITCH DECK EVALUATION — MAXIMUM 20 MARKS (WITH REAL-TIME JURY EDIT ACCESS)
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-cyan-500/20 text-xs font-mono">
              <span className="text-slate-400">JUDGE:</span>
              <select
                value={judgeId}
                onChange={(e) => setJudgeId(e.target.value)}
                className="bg-transparent text-cyan-300 font-bold focus:outline-none cursor-pointer"
              >
                <option value="Judge_1" className="bg-slate-900 text-white">Judge 1 (Biotechnology Lead)</option>
                <option value="Judge_2" className="bg-slate-900 text-white">Judge 2 (Data Science Expert)</option>
                <option value="Judge_3" className="bg-slate-900 text-white">Judge 3 (Clinical / Pharma Evaluator)</option>
                <option value="Jury_Panel" className="bg-slate-900 text-white">External Jury Panel</option>
              </select>
            </div>

            <Link
              href="/judge/round2"
              className="text-xs font-mono px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              SWITCH TO ROUND 2 (/80) →
            </Link>

            <Link
              href="/admin"
              className="text-xs font-mono px-3 py-2 text-slate-400 hover:text-cyan-300 transition-colors"
            >
              ADMIN
            </Link>
          </div>
        </div>

        {/* Judging Philosophy Banner */}
        <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 backdrop-blur-md flex items-start gap-3">
          <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div className="text-xs font-mono text-slate-300 leading-relaxed">
            <strong className="text-cyan-300">BIONODE ’26 EVALUATION PHILOSOPHY:</strong> This is{' '}
            <span className="underline text-white font-bold">NOT a coding hackathon</span>. Coding, AI algorithms, and software frameworks are enabling tools. Evaluation strictly prioritizes{' '}
            <span className="text-cyan-300">biological understanding</span>, scientific data validity, genuine biochemical insights, and practical healthcare translation. You have full edit access to adjust any team&apos;s scores as needed.
          </div>
        </div>

        {/* Two-Column Grid: Team Selector & Criteria Scoring Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Team List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase tracking-widest px-1">
              <span>TEAMS ({filteredTeams.length})</span>
              <span className="text-cyan-400">
                {scores.filter((s) => s.status === 'FINALIZED').length} / {teams.length} FIN
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search team ID or name..."
                className="w-full pl-9 pr-3 py-2 bg-slate-900/80 border border-slate-800 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="max-h-[680px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {filteredTeams.map((team) => {
                const s = scores.find((sc) => sc.team_id === team.team_id);
                const isFin = s?.status === 'FINALIZED';
                const isSelected = team.team_id === selectedTeamId;

                return (
                  <div
                    key={team.team_id}
                    onClick={() => {
                      setSelectedTeamId(team.team_id);
                    }}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all font-mono text-xs flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/15 border-cyan-400/60 shadow-[0_0_20px_rgba(0,240,255,0.2)]'
                        : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-cyan-400">{team.team_id}</span>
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
                            {s.total_score} <span className="text-[10px] text-slate-500">/ 20</span>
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
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-slate-400 hover:text-cyan-300 border border-slate-700 hover:border-cyan-500/40 transition-colors"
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
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md space-y-6">
                {/* Active Team Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                        {activeTeam.team_id}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        {activeTeam.department}
                      </span>
                    </div>
                    <h2 className="text-2xl font-black text-white font-mono mt-1">
                      {activeTeam.team_name}
                    </h2>
                    <p className="text-xs text-cyan-300 font-mono mt-0.5">
                      {activeTeam.problem_id}: {activeTeam.problem_title}
                    </p>
                  </div>

                  {/* Cumulative Score Gauge */}
                  <div className="text-right p-4 rounded-xl bg-slate-950 border border-cyan-500/30 shrink-0">
                    <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      TOTAL ROUND 1 SCORE
                    </div>
                    <div className="text-4xl font-black font-mono text-cyan-300">
                      {totalScore} <span className="text-base text-slate-500 font-normal">/ 20</span>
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
                          SCORE LOCKED & FINALIZED ({activeScore.total_score} / 20)
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          Evaluated by {activeScore.judge_id} on {new Date(activeScore.finalized_at).toLocaleString()}.
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/50 text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)] shrink-0"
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

                {/* Criteria Inputs Grid */}
                <div className="space-y-4">
                  {/* Criterion 1 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          1. Problem Understanding & Biological Relevance
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Comprehension of the biomedical challenge, target disease context, and patient impact.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND1_MAX_SCORES.problem_understanding}
                          step="0.25"
                          value={pu}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setPu(Math.min(ROUND1_MAX_SCORES.problem_understanding, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-cyan-500/40 rounded text-right font-mono font-bold text-cyan-300 text-sm focus:outline-none focus:border-cyan-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND1_MAX_SCORES.problem_understanding}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND1_MAX_SCORES.problem_understanding}
                      step="0.25"
                      value={pu}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setPu(parseFloat(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 2 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          2. Biological Input / Data Selection
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Rigour of datasets chosen (genomic, metabolomic, clinical repositories, UniProt/PDB/NCBI).
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND1_MAX_SCORES.biological_input}
                          step="0.25"
                          value={bi}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setBi(Math.min(ROUND1_MAX_SCORES.biological_input, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-cyan-500/40 rounded text-right font-mono font-bold text-cyan-300 text-sm focus:outline-none focus:border-cyan-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND1_MAX_SCORES.biological_input}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND1_MAX_SCORES.biological_input}
                      step="0.25"
                      value={bi}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setBi(parseFloat(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 3 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          3. Proposed Analysis & Methodology
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Soundness of planned biological analytics, pipeline architecture, and computational biology logic.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND1_MAX_SCORES.methodology}
                          step="0.25"
                          value={me}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setMe(Math.min(ROUND1_MAX_SCORES.methodology, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-cyan-500/40 rounded text-right font-mono font-bold text-cyan-300 text-sm focus:outline-none focus:border-cyan-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND1_MAX_SCORES.methodology}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND1_MAX_SCORES.methodology}
                      step="0.25"
                      value={me}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setMe(parseFloat(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 4 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          4. Initial Biological Insight
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Early deductions, hypothesis strength, biological plausibility, and scientific novelty.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND1_MAX_SCORES.initial_insight}
                          step="0.25"
                          value={ii}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setIi(Math.min(ROUND1_MAX_SCORES.initial_insight, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-cyan-500/40 rounded text-right font-mono font-bold text-cyan-300 text-sm focus:outline-none focus:border-cyan-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND1_MAX_SCORES.initial_insight}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND1_MAX_SCORES.initial_insight}
                      step="0.25"
                      value={ii}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setIi(parseFloat(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 5 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          5. Innovation & Proposed Solution
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Distinctiveness beyond standard textbook methods and inventive application to the problem.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND1_MAX_SCORES.innovation}
                          step="0.25"
                          value={inno}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setInno(Math.min(ROUND1_MAX_SCORES.innovation, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-cyan-500/40 rounded text-right font-mono font-bold text-cyan-300 text-sm focus:outline-none focus:border-cyan-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND1_MAX_SCORES.innovation}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND1_MAX_SCORES.innovation}
                      step="0.25"
                      value={inno}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setInno(parseFloat(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Criterion 6 */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold font-mono text-white">
                          6. Pitch Clarity & Communication
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Slide structure, presentation cadence, Q&A responsiveness, and technical clarity.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max={ROUND1_MAX_SCORES.communication}
                          step="0.25"
                          value={com}
                          disabled={isFinalized && !isEditing}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setCom(Math.min(ROUND1_MAX_SCORES.communication, Math.max(0, val)));
                          }}
                          className="w-16 px-2 py-1 bg-slate-900 border border-cyan-500/40 rounded text-right font-mono font-bold text-cyan-300 text-sm focus:outline-none focus:border-cyan-400 disabled:opacity-75 disabled:bg-slate-950"
                        />
                        <span className="text-xs text-slate-500 font-mono">/ {ROUND1_MAX_SCORES.communication}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={ROUND1_MAX_SCORES.communication}
                      step="0.25"
                      value={com}
                      disabled={isFinalized && !isEditing}
                      onChange={(e) => setCom(parseFloat(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Judge Comments */}
                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-400">
                    Judge Evaluator Comments (Confidential to Jury & Admin):
                  </label>
                  <textarea
                    rows={3}
                    disabled={isFinalized && !isEditing}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Provide constructive biological and methodological feedback for the team..."
                    className="w-full p-3 bg-slate-950 border border-cyan-500/20 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400 disabled:bg-slate-900 disabled:text-slate-500"
                  />
                </div>

                {/* Feedback Notification */}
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

                {/* Action Buttons */}
                {(!isFinalized || isEditing) && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                    <div className="text-xs font-mono text-slate-400">
                      {isFinalized && isEditing ? (
                        <span className="text-amber-400 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5" /> Modifying previously finalized score
                        </span>
                      ) : (
                        <span>Scores calculate cumulative standing in real-time</span>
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
                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs font-mono transition-all shadow-[0_0_20px_rgba(52,211,153,0.3)] disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isFinalized && isEditing ? 'UPDATE & RE-FINALIZE' : 'FINALIZE ROUND 1'}</span>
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
