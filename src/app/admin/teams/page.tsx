'use client';

import React, { useState, useEffect } from 'react';
import { Users, Search, Plus, ExternalLink, Link2, Lock } from 'lucide-react';
import Link from 'next/link';
import { OFFICIAL_TRACKS } from '@/lib/types';

export default function AdminTeamsPage() {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('ALL');

  // New Team Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<{
    team_name: string;
    department: string;
    track: string;
    leader_name: string;
    leader_email: string;
  }>({
    team_name: '',
    department: 'Biotechnology',
    track: OFFICIAL_TRACKS[0],
    leader_name: '',
    leader_email: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadTeams = async () => {
    try {
      const res = await fetch('/api/teams');
      const data = await res.json();
      if (data.success) {
        setTeams(data.teams || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.team_name || !formData.leader_name || !formData.leader_email) {
      setErrorMsg('Please complete all mandatory fields.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg('');
      const res = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      setModalOpen(false);
      setFormData({
        team_name: '',
        department: 'Biotechnology',
        track: OFFICIAL_TRACKS[0],
        leader_name: '',
        leader_email: '',
      });
      loadTeams();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = teams.filter((t) => {
    const matchesSearch =
      t.team_name.toLowerCase().includes(search.toLowerCase()) ||
      t.team_id.toLowerCase().includes(search.toLowerCase()) ||
      t.registration_id.toLowerCase().includes(search.toLowerCase()) ||
      t.leader_name.toLowerCase().includes(search.toLowerCase()) ||
      t.department.toLowerCase().includes(search.toLowerCase());
    const matchesTrack = selectedTrack === 'ALL' || t.track === selectedTrack;
    return matchesSearch && matchesTrack;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Users className="w-3.5 h-3.5" />
            PARTICIPANT ROSTER
          </div>
          <h1 className="text-2xl font-extrabold font-mono text-white">
            TEAMS DATABASE DIRECTORY
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Currently tracking {teams.length} teams across 5 technical tracks. Supports dynamic scaling for any number of teams.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/mapping"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono transition-colors"
          >
            <Link2 className="w-4 h-4 text-cyan-400" />
            <span>MAPPING TABLE</span>
          </Link>

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)]"
          >
            <Plus className="w-4 h-4" />
            <span>REGISTER NEW TEAM</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-slate-900/60 p-4 rounded-xl border border-cyan-500/20 backdrop-blur-md">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search team ID, name, leader, department, or registration ID..."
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
          {OFFICIAL_TRACKS.map((track) => (
            <option key={track} value={track}>
              {track}
            </option>
          ))}
        </select>
      </div>

      {/* Teams Table */}
      <div className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-950/70 backdrop-blur-xl">
        <div className="grid grid-cols-12 gap-3 px-6 py-3 bg-slate-900/80 border-b border-cyan-500/20 text-[11px] font-mono font-bold text-cyan-300 tracking-wider uppercase">
          <span className="col-span-2">TEAM ID / REG</span>
          <span className="col-span-3">TEAM NAME & DEPT</span>
          <span className="col-span-3">LEADER & CONTACT</span>
          <span className="col-span-2">TRACK</span>
          <span className="col-span-2 text-right">ASSIGNED PROBLEM</span>
        </div>

        <div className="divide-y divide-slate-800/60 text-xs font-mono">
          {filtered.map((team) => (
            <div
              key={team.team_id}
              className="grid grid-cols-12 gap-3 px-6 py-3.5 items-center hover:bg-cyan-500/5 transition-colors"
            >
              <div className="col-span-2">
                <div className="font-bold text-cyan-400">{team.team_id}</div>
                <div className="text-[10px] text-slate-500">{team.registration_id}</div>
              </div>

              <div className="col-span-3">
                <div className="font-bold text-white text-sm truncate">{team.team_name}</div>
                <div className="text-[10px] text-slate-400 truncate">{team.department}</div>
              </div>

              <div className="col-span-3">
                <div className="text-slate-200 truncate">{team.leader_name}</div>
                <div className="text-[10px] text-slate-500 truncate">{team.leader_email}</div>
              </div>

              <div className="col-span-2 text-slate-300 text-[11px] truncate">
                {team.track}
              </div>

              <div className="col-span-2 text-right truncate">
                {team.problem_title ? (
                  <span className="text-cyan-300 text-[11px] font-bold">
                    {team.problem_id}: {team.problem_title}
                  </span>
                ) : (
                  <span className="text-slate-600 text-[11px]">Unassigned</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Team Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <form
            onSubmit={handleCreateTeam}
            className="w-full max-w-md bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 shadow-2xl space-y-4 font-mono text-xs"
          >
            <div className="flex items-center gap-2 text-cyan-400">
              <Plus className="w-5 h-5" />
              <h3 className="text-sm font-bold uppercase">Register New Competition Team</h3>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">Team Name *</label>
              <input
                type="text"
                required
                value={formData.team_name}
                onChange={(e) => setFormData({ ...formData, team_name: e.target.value })}
                placeholder="e.g. BioQuantum AI"
                className="w-full p-2.5 bg-slate-950 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">Department *</label>
              <input
                type="text"
                required
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full p-2.5 bg-slate-950 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">Track *</label>
              <select
                value={formData.track}
                onChange={(e) => setFormData({ ...formData, track: e.target.value })}
                className="w-full p-2.5 bg-slate-950 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              >
                {OFFICIAL_TRACKS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">Team Leader Name *</label>
              <input
                type="text"
                required
                value={formData.leader_name}
                onChange={(e) => setFormData({ ...formData, leader_name: e.target.value })}
                placeholder="Full name"
                className="w-full p-2.5 bg-slate-950 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400">Leader Institutional Email *</label>
              <input
                type="email"
                required
                value={formData.leader_email}
                onChange={(e) => setFormData({ ...formData, leader_email: e.target.value })}
                placeholder="e.g. leader@bitsathy.ac.in"
                className="w-full p-2.5 bg-slate-950 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-red-950/60 border border-red-500/40 text-red-300">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold disabled:opacity-50"
              >
                {submitting ? 'CREATING...' : 'CREATE TEAM'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
