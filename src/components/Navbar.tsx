'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Dna, Menu, X, Sparkles, ChevronRight, Search, Tv } from 'lucide-react';

interface NavbarProps {
  onOpenSearch?: () => void;
}

export default function Navbar({ onOpenSearch }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'HOME', href: '/' },
    { label: 'TEAMS', href: '/teams' },
    { label: 'PROBLEMS', href: '/problems' },
    { label: 'LIVE RESULTS', href: '/results' },
    { label: 'STAGE DISPLAY', href: '/display' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? 'py-3 bg-[#020914]/85 backdrop-blur-2xl border-b border-[#00A8FF]/20 shadow-[0_10px_30px_rgba(0,0,0,0.8)]'
          : 'py-5 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Left Brand Wordmark */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative p-2 rounded-xl bg-[#031426] border border-[#00A8FF]/40 group-hover:border-[#F5B84B] transition-colors duration-300 shadow-[0_0_15px_rgba(0,168,255,0.3)]">
              <Dna className="w-6 h-6 text-[#39D9FF] group-hover:rotate-180 transition-transform duration-700" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black tracking-wider text-white font-display uppercase glow-cyan">
                BIONODE ’26
              </span>
              <span className="block text-[9px] font-extrabold tracking-[0.25em] text-[#F5B84B] uppercase font-cyber">
                BIOHEALTH & DIGITAL INNOVATION
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 font-mono">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-xs font-bold tracking-widest text-[#D9E8F5] hover:text-[#39D9FF] transition-colors duration-200 relative group py-1"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-gradient-to-r from-[#00A8FF] to-[#F5B84B] group-hover:w-full transition-all duration-300" />
              </Link>
            ))}
          </nav>

          {/* Right Action Button & Mobile Hamburger */}
          <div className="flex items-center gap-3 font-mono">
            <Link
              href="/results"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs font-bold text-cyan-300 hover:bg-slate-800 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>SEARCH TEAM</span>
            </Link>

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-xs font-black tracking-widest text-slate-950 uppercase hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all"
            >
              <span>CONTROL CENTER</span>
            </Link>

            <a
              href="/display"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-400 hover:text-cyan-300"
              title="Open Stage Projector View"
            >
              <Tv className="w-4 h-4" />
            </a>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-[#031426] border border-[#00A8FF]/30 text-[#39D9FF] hover:text-white cursor-pointer"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Fullscreen Glass Navigation Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-[65px] bg-[#020914]/95 backdrop-blur-2xl border-b border-[#00A8FF]/20 flex flex-col p-6 z-40 font-mono">
          <div className="flex flex-col gap-4 my-auto">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between text-base font-extrabold tracking-widest text-[#D9E8F5] hover:text-[#39D9FF] py-3 border-b border-[#00A8FF]/10"
              >
                <span>{link.label}</span>
                <ChevronRight className="w-4 h-4 text-[#F5B84B]" />
              </Link>
            ))}

            <Link
              href="/results"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between text-base font-extrabold tracking-widest text-cyan-300 py-3 border-b border-[#00A8FF]/10"
            >
              <span>SEARCH YOUR TEAM</span>
              <Search className="w-4 h-4" />
            </Link>

            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-6 w-full py-4 rounded-xl bg-cyan-400 text-sm font-black tracking-widest text-slate-950 uppercase flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(0,168,255,0.5)]"
            >
              <span>ADMIN CONTROL CENTER</span>
            </Link>

            <a
              href="/display"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-center text-slate-300"
            >
              OPEN STAGE PROJECTOR VIEW
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
