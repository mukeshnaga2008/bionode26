'use client';

import React from 'react';
import { Activity, ShieldAlert, Dna, Network, Pill, ArrowRight, Layers } from 'lucide-react';

interface TracksSectionProps {
  onSelectTrack: (trackName: string) => void;
}

export default function TracksSection({ onSelectTrack }: TracksSectionProps) {
  const tracks = [
    {
      id: '01',
      title: 'DIGITAL HEALTH & MEDICATION SAFETY',
      tagline: 'Smarter Tools. Safer Lives.',
      icon: Activity,
      color: '#00F0FF',
      visual: 'Healthcare Data Mesh & Adverse Drug Reaction Interface',
      desc: 'Advancing digital health platforms, medication tracking tools, dosage algorithms, and clinical safety intelligent monitors.',
    },
    {
      id: '02',
      title: 'INFECTIOUS DISEASE & MOLECULAR SURVEILLANCE',
      tagline: 'Detect Today. Defend Tomorrow.',
      icon: ShieldAlert,
      color: '#0DDFBA',
      visual: 'Pathogen Mutation Tracker & Bio-Surveillance Matrix',
      desc: 'Developing computational tools for tracking pathogen outbreaks, microbial resistance patterns, and epidemiology intelligence.',
    },
    {
      id: '03',
      title: 'GENOMIC DIAGNOSTICS & BIO-FORENSICS',
      tagline: 'Decode Sequences. Reveal the Truth.',
      icon: Dna,
      color: '#E6C875',
      visual: 'NGS Sequence Alignment & Forensic Variant Matrix',
      desc: 'Decoding next-generation sequencing data, genomic alignment variants, bio-forensic identification, and sequence analysis.',
    },
    {
      id: '04',
      title: 'PRECISION BIOLOGY & GENOMIC INTELLIGENCE',
      tagline: 'Decode Biology. Personalize Health.',
      icon: Network,
      color: '#00F0FF',
      visual: 'Cellular Gene Expression & Patient Polygenic Network',
      desc: 'Integrating AI with multi-omics data, personalized patient genomic risk profiles, and targeted cell biology insights.',
    },
    {
      id: '05',
      title: 'DRUG DISCOVERY & PHARMACEUTICAL INTELLIGENCE',
      tagline: 'From Molecules to Better Outcomes.',
      icon: Pill,
      color: '#0DDFBA',
      visual: 'Ligand-Protein Target Network & Molecular Docking Engine',
      desc: 'Accelerating virtual drug screening, protein-ligand binding affinity prediction, and AI-driven pharmaceutical synthesis.',
    },
  ];

  return (
    <section id="tracks" className="relative py-24 px-4 sm:px-6 lg:px-8 z-10">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00f0ff]/10 border border-[#00f0ff]/30 text-xs font-mono text-[#00f0ff] uppercase mb-3">
            <Layers className="w-3.5 h-3.5" />
            <span>03 // INNOVATION DOMAINS</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight font-mono glow-cyan">
            HACKATHON TRACKS
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-xl mx-auto">
            Select your primary intelligence domain and build game-changing digital health solutions.
          </p>
        </div>

        {/* Tracks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tracks.map((track) => {
            const IconComp = track.icon;
            return (
              <div
                key={track.id}
                className="glass-panel glass-panel-hover p-8 rounded-3xl border border-[#00f0ff]/20 flex flex-col justify-between relative overflow-hidden group"
              >
                {/* Background ID Watermark */}
                <div
                  className="absolute -top-4 -right-4 text-7xl font-black font-mono select-none opacity-10 group-hover:opacity-20 transition-opacity"
                  style={{ color: track.color }}
                >
                  {track.id}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center border shadow-lg"
                      style={{
                        backgroundColor: `${track.color}15`,
                        borderColor: `${track.color}40`,
                        color: track.color,
                      }}
                    >
                      <IconComp className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">
                      TRACK {track.id}
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-white uppercase tracking-wide mb-2 font-mono group-hover:text-[#00f0ff] transition-colors leading-snug">
                    {track.title}
                  </h3>

                  <p className="text-xs font-semibold tracking-wider uppercase mb-4" style={{ color: track.color }}>
                    {track.tagline}
                  </p>

                  <p className="text-slate-300 text-sm leading-relaxed mb-6 font-normal">
                    {track.desc}
                  </p>
                </div>

                <div>
                  {/* Scientific Visualization Indicator */}
                  <div className="p-3 rounded-xl bg-[#050811]/90 border border-slate-800 text-[11px] font-mono text-slate-400 mb-6 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: track.color }} />
                    <span className="truncate">{track.visual}</span>
                  </div>

                  <button
                    onClick={() => onSelectTrack(track.title)}
                    className="w-full py-3 rounded-xl text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 text-slate-200 bg-[#0a1128] hover:bg-[#00f0ff] hover:text-[#050811] border border-[#00f0ff]/30 transition-all cursor-pointer group-hover:shadow-lg group-hover:shadow-[#00f0ff]/20"
                  >
                    <span>SELECT THIS TRACK</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
