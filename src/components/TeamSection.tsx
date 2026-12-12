'use client';

import React from 'react';
import { Users, ExternalLink, Mail, Building2, Globe } from 'lucide-react';
import { EVENT_CONFIG } from '@/lib/config';

export default function TeamSection() {
  const teamMembers = [
    {
      name: 'DR. K. ARUN KUMAR',
      role: 'FACULTY ADVISOR & CHAIR',
      department: 'DEPARTMENT OF BIOINFORMATICS',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      initials: 'AK',
    },
    {
      name: 'S. HARINI',
      role: 'STUDENT LEAD & CONVENER',
      department: 'BIOINFORMATICS & DATA ANALYTICS COMMUNITY',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
      initials: 'SH',
    },
    {
      name: 'R. VISHNU PRASAD',
      role: 'TECHNICAL ARCHITECT',
      department: 'AI & DATA INNOVATION LABS',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
      initials: 'VP',
    },
    {
      name: 'M. KAVITHA',
      role: 'EVENT COORDINATOR',
      department: 'BIOHEALTH RESEARCH CELL',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
      initials: 'MK',
    },
  ];

  return (
    <section id="team" className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden bg-[#020914]">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#00A8FF]/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#031426] border border-[#00A8FF]/30 text-xs font-bold tracking-[0.25em] text-[#39D9FF] uppercase mb-4">
            <Building2 className="w-4 h-4 text-[#F5B84B]" />
            <span>ORGANIZING BODY</span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-mono uppercase glow-cyan">
            MEET THE TEAM
          </h2>

          <div className="mt-4 inline-block text-sm sm:text-base font-extrabold tracking-widest text-[#F5B84B] uppercase font-mono px-4 py-2 rounded-xl bg-[#031426] border border-[#F5B84B]/30">
            {EVENT_CONFIG.community}
          </div>
        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {teamMembers.map((member) => (
            <div
              key={member.name}
              className="group relative rounded-3xl transition-all duration-300 hover:-translate-y-2"
            >
              {/* Border glow */}
              <div className="absolute -inset-0.5 rounded-3xl bg-gradient-to-b from-[#00A8FF]/40 via-[#F5B84B]/20 to-transparent opacity-50 group-hover:opacity-100 transition duration-500 blur-xs" />

              <div className="relative p-6 rounded-3xl bg-[#031426]/90 backdrop-blur-2xl border border-[#00A8FF]/20 group-hover:border-[#F5B84B] shadow-[0_15px_35px_rgba(0,0,0,0.8)] text-center flex flex-col items-center justify-between h-full">
                <div className="w-full">
                  {/* Photo Avatar Frame */}
                  <div className="relative w-28 h-28 mx-auto mb-6 rounded-2xl overflow-hidden p-[2px] bg-gradient-to-tr from-[#00A8FF] via-[#F5B84B] to-[#39D9FF] group-hover:scale-105 transition-transform duration-500 shadow-[0_0_20px_rgba(0,168,255,0.3)]">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-full h-full object-cover rounded-2xl filter contrast-105 group-hover:contrast-110"
                    />
                  </div>

                  <h3 className="text-base font-black tracking-wider text-white font-mono uppercase mb-1">
                    {member.name}
                  </h3>

                  <div className="text-xs font-bold tracking-wider text-[#F5B84B] uppercase mb-2">
                    {member.role}
                  </div>

                  <p className="text-[10px] font-mono text-[#8FA8BA] uppercase tracking-wider">
                    {member.department}
                  </p>
                </div>

                {/* Social Links */}
                <div className="flex items-center gap-3 pt-6 mt-6 border-t border-[#00A8FF]/10">
                  <a
                    href="#"
                    className="p-2 rounded-xl bg-[#020914] border border-[#00A8FF]/20 text-[#8FA8BA] hover:text-[#39D9FF] hover:border-[#00A8FF] transition-all"
                    aria-label="Profile"
                  >
                    <Globe className="w-4 h-4" />
                  </a>
                  <a
                    href={`mailto:${EVENT_CONFIG.contactEmail}`}
                    className="p-2 rounded-xl bg-[#020914] border border-[#00A8FF]/20 text-[#8FA8BA] hover:text-[#F5B84B] hover:border-[#F5B84B] transition-all"
                    aria-label="Email"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                  <a
                    href="#"
                    className="p-2 rounded-xl bg-[#020914] border border-[#00A8FF]/20 text-[#8FA8BA] hover:text-[#39D9FF] hover:border-[#00A8FF] transition-all"
                    aria-label="External Link"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
