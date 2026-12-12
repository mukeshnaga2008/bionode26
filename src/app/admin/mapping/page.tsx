'use client';

import React, { useState, useEffect } from 'react';
import { Link2, Lock, Unlock, Search, AlertCircle, CheckCircle2 } from 'lucide-react';
import { OFFICIAL_PROBLEMS } from '@/lib/types';

export default function ProblemMappingPage() {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('ALL');

  // Modal for modifying locked assignment
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTeam, setActiveTeam] = useState<any>(null);
  const [targetProblem, setTargetProblem] = useState('');
  const [reason, setReason] = useState('');
  const [actionType, setActionType] = useState<'REASSIGN' | 'LOCK' | 'UNLOCK'>('REASSIGN');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    try {
      const res = await fetch('/api/teams');
      const data = await res.json();
      if (data.success) {
        setTeams(data.teams);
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

  const handleSelectProblem = (team: any, problem_id: string) => {
    if (team.assignment_locked) {
      setActiveTeam(team);
      setTargetProblem(problem_id);
      setActionType('REASSIGN');
      setReason('');
      setErrorMsg('');
      setModalOpen(true);
      return;
    }

    // Unlocked assignment: assign directly
    executeAssign(team.team_id, problem_id, 'Direct assignment by admin');
  };

  const handleToggleLock = (team: any) => {
    setActiveTeam(team);
    setActionType(team.assignment_locked ? 'UNLOCK' : 'LOCK');
    setReason('');
    setErrorMsg('');
    setModalOpen(true);
  };

  const executeAssign = async (team_id: string, problem_id: string, adminReason: string) => {
    try {
      setSubmitting(true);
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          team_id,
          problem_id,
          assigned_by: 'ADMIN',
          reason: adminReason,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error);
      }
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const executeLockAction = async () => {
    if (!reason || reason.trim().length < 5) {
      setErrorMsg('A detailed reason (minimum 5 characters) is required for this action.');
      return;
    }

    try {
      setSubmitting(true);
      if (actionType === 'REASSIGN') {
        await executeAssign(activeTeam.team_id, targetProblem, reason);
      } else {
        const res = await fetch('/api/assignments', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            team_id: activeTeam.team_id,
            action: actionType,
            assigned_by: 'ADMIN',
            reason,
          }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        setModalOpen(false);
        loadData();
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = teams.filter((t) => {
    const matchSearch =
      t.team_name.toLowerCase().includes(search.toLowerCase()) ||
      t.team_id.toLowerCase().includes(search.toLowerCase()) ||
      t.registration_id.toLowerCase().includes(search.toLowerCase()) ||
      t.department.toLowerCase().includes(search.toLowerCase());
    const matchTrack = selectedTrack === 'ALL' || t.track === selectedTrack;
    return matchSearch && matchTrack;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Link2 className="w-3.5 h-3.5" />
            BIONODE ’26 ALLOCATION ENGINE
          </div>
          <h1 className="text-2xl font-extrabold font-mono text-white">
            PROBLEM STATEMENT MAPPING
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Map competition teams to one of the 10 official problem statements. Lock assignments to safeguard against silent alterations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs font-mono px-3 py-1.5 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-300">
            {teams.filter((t) => t.assignment_locked).length} / {teams.length} LOCKED
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-slate-900/60 p-4 rounded-xl border border-cyan-500/20 backdrop-blur-md">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search team ID, name, department, or registration ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-cyan-500/20 rounded-lg text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <select
          value={selectedTrack}
          onChange={(e) => setSelectedTrack(e.target.value)}
          className="bg-slate-950 border border-cyan-500/20 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400"
        >
          <option value="ALL">All Tracks (5 Tracks)</option>
          <option value="Digital Health & Medication Safety">Digital Health & Medication Safety</option>
          <option value="Infectious Disease & Molecular Surveillance">Infectious Disease & Molecular Surveillance</option>
          <option value="Genomic Diagnostics & Bio-Forensics">Genomic Diagnostics & Bio-Forensics</option>
          <option value="Precision Biology & Genomic Intelligence">Precision Biology & Genomic Intelligence</option>
          <option value="Drug Discovery & Pharmaceutical Intelligence">Drug Discovery & Pharmaceutical Intelligence</option>
        </select>
      </div>

      {/* Teams Mapping Table */}
      <div className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-950/70 backdrop-blur-xl">
        <div className="grid grid-cols-12 gap-3 px-6 py-3 bg-slate-900/80 border-b border-cyan-500/20 text-[11px] font-mono font-bold text-cyan-300 tracking-wider uppercase">
          <span className="col-span-2">TEAM ID / REG</span>
          <span className="col-span-3">TEAM NAME & DEPT</span>
          <span className="col-span-2">TRACK</span>
          <span className="col-span-3">ASSIGNED PROBLEM</span>
          <span className="col-span-2 text-right">LOCK STATUS</span>
        </div>

        <div className="divide-y divide-slate-800/60 text-xs font-mono">
          {filtered.map((team) => {
            const isLocked = Boolean(team.assignment_locked);
            return (
              <div
                key={team.team_id}
                className="grid grid-cols-12 gap-3 px-6 py-3.5 items-center hover:bg-cyan-500/5 transition-colors"
              >
                {/* Team ID & Reg */}
                <div className="col-span-2">
                  <div className="font-bold text-cyan-400">{team.team_id}</div>
                  <div className="text-[10px] text-slate-500">{team.registration_id}</div>
                </div>

                {/* Team Name & Dept */}
                <div className="col-span-3">
                  <div className="font-bold text-white text-sm truncate">{team.team_name}</div>
                  <div className="text-[10px] text-slate-400 truncate">{team.department}</div>
                </div>

                {/* Track */}
                <div className="col-span-2 text-slate-300 text-[11px] truncate">
                  {team.track}
                </div>

                {/* Assigned Problem Dropdown */}
                <div className="col-span-3">
                  <select
                    value={team.problem_id || ''}
                    disabled={isLocked}
                    onChange={(e) => handleSelectProblem(team, e.target.value)}
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors ${
                      isLocked
                        ? 'bg-slate-900/80 border-slate-700 text-slate-400 cursor-not-allowed'
                        : 'bg-slate-950 border-cyan-500/30 text-cyan-200 focus:border-cyan-400 focus:outline-none'
                    }`}
                  >
                    <option value="">-- Select Problem Statement --</option>
                    {OFFICIAL_PROBLEMS.map((p) => (
                      <option key={p.problem_id} value={p.problem_id}>
                        {p.problem_id}: {p.problem_title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Lock Status & Toggle */}
                <div className="col-span-2 flex items-center justify-end gap-2">
                  {isLocked ? (
                    <button
                      onClick={() => handleToggleLock(team)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[11px] font-bold hover:bg-amber-500/25 transition-all"
                      title="Locked. Click to unlock with administrative justification."
                    >
                      <Lock className="w-3 h-3" />
                      <span>LOCKED</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleToggleLock(team)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400 text-slate-400 hover:text-cyan-300 text-[11px] transition-all"
                      title="Unlocked. Click to lock assignment."
                    >
                      <Unlock className="w-3 h-3" />
                      <span>LOCK</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lock / Reassign Audit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-amber-400">
              <AlertCircle className="w-5 h-5" />
              <h3 className="text-base font-bold font-mono uppercase">
                {actionType === 'REASSIGN'
                  ? '🔒 Reassign Locked Problem'
                  : actionType === 'LOCK'
                  ? '🔒 Lock Problem Mapping'
                  : '🔓 Unlock Problem Mapping'}
              </h3>
            </div>

            <p className="text-xs text-slate-300 font-mono">
              Team: <span className="text-white font-bold">{activeTeam?.team_name}</span> ({activeTeam?.team_id})
            </p>

            {actionType === 'REASSIGN' && (
              <p className="text-xs text-cyan-300 font-mono">
                New Target: {targetProblem} (
                {OFFICIAL_PROBLEMS.find((p) => p.problem_id === targetProblem)?.problem_title})
              </p>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-slate-400">
                Administrative Justification <span className="text-amber-400">*</span>
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="State the scientific or administrative rationale for this modification..."
                rows={3}
                className="w-full p-3 bg-slate-950 border border-cyan-500/30 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
              />
              <p className="text-[10px] text-slate-500 font-mono">
                Mandatory minimum 5 characters. This reason is permanently recorded in the immutable audit trail.
              </p>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-mono">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-mono hover:bg-slate-700 transition-colors"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={executeLockAction}
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono transition-colors shadow-lg disabled:opacity-50"
              >
                {submitting ? 'RECORDING...' : 'CONFIRM & AUDIT'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
