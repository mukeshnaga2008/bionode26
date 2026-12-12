'use client';

import React from 'react';
import { Trophy, Award, Medal, Sparkles, Gift, ShieldCheck } from 'lucide-react';
import { EVENT_CONFIG } from '@/lib/config';

export default function PrizesSection() {
  const prizeCards = [
    {
      title: 'RUNNER UP',
      place: '2ND PLACE',
      amount: EVENT_CONFIG.prizes.runnerUp,
      icon: Medal,
      color: '#00A8FF',
      gradient: 'from-[#00A8FF]/20 to-transparent',
      borderColor: 'border-[#00A8FF]/40',
      perks: ['Runner-Up Trophy', 'Incubation Support', 'Certificate of Excellence', 'Tech Swag Bag'],
      order: 'order-2 md:order-1',
    },
    {
      title: 'GRAND WINNER',
      place: '1ST PLACE',
      amount: EVENT_CONFIG.prizes.grandWinner,
      icon: Trophy,
      color: '#F5B84B',
      gradient: 'from-[#F5B84B]/30 via-[#FFD978]/10 to-transparent',
      borderColor: 'border-[#F5B84B]',
      highlight: true,
      perks: [
        'Grand Winner Trophy',
        'Direct Startup Incubation',
        'Industry Mentorship',
        'Certificate of Distinction',
        'Exclusive Investor Pitching',
      ],
      order: 'order-1 md:order-2',
    },
    {
      title: 'SECOND RUNNER UP',
      place: '3RD PLACE',
      amount: EVENT_CONFIG.prizes.secondRunnerUp,
      icon: Award,
      color: '#39D9FF',
      gradient: 'from-[#39D9FF]/20 to-transparent',
      borderColor: 'border-[#39D9FF]/40',
      perks: ['Second Runner Trophy', 'Mentorship Sessions', 'Certificate of Merit', 'Community Goodies'],
      order: 'order-3 md:order-3',
    },
  ];

  return (
    <section id="prizes" className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-[#F5B84B]/10 rounded-full blur-[200px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#031426] border border-[#F5B84B]/40 text-xs font-bold tracking-[0.25em] text-[#F5B84B] uppercase mb-4">
            <Sparkles className="w-4 h-4 text-[#F5B84B]" />
            <span>TOTAL POOL {EVENT_CONFIG.prizes.totalPool}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-mono uppercase glow-cyan">
            THE NEXT GENERATION OF INNOVATORS
          </h2>

          <p className="mt-6 text-base sm:text-lg text-[#D9E8F5] font-sans">
            Substantial cash awards, incubation opportunities, and professional mentorship for top teams.
          </p>
        </div>

        {/* 3 Futuristic Award Podiums Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end max-w-6xl mx-auto mb-16">
          {prizeCards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`${item.order} group relative rounded-3xl transition-all duration-500 hover:-translate-y-2`}
              >
                {/* Glowing border effect */}
                <div
                  className={`absolute -inset-0.5 rounded-3xl bg-gradient-to-b ${
                    item.highlight
                      ? 'from-[#F5B84B] via-[#FFD978] to-[#00A8FF]'
                      : 'from-[#00A8FF]/40 to-transparent'
                  } opacity-70 group-hover:opacity-100 transition duration-500 blur-xs`}
                />

                {/* Glass Award Surface */}
                <div
                  className={`relative p-8 rounded-3xl bg-[#031426]/90 backdrop-blur-2xl border ${
                    item.borderColor
                  } shadow-[0_20px_40px_rgba(0,0,0,0.9)] flex flex-col justify-between overflow-hidden ${
                    item.highlight ? 'py-12 md:-translate-y-4' : ''
                  }`}
                >
                  {/* Top highlight ribbon */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#F5B84B] to-transparent" />

                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-[10px] font-black tracking-widest text-[#F5B84B] uppercase font-mono px-3 py-1 rounded-full bg-[#020914] border border-[#F5B84B]/30">
                        {item.place}
                      </span>
                      <div className="p-3.5 rounded-2xl bg-[#020914] border border-[#00A8FF]/30 shadow-[0_0_20px_rgba(0,168,255,0.2)]">
                        <Icon className="w-8 h-8" style={{ color: item.color }} />
                      </div>
                    </div>

                    <h3 className="text-xl font-black tracking-wider text-white font-mono uppercase mb-2">
                      {item.title}
                    </h3>

                    <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-[#FFF1B8] to-[#F5B84B] mb-6 glow-gold">
                      {item.amount}
                    </div>

                    <div className="space-y-2.5 pt-4 border-t border-[#00A8FF]/10 mb-6">
                      {item.perks.map((perk) => (
                        <div key={perk} className="flex items-center gap-2.5 text-xs text-[#D9E8F5]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#39D9FF] shrink-0" />
                          <span>{perk}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Special Category Awards Banner */}
        <div className="glass-panel p-6 rounded-2xl border border-[#00A8FF]/30 backdrop-blur-xl bg-[#031426]/70 max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-[#F5B84B]/10 border border-[#F5B84B]/30 text-[#F5B84B]">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-black tracking-wider text-white font-mono uppercase">
                SPECIAL TRACK RECOGNITIONS
              </h4>
              <p className="text-xs text-[#8FA8BA]">
                Additional awards for Best AI Innovation, Best Wet-Lab Insight & Best All-Student Team.
              </p>
            </div>
          </div>
          <span className="text-xs font-bold tracking-widest text-[#F5B84B] uppercase font-mono shrink-0 px-4 py-2 rounded-xl bg-[#020914] border border-[#F5B84B]/30">
            TROPHIES & SWAG
          </span>
        </div>
      </div>
    </section>
  );
}
