'use client';

import React from 'react';
import { Dna, HeartPulse, Cpu, Sparkles, ShieldCheck } from 'lucide-react';

export default function AboutSection() {
  const pillars = [
    {
      title: 'BIOLOGY',
      subtitle: 'Molecular science • Biotechnology • Life Sciences',
      icon: Dna,
      color: '#39D9FF',
      gradient: 'from-[#00A8FF]/20 to-[#39D9FF]/5',
      borderColor: 'border-[#00A8FF]/40',
      description:
        'Harness cellular mechanics, genomic datasets, synthetic biology, and molecular structures to unlock revolutionary bio-health breakthroughs.',
      tags: ['GENOMICS', 'SYNTHETIC BIO', 'PROTEOMICS', 'CRISPR DATA'],
    },
    {
      title: 'HEALTH',
      subtitle: 'Healthcare • Diagnostics • Wellness • MedTech',
      icon: HeartPulse,
      color: '#F5B84B',
      gradient: 'from-[#F5B84B]/20 to-[#FFD978]/5',
      borderColor: 'border-[#F5B84B]/40',
      description:
        'Engineer non-invasive diagnostic models, smart medtech devices, remote clinical systems, and personalized healthcare frameworks.',
      tags: ['MEDTECH', 'DIAGNOSTICS', 'PATIENT CARE', 'SMART MONITORING'],
    },
    {
      title: 'DIGITAL',
      subtitle: 'AI • Data Science • Software • Digital Innovation',
      icon: Cpu,
      color: '#008CFF',
      gradient: 'from-[#008CFF]/20 to-[#00A8FF]/5',
      borderColor: 'border-[#008CFF]/40',
      description:
        'Deploy deep learning, predictive data analytics, cloud architecture, and computer vision to solve complex medical puzzles.',
      tags: ['AI / ML', 'BIOINFORMATICS', 'BIG DATA', 'COMPUTER VISION'],
    },
  ];

  return (
    <section id="about" className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden">
      {/* Background Volumetric Ambient Lighting */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#00A8FF]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#F5B84B]/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#031426] border border-[#00A8FF]/30 text-[11px] font-bold tracking-[0.25em] text-[#39D9FF] uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#F5B84B]" />
            <span>EXCELLENCE IN BIO-HEALTH & AI</span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-mono uppercase glow-cyan">
            THE NEXT NODE OF INNOVATION
          </h2>

          <p className="mt-6 text-base sm:text-lg text-[#D9E8F5] leading-relaxed font-sans">
            <strong className="text-white">BIONODE’26</strong> is a Biohealth & Digital Innovation hackathon bringing together
            biotechnology, healthcare, artificial intelligence, data science and digital innovation to transform real-world
            healthcare challenges into impactful solutions.
          </p>
        </div>

        {/* 3 Premium Glass Pillar Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className={`group relative rounded-3xl transition-all duration-500 hover:-translate-y-2`}
              >
                {/* Glowing Outer Border Effect */}
                <div
                  className="absolute -inset-0.5 rounded-3xl bg-gradient-to-b from-[#00A8FF]/40 via-[#F5B84B]/20 to-transparent opacity-50 group-hover:opacity-100 transition duration-500 blur-xs"
                />

                {/* Glass Surface Card Container */}
                <div className="relative h-full p-8 rounded-3xl bg-[#031426]/75 backdrop-blur-2xl border border-[#00A8FF]/20 group-hover:border-[#F5B84B]/60 shadow-[0_15px_35px_rgba(0,0,0,0.7)] flex flex-col justify-between overflow-hidden">
                  {/* Atmospheric background glow */}
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${pillar.gradient} rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none`} />

                  <div>
                    {/* Header Icon + Node Badge */}
                    <div className="flex items-center justify-between mb-8">
                      <div className="p-4 rounded-2xl bg-[#020914] border border-[#00A8FF]/30 group-hover:border-[#F5B84B] transition-colors duration-300 shadow-[0_0_20px_rgba(0,168,255,0.2)]">
                        <Icon className="w-8 h-8" style={{ color: pillar.color }} />
                      </div>
                      <span className="text-[10px] font-black tracking-widest text-[#8FA8BA] uppercase font-mono px-3 py-1 rounded-full bg-[#020914]/80 border border-slate-800">
                        PILLAR NODE
                      </span>
                    </div>

                    {/* Title & Subtitle */}
                    <h3 className="text-2xl font-black tracking-wider text-white font-mono uppercase mb-2">
                      {pillar.title}
                    </h3>
                    <p className="text-xs font-bold tracking-wider text-[#F5B84B] uppercase mb-4">
                      {pillar.subtitle}
                    </p>

                    <p className="text-sm text-[#8FA8BA] leading-relaxed mb-6">
                      {pillar.description}
                    </p>
                  </div>

                  {/* Feature Tags */}
                  <div className="flex flex-wrap gap-2 pt-4 border-t border-[#00A8FF]/10">
                    {pillar.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[9px] font-bold tracking-wider text-[#D9E8F5] px-2.5 py-1 rounded-md bg-[#020914]/90 border border-[#00A8FF]/20"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
