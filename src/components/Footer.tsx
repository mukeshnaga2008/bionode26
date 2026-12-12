'use client';

import React from 'react';
import { Dna, Mail, Globe, ArrowUp, Share2, ExternalLink } from 'lucide-react';
import { EVENT_CONFIG } from '@/lib/config';

interface FooterProps {
  onOpenRegister: () => void;
}

export default function Footer({ onOpenRegister }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#020914] border-t border-[#00A8FF]/20 pt-16 pb-12 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden text-[#8FA8BA]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#00A8FF]/10">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#031426] border border-[#00A8FF]/40 text-[#39D9FF]">
                <Dna className="w-6 h-6" />
              </div>
              <span className="text-2xl font-black tracking-wider text-white font-mono uppercase glow-cyan">
                {EVENT_CONFIG.name}
              </span>
            </div>

            <p className="text-xs font-bold tracking-widest text-[#F5B84B] uppercase">
              {EVENT_CONFIG.tagline}
            </p>

            <p className="text-xs text-[#8FA8BA] max-w-md leading-relaxed">
              Organized by <strong className="text-white">{EVENT_CONFIG.community}</strong> at{' '}
              {EVENT_CONFIG.institution}, {EVENT_CONFIG.location}.
            </p>
          </div>

          {/* Nav Quick Links */}
          <div>
            <h4 className="text-xs font-black tracking-widest text-white uppercase font-mono mb-4">
              QUICK NAVIGATION
            </h4>
            <ul className="space-y-2.5 text-xs font-mono">
              <li>
                <a href="#hero" className="hover:text-[#39D9FF] transition-colors">
                  HOME
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#39D9FF] transition-colors">
                  ABOUT EVENT
                </a>
              </li>
              <li>
                <a href="#challenge" className="hover:text-[#39D9FF] transition-colors">
                  CHALLENGES
                </a>
              </li>
              <li>
                <a href="#timeline" className="hover:text-[#39D9FF] transition-colors">
                  JOURNEY TIMELINE
                </a>
              </li>
              <li>
                <a href="#prizes" className="hover:text-[#39D9FF] transition-colors">
                  PRIZES & AWARDS
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#39D9FF] transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Connect & Socials */}
          <div>
            <h4 className="text-xs font-black tracking-widest text-white uppercase font-mono mb-4">
              CONNECT WITH US
            </h4>
            <div className="flex items-center gap-3 mb-6">
              <a
                href={EVENT_CONFIG.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl bg-[#031426] border border-[#00A8FF]/30 text-[#D9E8F5] hover:text-[#F5B84B] hover:border-[#F5B84B] transition-all"
                aria-label="Instagram Community"
              >
                <Share2 className="w-5 h-5" />
              </a>
              <a
                href={EVENT_CONFIG.socials.email}
                className="p-3 rounded-xl bg-[#031426] border border-[#00A8FF]/30 text-[#D9E8F5] hover:text-[#39D9FF] hover:border-[#39D9FF] transition-all"
                aria-label="Email"
              >
                <Mail className="w-5 h-5" />
              </a>
              <a
                href={EVENT_CONFIG.socials.website}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl bg-[#031426] border border-[#00A8FF]/30 text-[#D9E8F5] hover:text-[#39D9FF] hover:border-[#39D9FF] transition-all"
                aria-label="Website"
              >
                <Globe className="w-5 h-5" />
              </a>
            </div>

            <button
              onClick={onOpenRegister}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00A8FF] to-[#008CFF] text-xs font-black tracking-widest text-white uppercase hover:shadow-[0_0_20px_rgba(0,168,255,0.5)] transition-all cursor-pointer border border-[#FFF1B8]/30"
            >
              REGISTER FOR BIONODE’26
            </button>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
          <div>© 2026 {EVENT_CONFIG.name}. ALL RIGHTS RESERVED.</div>

          <div className="flex items-center gap-6">
            <span>{EVENT_CONFIG.community}</span>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-xl bg-[#031426] border border-[#00A8FF]/30 text-[#39D9FF] hover:text-white cursor-pointer"
              aria-label="Scroll to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
