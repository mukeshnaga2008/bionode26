'use client';

import React from 'react';
import { Users, User, UserPlus, Share2 } from 'lucide-react';

interface TeamFormationProps {
  onOpenRegister: () => void;
}

export default function TeamFormationSection({ onOpenRegister }: TeamFormationProps) {
  return (
    <section id="team" className="relative py-24 px-4 sm:px-6 lg:px-8 z-10 bg-[#0a1128]/40">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0ddfba]/10 border border-[#0ddfba]/30 text-xs font-mono text-[#0ddfba] uppercase mb-3">
            <Users className="w-3.5 h-3.5" />
            <span>04 // COLLABORATION MATRIX</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight font-mono glow-teal">
            BUILD YOUR TEAM
          </h2>
          <p className="text-xl font-bold tracking-widest text-[#00f0ff] font-mono mt-2">
            1–3 PARTICIPANTS PER TEAM
          </p>
        </div>

        {/* Visual Node Matrix Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {/* Option 1: Solo */}
          <div className="glass-panel p-8 rounded-3xl border border-[#00f0ff]/20 text-center relative group hover:border-[#00f0ff] transition-colors">
            <div className="w-16 h-16 rounded-full bg-[#00f0ff]/10 border border-[#00f0ff]/40 flex items-center justify-center text-[#00f0ff] mx-auto mb-6 group-hover:scale-110 transition-transform">
              <User className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white uppercase font-mono mb-2">SOLO INNOVATOR</h3>
            <p className="text-xs font-mono text-[#00f0ff] uppercase tracking-wider mb-4">1 Participant</p>
            <p className="text-slate-300 text-sm">
              Register individually as Team Leader and take on the hackathon challenge solo.
            </p>
          </div>

          {/* Option 2: Duo */}
          <div className="glass-panel p-8 rounded-3xl border border-[#0ddfba]/20 text-center relative group hover:border-[#0ddfba] transition-colors">
            <div className="w-16 h-16 rounded-full bg-[#0ddfba]/10 border border-[#0ddfba]/40 flex items-center justify-center text-[#0ddfba] mx-auto mb-6 group-hover:scale-110 transition-transform">
              <UserPlus className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white uppercase font-mono mb-2">DUO COLLABORATORS</h3>
            <p className="text-xs font-mono text-[#0ddfba] uppercase tracking-wider mb-4">2 Participants</p>
            <p className="text-slate-300 text-sm">
              Team Leader + 1 Team Member combining cross-disciplinary skill sets.
            </p>
          </div>

          {/* Option 3: Trio Team */}
          <div className="glass-panel p-8 rounded-3xl border border-[#e6c875]/20 text-center relative group hover:border-[#e6c875] transition-colors">
            <div className="w-16 h-16 rounded-full bg-[#e6c875]/10 border border-[#e6c875]/40 flex items-center justify-center text-[#e6c875] mx-auto mb-6 group-hover:scale-110 transition-transform">
              <Users className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white uppercase font-mono mb-2">TRIO TEAM ENGINE</h3>
            <p className="text-xs font-mono text-[#e6c875] uppercase tracking-wider mb-4">3 Participants (Max)</p>
            <p className="text-slate-300 text-sm">
              Maximum allowed team capacity: Team Leader + 2 Team Members.
            </p>
          </div>
        </div>

        {/* Connected Node Architecture Visualizer */}
        <div className="glass-panel p-8 rounded-3xl border border-[#00f0ff]/30 text-center relative overflow-hidden">
          <h4 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-6">
            CONNECTED NODE TOPOLOGY • CROSS-DEPARTMENT PERMITTED
          </h4>

          <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 relative my-6">
            {/* Node 1 */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-[#00f0ff]/15 border-2 border-[#00f0ff] flex items-center justify-center text-[#00f0ff] font-mono font-bold shadow-lg shadow-[#00f0ff]/20">
                NODE 01
              </div>
              <span className="text-xs font-bold text-white mt-2">TEAM LEADER</span>
              <span className="text-[10px] text-slate-400 font-mono">Primary Contact</span>
            </div>

            <div className="hidden md:flex items-center text-[#00f0ff]">
              <Share2 className="w-6 h-6 animate-pulse" />
              <div className="w-16 h-0.5 bg-gradient-to-r from-[#00f0ff] to-[#0ddfba]" />
            </div>

            {/* Node 2 */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-[#0ddfba]/15 border-2 border-[#0ddfba] flex items-center justify-center text-[#0ddfba] font-mono font-bold shadow-lg shadow-[#0ddfba]/20">
                NODE 02
              </div>
              <span className="text-xs font-bold text-white mt-2">MEMBER 1</span>
              <span className="text-[10px] text-slate-400 font-mono">Any Department</span>
            </div>

            <div className="hidden md:flex items-center text-[#0ddfba]">
              <Share2 className="w-6 h-6 animate-pulse" />
              <div className="w-16 h-0.5 bg-gradient-to-r from-[#0ddfba] to-[#e6c875]" />
            </div>

            {/* Node 3 */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-[#e6c875]/15 border-2 border-[#e6c875] flex items-center justify-center text-[#e6c875] font-mono font-bold shadow-lg shadow-[#e6c875]/20">
                NODE 03
              </div>
              <span className="text-xs font-bold text-white mt-2">MEMBER 2</span>
              <span className="text-[10px] text-slate-400 font-mono">Optional</span>
            </div>
          </div>

          <p className="text-slate-300 text-sm max-w-2xl mx-auto mt-6">
            Participants may register individually or form a team of up to three participants. Teams are encouraged to include students from different academic departments to build interdisciplinary solutions.
          </p>

          <button
            onClick={onOpenRegister}
            className="btn-luminous-cyan px-8 py-3.5 rounded-xl text-xs font-bold tracking-widest uppercase mt-8 inline-block cursor-pointer"
          >
            START TEAM REGISTRATION NOW
          </button>
        </div>
      </div>
    </section>
  );
}
