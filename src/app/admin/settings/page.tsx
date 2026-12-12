'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Play, RotateCcw, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';
import { PublicationState } from '@/lib/types';

export default function AdminSettingsPage() {
  const [eventState, setEventState] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // State override modal
  const [overrideState, setOverrideState] = useState<PublicationState>('PRE_EVENT');
  const [overrideReason, setOverrideReason] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const fetchState = async () => {
    try {
      const res = await fetch('/api/realtime/state');
      const data = await res.json();
      if (data.success) {
        setEventState(data.state);
        setOverrideState(data.state.publication_state);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  const triggerSimulate = async (action: 'SIMULATE_ROUND1' | 'SIMULATE_ROUND2' | 'RESET_DATABASE') => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await fetch('/api/admin/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, admin_user: 'ADMIN_SIMULATOR' }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      setFeedback(data.message);
      setTimeout(() => setFeedback(''), 4000);
      setConfirmResetOpen(false);
      fetchState();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
          <Settings className="w-3.5 h-3.5" />
          SYSTEM CONFIGURATION
        </div>
        <h1 className="text-2xl font-extrabold font-mono text-white">
          EVENT SETTINGS & REHEARSAL SIMULATOR
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Event lifecycle controls, test rehearsal simulation engines, and database recovery options.
        </p>
      </div>

      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 font-mono text-xs">
          {errorMsg}
        </div>
      )}

      {/* Rehearsal Simulation Tools */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md space-y-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-2 font-bold">
            <Sparkles className="w-4 h-4" />
            LIVE REHEARSAL SIMULATION SUITE
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Simulate realistic judge evaluations across all 45 teams for testing the live projector ceremonies and public ranking engines without manual data entry.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Simulate R1 */}
          <div className="p-5 rounded-xl bg-slate-950 border border-cyan-500/20 flex flex-col justify-between space-y-4">
            <div>
              <h3 className="text-sm font-bold font-mono text-white">
                1. Simulate Round 1 Scoring (45/45 Finalized)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Populates realistic scores (13.0 to 19.5 out of 20) across all 6 criteria for all 45 teams and unlocks the official Round 1 publication button.
              </p>
            </div>
            <button
              onClick={() => triggerSimulate('SIMULATE_ROUND1')}
              disabled={loading}
              className="py-2.5 px-4 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold transition-all disabled:opacity-50 text-left flex items-center justify-between"
            >
              <span>RUN ROUND 1 SIMULATION</span>
              <Play className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Simulate R2 */}
          <div className="p-5 rounded-xl bg-slate-950 border border-cyan-500/20 flex flex-col justify-between space-y-4">
            <div>
              <h3 className="text-sm font-bold font-mono text-white">
                2. Simulate Round 2 & Cumulative Ranking
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Populates realistic Round 2 scores (55.0 to 77.0 out of 80), computes cumulative final scores (/100), and calculates official leaderboard rankings.
              </p>
            </div>
            <button
              onClick={() => triggerSimulate('SIMULATE_ROUND2')}
              disabled={loading}
              className="py-2.5 px-4 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 font-mono text-xs font-bold transition-all disabled:opacity-50 text-left flex items-center justify-between"
            >
              <span>RUN ROUND 2 & FINAL SIMULATION</span>
              <Play className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Reset Database Section */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-red-500/20 backdrop-blur-md space-y-4">
        <div className="flex items-center gap-2 text-red-400">
          <ShieldAlert className="w-5 h-5" />
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider">
            DATABASE PURGE & SEED RESET
          </h2>
        </div>

        <p className="text-xs text-slate-400 font-mono">
          Clears all evaluation scores, final rankings, and audit logs. Restores the database to the clean initial state of 45 competition teams and 10 official problem statements.
        </p>

        {!confirmResetOpen ? (
          <button
            onClick={() => setConfirmResetOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 text-xs font-mono font-bold transition-all"
          >
            RESET TO INITIAL 45 TEAMS SEED
          </button>
        ) : (
          <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 space-y-3">
            <p className="text-xs text-red-200 font-mono font-bold">
              ⚠ ARE YOU SURE? All current scores and evaluations will be erased!
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-mono"
              >
                CANCEL
              </button>
              <button
                onClick={() => triggerSimulate('RESET_DATABASE')}
                disabled={loading}
                className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono transition-colors"
              >
                {loading ? 'RESETTING...' : 'YES, PURGE AND RESET'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
