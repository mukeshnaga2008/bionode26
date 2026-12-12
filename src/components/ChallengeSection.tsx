'use client';

import React, { useState } from 'react';
import { Bot, Smartphone, Dna, Stethoscope, Database, Network, ArrowUpRight, Sparkles } from 'lucide-react';

interface ChallengeSectionProps {
  onSelectTrack: (trackName: string) => void;
}

export default function ChallengeSection({ onSelectTrack }: ChallengeSectionProps) {
  const challenges = [
    {
      id: 'ai-healthcare',
      title: 'AI FOR HEALTHCARE',
      category: 'ARTIFICIAL INTELLIGENCE & ML',
      icon: Bot,
      color: '#39D9FF',
      description:
        'Develop generative AI models, diagnostic neural networks, computer vision tools for pathology, and machine learning systems for early disease prediction.',
      examples: ['Medical Imaging AI', 'Clinical NLP Summarization', 'Predictive Patient Triage', 'Symptom Diagnostics'],
    },
    {
      id: 'digital-health',
      title: 'DIGITAL HEALTH',
      category: 'CONNECTED SYSTEMS & APPS',
      icon: Smartphone,
      color: '#F5B84B',
      description:
        'Architect remote patient care platforms, smart wearable monitoring integrations, telemedicine suites, and digital therapeutics.',
      examples: ['Wearable Sensor Stream', 'Telemedicine Portals', 'Mental Health Companion', 'Remote Care Suite'],
    },
    {
      id: 'biotechnology',
      title: 'BIOTECHNOLOGY',
      category: 'MOLECULAR & CELLULAR TECH',
      icon: Dna,
      color: '#00A8FF',
      description:
        'Engineer synthetic biology computational tools, gene editing data pipelines, protein docking simulators, and wet-lab automated software.',
      examples: ['CRISPR Target Design', 'Protein Docking Visualizer', 'Enzyme Optimization', 'Lab Automation Tech'],
    },
    {
      id: 'medical-innovation',
      title: 'MEDICAL INNOVATION',
      category: 'HARDWARE & SYSTEM DEVICES',
      icon: Stethoscope,
      color: '#FFD978',
      description:
        'Pioneer low-cost IoT medical devices, point-of-care diagnostic hardware interfaces, surgical assistance systems, and emergency care kits.',
      examples: ['IoT Vital Monitor', 'Point-of-Care Tester', 'Smart Infusion Monitor', 'Rapid Diagnostic Unit'],
    },
    {
      id: 'health-data',
      title: 'HEALTH DATA',
      category: 'ANALYTICS & EPIDEMIOLOGY',
      icon: Database,
      color: '#39D9FF',
      description:
        'Analyze large-scale electronic health records (EHR), track disease outbreaks using geospatial intelligence, and build privacy-preserving data exchanges.',
      examples: ['EHR Interoperability', 'Outbreak Forecasting', 'FHIR Data Pipeline', 'Privacy Federated Learning'],
    },
    {
      id: 'bioinformatics',
      title: 'BIOINFORMATICS',
      category: 'GENOMICS & MULTI-OMICS',
      icon: Network,
      color: '#008CFF',
      description:
        'Build high-performance next-generation sequencing (NGS) alignment algorithms, phylogenomic trees, variants calling pipelines, and omics data visualizers.',
      examples: ['Variant Impact Scoring', 'Single-Cell RNA-seq Tool', 'Phylogenetic Explorer', 'Metagenomics Engine'],
    },
  ];

  return (
    <section id="challenge" className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden">
      {/* Background Volumetric Lighting */}
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-[#00A8FF]/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[500px] h-[500px] bg-[#F5B84B]/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#031426] border border-[#F5B84B]/40 text-[11px] font-bold tracking-[0.25em] text-[#F5B84B] uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CHALLENGE CATEGORIES</span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-mono uppercase glow-cyan">
            BUILD THE FUTURE OF HEALTHCARE
          </h2>

          <p className="mt-6 text-base sm:text-lg text-[#D9E8F5] font-sans">
            Select a hackathon track below and construct cutting-edge solutions that solve real-world clinical and biological problems.
          </p>
        </div>

        {/* 6 Interactive Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {challenges.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                onClick={() => onSelectTrack(item.title)}
                className="group relative rounded-3xl cursor-pointer transition-all duration-500 hover:-translate-y-2"
              >
                {/* Outer Glow on Hover */}
                <div className="absolute -inset-0.5 rounded-3xl bg-gradient-to-r from-[#00A8FF]/50 via-[#F5B84B]/30 to-[#008CFF]/50 opacity-40 group-hover:opacity-100 transition duration-500 blur-xs" />

                {/* Glass Card Surface */}
                <div className="relative h-full p-8 rounded-3xl bg-[#031426]/80 backdrop-blur-2xl border border-[#00A8FF]/20 group-hover:border-[#F5B84B]/60 shadow-[0_15px_35px_rgba(0,0,0,0.8)] flex flex-col justify-between overflow-hidden">
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="p-3.5 rounded-2xl bg-[#020914] border border-[#00A8FF]/30 group-hover:border-[#F5B84B] transition-colors duration-300 shadow-[0_0_15px_rgba(0,168,255,0.2)]">
                        <Icon className="w-7 h-7" style={{ color: item.color }} />
                      </div>

                      <div className="p-2 rounded-xl bg-[#020914] border border-slate-800 text-[#8FA8BA] group-hover:text-[#F5B84B] group-hover:border-[#F5B84B]/40 transition-all">
                        <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>

                    <span className="text-[10px] font-black tracking-widest text-[#F5B84B] uppercase font-mono">
                      {item.category}
                    </span>

                    <h3 className="text-xl font-black tracking-wider text-white font-mono uppercase mt-1 mb-3 group-hover:text-[#39D9FF] transition-colors">
                      {item.title}
                    </h3>

                    <p className="text-xs text-[#8FA8BA] leading-relaxed mb-6">
                      {item.description}
                    </p>
                  </div>

                  {/* Sample Ideas */}
                  <div>
                    <div className="text-[10px] font-bold tracking-widest text-[#8FA8BA] uppercase font-mono mb-2">
                      KEY FOCUS AREAS:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {item.examples.map((ex) => (
                        <span
                          key={ex}
                          className="text-[9px] font-bold tracking-wider text-[#D9E8F5] px-2.5 py-1 rounded-md bg-[#020914] border border-[#00A8FF]/20"
                        >
                          {ex}
                        </span>
                      ))}
                    </div>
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
