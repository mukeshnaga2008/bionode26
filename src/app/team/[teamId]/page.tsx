'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Trophy, CheckCircle2, ShieldAlert, Sparkles, Award } from 'lucide-react';
import DnaCanvas from '@/components/DnaCanvas';
import { ROUND1_MAX_SCORES, ROUND2_MAX_SCORES } from '@/lib/types';

export default function IndividualTeamResultPage() {
  const params = useParams();
  const teamId = params.teamId as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!teamId) return;
    fetch(`/api/teams/${encodeURIComponent(teamId)}`)
      .then((res) => res.json())
      .then((result) => {
        if (!result.success) {
          setErrorMsg(result.error || 'Team not found');
        } else {
          setData(result);
        }
      })
      .catch((err) => setErrorMsg(err.message))
      .finally(() => setLoading(false));
  }, [teamId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020914] text-white flex items-center justify-center font-mono text-sm">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
          Loading Team Telemetry...
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="min-h-screen bg-[#020914] text-white flex flex-col items-center justify-center font-mono p-6">
        <h1 className="text-2xl font-bold text-red-400 mb-2">Team Not Found</h1>
        <p className="text-xs text-slate-400 mb-4">{errorMsg}</p>
        <Link href="/teams" className="text-cyan-400 text-xs underline">
          ← Return to Team Directory
        </Link>
      </div>
    );
  }

  const { team, round1, round2, finalResult, eventState } = data;

  return (
    <div className="min-h-screen bg-[#020914]/25 text-[#D9E8F5] relative selection:bg-cyan-400 selection:text-slate-950 flex flex-col justify-between font-sans">
      <DnaCanvas className="opacity-40" speed={0.01} particlesCount={40} />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-cyan-500/15 bg-slate-950/70 backdrop-blur-xl px-6 lg:px-12 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-3">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xl font-bold font-mono tracking-widest text-cyan-300">
            BIONODE ’26
          </span>
        </Link>
        <Link href="/results" className="text-xs font-mono text-slate-400 hover:text-cyan-300 flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> RESULTS CENTER
        </Link>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-4xl mx-auto w-full px-6 py-12 space-y-8 font-mono">
        {/* Team Identity Card */}
        <div className="p-8 rounded-3xl bg-slate-900/80 border border-cyan-500/30 backdrop-blur-2xl shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-cyan-950 border border-cyan-400/40 text-cyan-300 text-xs font-bold">
                  {team.team_id}
                </span>
                <span className="text-xs text-slate-400">{team.department}</span>
              </div>
              <h1 className="text-3xl lg:text-4xl font-black text-white mt-2">
                {team.team_name}
              </h1>
              <p className="text-sm text-cyan-300 mt-1">
                {team.problem_id}: {team.problem_title || 'Unassigned'}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">{team.track}</p>
            </div>

            {finalResult && (finalResult.final_score > 0 || finalResult.round1_score > 0) && (
              <div className="text-right p-4 rounded-2xl bg-slate-950 border border-amber-400/40 shrink-0">
                <div className="text-[10px] text-slate-400 uppercase">CURRENT RANK</div>
                <div className="text-4xl font-black text-amber-300 mt-1">
                  #{finalResult.rank}
                </div>
                <div className="text-xs text-amber-400/80 mt-0.5">
                  Score: {finalResult.final_score} / 100
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Round 1 Breakdown */}
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-lg font-bold text-white">ROUND 1 — PITCH DECK EVALUATION</h2>
              <p className="text-xs text-slate-400">Maximum 20 marks across 6 biological relevance criteria</p>
            </div>
            {round1 ? (
              <div className="text-2xl font-black text-cyan-300">
                {round1.total_score} <span className="text-xs text-slate-500">/ 20</span>
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic">Evaluation In Progress</div>
            )}
          </div>

          {round1 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">1. Problem Understanding & Relevance:</span>
                <span className="font-bold text-cyan-300">{round1.problem_understanding} / 5</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">2. Biological Input / Data Selection:</span>
                <span className="font-bold text-cyan-300">{round1.biological_input} / 4</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">3. Proposed Analysis & Methodology:</span>
                <span className="font-bold text-cyan-300">{round1.methodology} / 4</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">4. Initial Biological Insight:</span>
                <span className="font-bold text-cyan-300">{round1.initial_insight} / 3</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">5. Innovation & Proposed Solution:</span>
                <span className="font-bold text-cyan-300">{round1.innovation} / 2</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">6. Pitch Clarity & Communication:</span>
                <span className="font-bold text-cyan-300">{round1.communication} / 2</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">
              Round 1 evaluation results will be displayed here once officially published by the administration.
            </p>
          )}
        </div>

        {/* Round 2 Breakdown */}
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-teal-500/20 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-lg font-bold text-white">ROUND 2 — PROTOTYPE & SCIENTIFIC DEFENCE</h2>
              <p className="text-xs text-slate-400">Maximum 80 marks across 8 rigorous implementation criteria</p>
            </div>
            {round2 ? (
              <div className="text-2xl font-black text-teal-300">
                {round2.total_score} <span className="text-xs text-slate-500">/ 80</span>
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic">Scores Awaiting Publication</div>
            )}
          </div>

          {round2 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">1. Problem Understanding:</span>
                <span className="font-bold text-teal-300">{round2.problem_understanding} / 5</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">2. Biological Data & Evidence:</span>
                <span className="font-bold text-teal-300">{round2.biological_data} / 10</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">3. Analysis & Interpretation:</span>
                <span className="font-bold text-teal-300">{round2.analysis} / 15</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">4. Insight & Scientific Validity:</span>
                <span className="font-bold text-teal-300">{round2.biological_insight} / 15</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">5. Innovation & Novelty:</span>
                <span className="font-bold text-teal-300">{round2.innovation} / 15</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">6. Solution & Prototype:</span>
                <span className="font-bold text-teal-300">{round2.prototype} / 8</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">7. Impact & Feasibility:</span>
                <span className="font-bold text-teal-300">{round2.impact} / 7</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">8. Presentation & Defence:</span>
                <span className="font-bold text-teal-300">{round2.presentation} / 5</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">
              Round 2 defence scores will be displayed here once officially announced at the grand winner ceremony.
            </p>
          )}
        </div>

        {/* Final Cumulative Score Card */}
        {finalResult && eventState.final_results_published && (
          <div className="p-8 rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/30 border-2 border-amber-400/40 text-center space-y-3">
            <div className="text-xs text-amber-400 uppercase font-bold tracking-widest">
              OFFICIAL CUMULATIVE SCORE (ROUND 1 + ROUND 2)
            </div>
            <div className="text-5xl font-black text-amber-300">
              {finalResult.final_score} <span className="text-2xl text-slate-500">/ 100</span>
            </div>
            <p className="text-xs text-slate-400">
              Ranked <strong className="text-white">#{finalResult.rank}</strong> out of all participating competition teams.
            </p>
          </div>
        )}
      </main>

      <footer className="border-t border-cyan-500/15 bg-slate-950/70 backdrop-blur-md py-6 text-center text-xs font-mono text-slate-500">
        BIONODE ’26 // BIT SATHY BIOTECHNOLOGY
      </footer>
    </div>
  );
}
