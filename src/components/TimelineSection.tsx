'use client';

import React from 'react';
import { UserCheck, Users, Lightbulb, Play, Code2, Presentation, ShieldCheck, Trophy, Sparkles } from 'lucide-react';

export default function TimelineSection() {
  const steps = [
    {
      step: '01',
      title: 'REGISTRATION',
      time: 'PHASE 1',
      desc: 'Register online, select hackathon track, and join official Discord community.',
      icon: UserCheck,
    },
    {
      step: '02',
      title: 'TEAM FORMATION',
      desc: 'Form multidisciplinary teams of 1-4 members combining biotech & tech experts.',
      icon: Users,
    },
    {
      step: '03',
      title: 'IDEATION',
      desc: 'Analyze problem statements, conduct literature research, and define architecture.',
      icon: Lightbulb,
    },
    {
      step: '04',
      title: 'HACKATHON',
      desc: 'Official 8-hour live hackathon launch at Biotechnology Seminar Hall.',
      icon: Play,
      highlight: true,
    },
    {
      step: '05',
      title: 'PROTOTYPING',
      desc: 'Rapid code & hardware development with expert mentor guidance sessions.',
      icon: Code2,
    },
    {
      step: '06',
      title: 'PRESENTATION',
      desc: 'Submit project links, pitch decks, and present 3-minute live prototype demos.',
      icon: Presentation,
    },
    {
      step: '07',
      title: 'JUDGING',
      desc: 'Grand panel evaluation across innovation, feasibility, execution, and impact.',
      icon: ShieldCheck,
    },
    {
      step: '08',
      title: 'WINNERS',
      desc: 'Award ceremony declaring Grand Champion, Runners-Up, and ₹1,00,000+ prizes.',
      icon: Trophy,
      highlight: true,
    },
  ];

  return (
    <section id="timeline" className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden">
      {/* Background Volumetric Lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#00A8FF]/10 rounded-full blur-[180px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-24">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#031426] border border-[#00A8FF]/30 text-[11px] font-bold tracking-[0.25em] text-[#39D9FF] uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#F5B84B]" />
            <span>EVENT ROADMAP</span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-mono uppercase glow-cyan">
            HACKATHON JOURNEY
          </h2>

          <p className="mt-6 text-base sm:text-lg text-[#D9E8F5] font-sans">
            Follow the 8 sequential nodes from initial registration to grand finale victory.
          </p>
        </div>

        {/* Desktop Timeline (2 rows of 4 nodes with glowing connecting lines) */}
        <div className="hidden lg:block space-y-12">
          {/* Row 1: Steps 01 to 04 */}
          <div className="relative">
            {/* Glowing horizontal line */}
            <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-gradient-to-r from-[#00A8FF] via-[#F5B84B] to-[#39D9FF] -translate-y-1/2 z-0" />

            <div className="grid grid-cols-4 gap-6 relative z-10">
              {steps.slice(0, 4).map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.step} className="group relative">
                    <div
                      className={`p-6 rounded-2xl bg-[#031426]/90 backdrop-blur-2xl border ${
                        item.highlight ? 'border-[#F5B84B]' : 'border-[#00A8FF]/30'
                      } group-hover:border-[#F5B84B] transition-all duration-300 shadow-[0_10px_25px_rgba(0,0,0,0.8)]`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span
                          className={`text-2xl font-black font-mono tracking-wider ${
                            item.highlight ? 'text-[#F5B84B]' : 'text-[#39D9FF]'
                          }`}
                        >
                          {item.step}
                        </span>
                        <div className="p-2.5 rounded-xl bg-[#020914] border border-[#00A8FF]/20 group-hover:border-[#F5B84B]">
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                      </div>

                      <h3 className="text-base font-black tracking-wider text-white font-mono uppercase mb-2">
                        {item.title}
                      </h3>

                      <p className="text-xs text-[#8FA8BA] leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 2: Steps 05 to 08 */}
          <div className="relative pt-4">
            {/* Glowing horizontal line */}
            <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-gradient-to-r from-[#39D9FF] via-[#00A8FF] to-[#F5B84B] -translate-y-1/2 z-0" />

            <div className="grid grid-cols-4 gap-6 relative z-10">
              {steps.slice(4, 8).map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.step} className="group relative">
                    <div
                      className={`p-6 rounded-2xl bg-[#031426]/90 backdrop-blur-2xl border ${
                        item.highlight ? 'border-[#F5B84B] shadow-[0_0_25px_rgba(245,184,75,0.3)]' : 'border-[#00A8FF]/30'
                      } group-hover:border-[#F5B84B] transition-all duration-300 shadow-[0_10px_25px_rgba(0,0,0,0.8)]`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span
                          className={`text-2xl font-black font-mono tracking-wider ${
                            item.highlight ? 'text-[#F5B84B]' : 'text-[#39D9FF]'
                          }`}
                        >
                          {item.step}
                        </span>
                        <div className="p-2.5 rounded-xl bg-[#020914] border border-[#00A8FF]/20 group-hover:border-[#F5B84B]">
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                      </div>

                      <h3 className="text-base font-black tracking-wider text-white font-mono uppercase mb-2">
                        {item.title}
                      </h3>

                      <p className="text-xs text-[#8FA8BA] leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile Vertical Timeline */}
        <div className="lg:hidden relative pl-6 space-y-8">
          <div className="absolute top-0 bottom-0 left-[19px] w-[2px] bg-gradient-to-b from-[#00A8FF] via-[#F5B84B] to-[#00A8FF]" />

          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="relative flex items-start gap-4">
                <div className="relative z-10 -ml-[25px] p-2.5 rounded-full bg-[#020914] border-2 border-[#00A8FF] text-[#F5B84B] shrink-0 shadow-[0_0_10px_rgba(0,168,255,0.5)]">
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 p-5 rounded-2xl bg-[#031426]/90 backdrop-blur-xl border border-[#00A8FF]/30">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-black font-mono text-[#F5B84B]">{item.step}</span>
                    <h3 className="text-sm font-black tracking-wider text-white font-mono uppercase">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs text-[#8FA8BA] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
