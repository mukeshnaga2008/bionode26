'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Download, Search, RefreshCw, Filter } from 'lucide-react';
import { AuditLogRecord } from '@/lib/types';

export default function AuditTrailPage() {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedAction, setSelectedAction] = useState('ALL');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/audit?limit=250');
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const actionTypes = Array.from(new Set(logs.map((l) => l.action)));

  const filtered = logs.filter((l) => {
    const matchesSearch =
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.user_id.toLowerCase().includes(search.toLowerCase()) ||
      l.entity_id.toLowerCase().includes(search.toLowerCase()) ||
      (l.reason && l.reason.toLowerCase().includes(search.toLowerCase())) ||
      (l.new_value && l.new_value.toLowerCase().includes(search.toLowerCase()));

    const matchesAction = selectedAction === 'ALL' || l.action === selectedAction;
    return matchesSearch && matchesAction;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <FileText className="w-3.5 h-3.5" />
            TRANSPARENCY & INTEGRITY REPOSITORY
          </div>
          <h1 className="text-2xl font-extrabold font-mono text-white">
            EVENT AUDIT TRAIL LOG
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Immutable log of every scoring, problem assignment, lock, and publication action across BIONODE ’26.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchLogs}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>REFRESH</span>
          </button>

          <a
            href="/api/admin/export?type=audit"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]"
          >
            <Download className="w-4 h-4" />
            <span>EXPORT AUDIT XLSX</span>
          </a>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-slate-900/60 p-4 rounded-xl border border-cyan-500/20 backdrop-blur-md">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search action, user, entity ID, or rationale..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-cyan-500/20 rounded-lg text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <select
          value={selectedAction}
          onChange={(e) => setSelectedAction(e.target.value)}
          className="bg-slate-950 border border-cyan-500/20 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400"
        >
          <option value="ALL">All Actions ({actionTypes.length} Types)</option>
          {actionTypes.map((action) => (
            <option key={action} value={action}>
              {action}
            </option>
          ))}
        </select>
      </div>

      {/* Audit Log Table */}
      <div className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-950/70 backdrop-blur-xl">
        <div className="grid grid-cols-12 gap-3 px-6 py-3 bg-slate-900/80 border-b border-cyan-500/20 text-[11px] font-mono font-bold text-cyan-300 tracking-wider uppercase">
          <span className="col-span-2">TIMESTAMP</span>
          <span className="col-span-2">USER / ROLE</span>
          <span className="col-span-3">ACTION & ENTITY</span>
          <span className="col-span-2">OLD → NEW VALUE</span>
          <span className="col-span-3">JUSTIFICATION / REASON</span>
        </div>

        <div className="divide-y divide-slate-800/60 text-xs font-mono">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs font-mono">
              No audit logs matched your query.
            </div>
          ) : (
            filtered.map((log) => (
              <div
                key={log.id}
                className="grid grid-cols-12 gap-3 px-6 py-3.5 items-center hover:bg-cyan-500/5 transition-colors"
              >
                {/* Timestamp */}
                <div className="col-span-2 text-slate-400 text-[11px]">
                  <div>{new Date(log.timestamp).toLocaleDateString()}</div>
                  <div className="text-cyan-400 font-bold">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                </div>

                {/* User */}
                <div className="col-span-2">
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200 font-bold text-[11px]">
                    {log.user_id}
                  </span>
                </div>

                {/* Action & Entity */}
                <div className="col-span-3">
                  <div className="font-bold text-cyan-300 truncate">{log.action}</div>
                  <div className="text-[10px] text-slate-500 truncate">
                    {log.entity_type}: <span className="text-slate-400">{log.entity_id}</span>
                  </div>
                </div>

                {/* Values */}
                <div className="col-span-2 text-[11px] truncate">
                  {log.old_value && (
                    <span className="text-slate-500 line-through mr-1.5">{log.old_value}</span>
                  )}
                  <span className="text-emerald-400 font-bold">{log.new_value || '--'}</span>
                </div>

                {/* Reason */}
                <div className="col-span-3 text-slate-300 text-[11px] italic truncate">
                  {log.reason ? `“${log.reason}”` : <span className="text-slate-600 not-italic">--</span>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
