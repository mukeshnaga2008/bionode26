'use client';

import React from 'react';
import { Sparkles, ArrowRight, Dna, Rocket } from 'lucide-react';
import { EVENT_CONFIG } from '@/lib/config';

interface RegistrationCTAProps {
  onOpenRegister: () => void;
}

export default function RegistrationCTA({ onOpenRegister }: RegistrationCTAProps) {
  return (
    <section className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden">
      {/* Background Volumetric Lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-[#00A8FF]/15 via-[#F5B84B]/15 to-[#39D9FF]/15 rounded-full blur-[200px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="relative rounded-3xl p-8 sm:p-14 bg-gradient-to-b from-[#031426]/95 to-[#020914]/95 backdrop-blur-2xl border border-[#F5B84B]/50 shadow-[0_25px_60px_rgba(0,0,0,0.9)] text-center overflow-hidden">
          {/* Subtle top highlights */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#F5B84B] to-transparent" />
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-48 h-[1px] bg-[#00A8FF]/40 blur-xs" />

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#020914] border border-[#00A8FF]/30 text-xs font-bold tracking-[0.3em] text-[#39D9FF] uppercase mb-8 shadow-inner">
            <Dna className="w-4 h-4 text-[#F5B84B] animate-spin" style={{ animationDuration: '8s' }} />
            <span>FINAL REGISTRATION CALL</span>
          </div>

          {/* Main Title Taglines */}
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white font-mono uppercase leading-tight mb-4">
            YOUR NODE. YOUR IDEA. YOUR IMPACT.
          </h2>

          <p className="text-lg sm:text-2xl font-black tracking-widest text-[#F5B84B] font-mono uppercase glow-gold mb-10">
            ARE YOU READY TO BUILD THE FUTURE?
          </p>

          {/* Registration Button */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <button
              onClick={onOpenRegister}
              className="relative group overflow-hidden rounded-2xl p-[2px] cursor-pointer w-full sm:w-auto"
            >
              {/* Gold outline + animated blue glow */}
              <span className="absolute inset-0 bg-gradient-to-r from-[#F5B84B] via-[#00A8FF] to-[#FFD978] rounded-2xl animate-pulse" />

              <span className="relative px-10 py-5 rounded-[14px] bg-[#020914] text-base font-black tracking-[0.2em] text-white uppercase flex items-center justify-center gap-3 group-hover:bg-[#031426] transition-all duration-300 shadow-[0_0_35px_rgba(0,168,255,0.5)]">
                <Rocket className="w-5 h-5 text-[#F5B84B] group-hover:rotate-12 transition-transform" />
                <span>REGISTER NOW</span>
                <ArrowRight className="w-5 h-5 text-[#39D9FF] group-hover:translate-x-1.5 transition-transform" />
              </span>
            </button>
          </div>

          {/* Metadata Footer */}
          <div className="mt-10 pt-8 border-t border-[#00A8FF]/10 flex flex-wrap items-center justify-center gap-6 text-xs text-[#8FA8BA] font-mono">
            <span>⚡ LIMITED SLOTS</span>
            <span>•</span>
            <span>FREE ENTRY FOR STUDENTS</span>
            <span>•</span>
            <span>CERTIFICATES FOR ALL PARTICIPANTS</span>
          </div>
        </div>
      </div>
    </section>
  );
}
