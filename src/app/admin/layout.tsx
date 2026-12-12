'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  FileSpreadsheet,
  Link2,
  CheckCircle2,
  Award,
  Tv,
  FileText,
  Download,
  Settings,
  ShieldAlert,
  ExternalLink,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PublicationState } from '@/lib/types';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [eventState, setEventState] = useState<any>(null);

  const fetchState = async () => {
    try {
      const res = await fetch('/api/realtime/state');
      const data = await res.json();
      if (data.success) {
        setEventState(data.state);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 5000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { label: 'Overview', href: '/admin', icon: LayoutDashboard },
    { label: 'Teams', href: '/admin/teams', icon: Users },
    { label: 'Problem Mapping', href: '/admin/mapping', icon: Link2 },
    { label: 'Round 1 Evaluation', href: '/admin/round1', icon: CheckCircle2 },
    { label: 'Round 2 Evaluation', href: '/admin/round2', icon: CheckCircle2 },
    { label: 'Results Control', href: '/admin/results', icon: Award },
    { label: 'Live Display Control', href: '/admin/display-control', icon: Tv },
    { label: 'Audit Trail', href: '/admin/audit', icon: FileText },
    { label: 'Import / Export', href: '/admin/import-export', icon: Download },
    { label: 'Settings & Simulation', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#050811] text-[#f0f6ff] flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-cyan-500/15 bg-slate-950/80 backdrop-blur-xl flex flex-col justify-between shrink-0 sticky top-0 h-screen">
        <div>
          {/* Logo & Branding */}
          <div className="p-6 border-b border-cyan-500/15">
            <Link href="/admin" className="block">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-xl font-bold font-mono tracking-widest text-cyan-300">
                  BIONODE ’26
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase mt-1">
                EVENT CONTROL CENTER
              </p>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-mono tracking-wide transition-all ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(0,240,255,0.15)]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Status & Projector Launch */}
        <div className="p-4 border-t border-cyan-500/15 bg-slate-900/40">
          <div className="mb-3 px-3 py-2 rounded-lg bg-slate-950 border border-cyan-500/20 text-xs font-mono">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest">STATE</div>
            <div className="text-cyan-300 font-bold mt-0.5 truncate">
              {eventState?.publication_state || 'LOADING...'}
            </div>
          </div>

          <a
            href="/display"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 text-xs font-mono tracking-wider transition-all"
          >
            <Tv className="w-4 h-4 text-cyan-400" />
            <span>OPEN PROJECTOR</span>
            <ExternalLink className="w-3 h-3 text-slate-400 ml-auto" />
          </a>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Command Bar */}
        <header className="h-16 border-b border-cyan-500/15 bg-slate-950/40 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-4 font-mono text-xs">
            <span className="text-slate-400">BIT SATHY</span>
            <span className="text-slate-600">/</span>
            <span className="text-slate-400">BIOTECHNOLOGY</span>
            <span className="text-slate-600">/</span>
            <span className="text-cyan-300 font-bold">ADMINISTRATOR COMMAND</span>
          </div>

          <div className="flex items-center space-x-4">
            {eventState?.emergency_active ? (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold animate-pulse">
                <ShieldAlert className="w-3.5 h-3.5" />
                EMERGENCY DISPLAY ACTIVE
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                SYSTEM LIVE
              </span>
            )}

            <Link
              href="/"
              className="text-xs font-mono text-slate-400 hover:text-cyan-300 transition-colors"
            >
              PUBLIC PORTAL
            </Link>
            <Link
              href="/judge/round1"
              className="text-xs font-mono px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-500/20 text-cyan-300 transition-colors"
            >
              JUDGE SCORING
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
