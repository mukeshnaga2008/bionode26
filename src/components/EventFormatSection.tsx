'use client';

import React from 'react';
import { Clock, Zap, Award, CheckCircle2 } from 'lucide-react';
import { EVENT_CONFIG } from '@/lib/config';

export default function EventFormatSection() {
  const schedule = [
    {
      time: '01 HR',
      title: 'INAUGURATION & KEYNOTE',
      subtitle: '08:30 AM – 09:30 AM',
      description:
        'Official welcome, orientation by BioInformatics leaders, release of problem statements, and mentor introductions.',
      icon: Clock,
      color: '#39D9FF',
    },
    {
      time: '06 HRS',
      title: 'ACTIVE HACKATHON BUILD',
      subtitle: '09:30 AM – 03:30 PM',
      description:
        'Non-stop coding, dataset processing, algorithm training, hardware assembly, and live technical mentorship checkpoints.',
      icon: Zap,
      color: '#F5B84B',
      highlight: true,
    },
    {
      time: '01 HR',
      title: 'PRESENTATION & WINNERS',
      subtitle: '03:30 PM – 04:30 PM',
      description:
        'Final prototype pitch presentations, live judge scoring, feedback sessions, and grand prize distribution ceremony.',
      icon: Award,
      color: '#00A8FF',
    },
  ];

  const rules = [
    'Team size: 1 to 4 members allowed per entry.',
    'All code & prototypes must be built during the 8-hour window.',
    'Use of open-source frameworks, APIs, and AI models permitted.',
    'Submissions must include working GitHub repository & video demo.',
  ];

  return (
    <section id="format" className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden bg-[#020914]">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[#00A8FF]/10 rounded-full blur-[200px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-4xl mx-auto mb-16 sm:mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#031426] border border-[#F5B84B]/40 text-xs font-bold tracking-[0.25em] text-[#F5B84B] uppercase mb-6">
            <Clock className="w-4 h-4" />
            <span>HACKATHON STRUCTURE</span>
          </div>

          {/* Massive Number Title Inspired by Artwork Frame */}
          <div className="relative mb-4">
            <h2 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-[#D9E8F5] to-[#00A8FF] font-mono uppercase leading-none drop-shadow-[0_0_35px_rgba(0,168,255,0.4)]">
              08 HOURS
            </h2>
            <div className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-widest text-[#F5B84B] font-mono uppercase glow-gold mt-2">
              OF INNOVATION
            </div>
          </div>

          <p className="mt-4 text-base sm:text-lg text-[#D9E8F5] font-sans max-w-2xl mx-auto">
            An intensive high-octane 8-hour biohealth hackathon sprint engineered for maximum output and breakthroughs.
          </p>
        </div>

        {/* 3 Main Schedule Breakdown Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {schedule.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`group relative rounded-3xl transition-all duration-300 hover:-translate-y-2`}
              >
                {/* Border glow */}
                <div
                  className={`absolute -inset-0.5 rounded-3xl bg-gradient-to-b ${
                    item.highlight ? 'from-[#F5B84B] via-[#00A8FF] to-transparent' : 'from-[#00A8FF]/40 to-transparent'
                  } opacity-60 group-hover:opacity-100 transition duration-500 blur-xs`}
                />

                <div className="relative h-full p-8 rounded-3xl bg-[#031426]/90 backdrop-blur-2xl border border-[#00A8FF]/20 group-hover:border-[#F5B84B] shadow-[0_15px_35px_rgba(0,0,0,0.8)] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-white glow-cyan">
                        {item.time}
                      </span>
                      <div className="p-3 rounded-2xl bg-[#020914] border border-[#00A8FF]/30">
                        <Icon className="w-6 h-6" style={{ color: item.color }} />
                      </div>
                    </div>

                    <span className="text-[10px] font-bold tracking-widest text-[#F5B84B] uppercase font-mono">
                      {item.subtitle}
                    </span>

                    <h3 className="text-lg font-black tracking-wider text-white font-mono uppercase mt-1 mb-3">
                      {item.title}
                    </h3>

                    <p className="text-xs text-[#8FA8BA] leading-relaxed">{item.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Hackathon Rules Pill Box */}
        <div className="glass-panel p-8 rounded-3xl border border-[#00A8FF]/30 shadow-2xl backdrop-blur-xl bg-[#031426]/70 max-w-4xl mx-auto">
          <h4 className="text-sm font-black tracking-widest text-[#F5B84B] font-mono uppercase mb-4 text-center">
            CORE HACKATHON GUIDELINES
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {rules.map((rule, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-[#020914]/70 border border-[#00A8FF]/10">
                <CheckCircle2 className="w-4 h-4 text-[#39D9FF] shrink-0 mt-0.5" />
                <span className="text-xs text-[#D9E8F5] leading-snug">{rule}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
