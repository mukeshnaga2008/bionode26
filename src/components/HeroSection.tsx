'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Sparkles, ChevronDown, Activity, ArrowRight } from 'lucide-react';
import CountdownTimer from './CountdownTimer';
import { EVENT_CONFIG } from '@/lib/config';

interface HeroSectionProps {
  onOpenRegister: () => void;
}

export default function HeroSection({ onOpenRegister }: HeroSectionProps) {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 15;
      const y = (e.clientY / innerHeight - 0.5) * 15;
      setMouseOffset({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full flex flex-col justify-between pt-24 sm:pt-28 pb-12 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden"
    >
      {/* Layer 1 & 2: Primary Visual Reference Artwork Background with Subtle Navy Vignette Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-700 ease-out scale-[1.02] pointer-events-none"
        style={{
          backgroundImage: `url('/bionode26-hero-banner.png')`,
          transform: `translate3d(${mouseOffset.x * 0.5}px, ${mouseOffset.y * 0.5}px, 0) scale(1.03)`,
          filter: 'contrast(1.08) brightness(0.9)',
        }}
      />

      {/* Layer 2: Subtle Dark/Navy Gradient Overlay for readable HTML UI contrast without obscuring artwork */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#020914]/75 via-[#020914]/40 to-[#020914] pointer-events-none" />

      {/* Layer 4: Subtle Blue/Gold Atmospheric Volumetric Lighting Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#00A8FF]/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[450px] h-[450px] bg-[#F5B84B]/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Layer 5: Interactive Parallax Foreground HTML Content */}
      <div
        className="relative z-10 max-w-6xl mx-auto w-full text-center flex-1 flex flex-col justify-center items-center my-auto"
        style={{
          transform: `translate3d(${mouseOffset.x * -0.2}px, ${mouseOffset.y * -0.2}px, 0)`,
        }}
      >
        {/* Community & Event Status Badges */}
        <div className="mb-6 space-y-3">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#031426]/90 border border-[#00A8FF]/40 text-xs font-bold tracking-widest text-[#D9E8F5] uppercase shadow-[0_0_20px_rgba(0,168,255,0.2)] backdrop-blur-md">
            <Activity className="w-4 h-4 text-[#39D9FF] animate-pulse" />
            <span>{EVENT_CONFIG.community}</span>
          </div>

          <div className="text-xs sm:text-sm font-extrabold tracking-[0.3em] text-[#F5B84B] uppercase glow-gold">
            {EVENT_CONFIG.subtagline}
          </div>
        </div>

        {/* Real Working Countdown Timer Display */}
        <div className="w-full mb-8">
          <CountdownTimer />
        </div>

        {/* Event Details Glass Pills */}
        <div className="glass-panel p-4 sm:p-5 rounded-2xl max-w-4xl w-full mb-8 border border-[#00A8FF]/30 shadow-[0_15px_35px_rgba(0,0,0,0.6)] backdrop-blur-2xl bg-[#031426]/70">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left divide-y md:divide-y-0 md:divide-x divide-[#00A8FF]/20">
            <div className="flex items-center gap-3.5 pt-2 md:pt-0 md:px-4">
              <div className="p-3 rounded-xl bg-[#00A8FF]/15 text-[#39D9FF] border border-[#00A8FF]/30 shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] tracking-widest text-[#8FA8BA] uppercase font-bold">DATE</span>
                <p className="text-sm sm:text-base font-bold text-white font-mono">{EVENT_CONFIG.displayDate}</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 pt-3 md:pt-0 md:px-5">
              <div className="p-3 rounded-xl bg-[#F5B84B]/15 text-[#F5B84B] border border-[#F5B84B]/30 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] tracking-widest text-[#8FA8BA] uppercase font-bold">EVENT TIME</span>
                <p className="text-sm sm:text-base font-bold text-white font-mono">{EVENT_CONFIG.displayTime}</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 pt-3 md:pt-0 md:px-5">
              <div className="p-3 rounded-xl bg-[#39D9FF]/15 text-[#39D9FF] border border-[#39D9FF]/30 shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] tracking-widest text-[#8FA8BA] uppercase font-bold">VENUE</span>
                <p className="text-xs sm:text-sm font-bold text-white leading-snug">{EVENT_CONFIG.venue}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <button
            onClick={onOpenRegister}
            className="relative group overflow-hidden rounded-xl p-[2px] w-full sm:w-auto cursor-pointer focus:outline-none"
          >
            {/* Glowing gold border */}
            <span className="absolute inset-0 bg-gradient-to-r from-[#F5B84B] via-[#00A8FF] to-[#FFD978] rounded-xl animate-pulse" />
            <span className="relative px-8 py-4 rounded-[10px] bg-[#020914] text-sm font-black tracking-widest text-white uppercase flex items-center justify-center gap-3 group-hover:bg-[#031426] transition-all duration-300 shadow-[0_0_25px_rgba(0,168,255,0.4)]">
              <Sparkles className="w-4 h-4 text-[#F5B84B] group-hover:rotate-12 transition-transform" />
              <span>REGISTER NOW</span>
              <ArrowRight className="w-4 h-4 text-[#39D9FF] group-hover:translate-x-1 transition-transform" />
            </span>
          </button>

          <a
            href="#challenge"
            className="px-8 py-4 rounded-xl text-sm font-bold tracking-widest uppercase text-[#D9E8F5] glass-panel hover:bg-[#00A8FF]/15 hover:text-[#39D9FF] border border-[#00A8FF]/30 transition-all duration-300 w-full sm:w-auto text-center backdrop-blur-xl"
          >
            EXPLORE CHALLENGES
          </a>
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <div className="relative z-10 text-center pt-6">
        <a
          href="#about"
          className="inline-flex flex-col items-center gap-1.5 text-[#8FA8BA] hover:text-[#39D9FF] transition-colors group"
        >
          <span className="text-[10px] tracking-[0.25em] uppercase font-mono">ENTER THE NODE</span>
          <ChevronDown className="w-5 h-5 animate-bounce text-[#00A8FF]" />
        </a>
      </div>
    </section>
  );
}
