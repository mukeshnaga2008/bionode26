'use client';

import React from 'react';
import { Target, Compass, ArrowRight, Dna, Database, Brain, Sparkles } from 'lucide-react';

export default function MissionVisionSection() {
  return (
    <section id="mission-vision" className="relative py-24 px-4 sm:px-6 lg:px-8 z-10 bg-[#0a1128]/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00f0ff]/10 border border-[#00f0ff]/30 text-xs font-mono text-[#00f0ff] uppercase mb-3">
            <Target className="w-3.5 h-3.5" />
            <span>02 // PURPOSE & DESTINATION</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight font-mono glow-teal">
            MISSION & VISION
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-xl mx-auto">
            Architecting the future of computational biotechnology and health innovation.
          </p>
        </div>

        {/* Mission and Vision Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Mission Card */}
          <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-[#00f0ff]/30 relative group hover:border-[#00f0ff] transition-colors">
            <div className="w-14 h-14 rounded-2xl bg-[#00f0ff]/10 border border-[#00f0ff]/40 flex items-center justify-center text-[#00f0ff] mb-6 group-hover:scale-110 transition-transform">
              <Target className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold text-white uppercase tracking-wider mb-4 font-mono">
              OUR MISSION
            </h3>
            <p className="text-slate-300 text-base leading-relaxed">
              To create a collaborative platform where students can transform biological and healthcare challenges into innovative, data-driven solutions through biotechnology, bioinformatics, artificial intelligence and computational thinking.
            </p>
          </div>

          {/* Vision Card */}
          <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-[#0ddfba]/30 relative group hover:border-[#0ddfba] transition-colors">
            <div className="w-14 h-14 rounded-2xl bg-[#0ddfba]/10 border border-[#0ddfba]/40 flex items-center justify-center text-[#0ddfba] mb-6 group-hover:scale-110 transition-transform">
              <Compass className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold text-white uppercase tracking-wider mb-4 font-mono">
              OUR VISION
            </h3>
            <p className="text-slate-300 text-base leading-relaxed">
              To build a student-driven ecosystem where biology and data converge to shape the next generation of healthcare and life-science innovation.
            </p>
          </div>
        </div>

        {/* Signature Visual Bridge: BIOLOGY -> DATA -> INTELLIGENCE -> IMPACT */}
        <div className="glass-panel p-8 rounded-3xl border border-[#e6c875]/30">
          <div className="text-center mb-6">
            <span className="text-xs font-mono text-[#e6c875] tracking-widest uppercase font-semibold">
              SIGNATURE EVOLUTION BRIDGE
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-center">
            {/* Step 1 */}
            <div className="text-center p-6 rounded-2xl bg-[#050811]/80 border border-[#00f0ff]/20">
              <Dna className="w-8 h-8 text-[#00f0ff] mx-auto mb-2" />
              <div className="text-lg font-bold text-white font-mono">BIOLOGY</div>
              <span className="text-[11px] text-slate-400">Molecular & Genomic Code</span>
            </div>

            {/* Step 2 */}
            <div className="text-center p-6 rounded-2xl bg-[#050811]/80 border border-[#0ddfba]/20">
              <Database className="w-8 h-8 text-[#0ddfba] mx-auto mb-2" />
              <div className="text-lg font-bold text-white font-mono">DATA</div>
              <span className="text-[11px] text-slate-400">Bioinformatics Pipelines</span>
            </div>

            {/* Step 3 */}
            <div className="text-center p-6 rounded-2xl bg-[#050811]/80 border border-[#e6c875]/20">
              <Brain className="w-8 h-8 text-[#e6c875] mx-auto mb-2" />
              <div className="text-lg font-bold text-white font-mono">INTELLIGENCE</div>
              <span className="text-[11px] text-slate-400">AI & Deep Learning Models</span>
            </div>

            {/* Step 4 */}
            <div className="text-center p-6 rounded-2xl bg-[#050811]/80 border border-[#00f0ff]/30">
              <Sparkles className="w-8 h-8 text-[#00f0ff] mx-auto mb-2" />
              <div className="text-lg font-bold text-white font-mono glow-cyan">IMPACT</div>
              <span className="text-[11px] text-slate-400">Healthcare Solutions</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
