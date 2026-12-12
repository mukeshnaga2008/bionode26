'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Award,
  Medal,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronRight,
  ChevronLeft,
  X,
  Maximize2,
  Minimize2,
  Search,
  Users,
  RotateCcw,
  CheckCircle2,
  Flame,
} from 'lucide-react';
import {
  playAmbientPulse,
  playWhooshTransition,
  playSuspenseRiser,
  playRevealChime,
  playChampionFanfare,
  playWinnerBgm,
  stopWinnerBgm,
  playTournamentBgm,
  playIntroBgm,
  playSuspenseBgm,
} from '@/lib/sound';

export interface RevealTeam {
  rank: number;
  team_id: string;
  team_name: string;
  problem_id: string;
  problem_title: string;
  track?: string;
  department?: string;
  leader_name?: string;
  round1_score: number;
  round2_score: number;
  final_score: number;
}

interface GrandCinematicRevealProps {
  teams: RevealTeam[];
  isOpen: boolean;
  onClose?: () => void;
  isProjectorMode?: boolean;
}

export default function GrandCinematicReveal({
  teams,
  isOpen,
  onClose,
  isProjectorMode = false,
}: GrandCinematicRevealProps) {
  // Reveal Steps:
  // 0 = Dramatic Intro / Suspense Countdown
  // 1 = 🥉 3rd Place Bronze Reveal
  // 2 = 🥈 2nd Place Silver Reveal
  // 3 = Suspense Silence before Champion
  // 4 = 🥇 1st Place Champion Reveal
  // 5 = Grand Podium (Top 3)
  // 6 = ALL 45 RESULTS RELEASED (Leaderboard Cascade)
  const [currentStep, setCurrentStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [leaderboardPage, setLeaderboardPage] = useState(0);
  const [demoDataMode, setDemoDataMode] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  // Process and sort teams: dynamically prioritize teams with real evaluated marks
  const processedTeams: RevealTeam[] = React.useMemo(() => {
    if (demoDataMode) {
      return teams.map((t, idx) => {
        const r1 = Math.round((14 + Math.sin(idx) * 5) * 10) / 10;
        const r2 = Math.round((60 + Math.cos(idx) * 16) * 10) / 10;
        return {
          ...t,
          rank: idx + 1,
          round1_score: r1,
          round2_score: r2,
          final_score: Math.round((r1 + r2) * 10) / 10,
        };
      }).sort((a, b) => b.final_score - a.final_score).map((t, idx) => ({ ...t, rank: idx + 1 }));
    }

    // Sort by evaluated scores: final_score DESC, then round1_score DESC!
    const sorted = [...teams].sort((a, b) => {
      const aScore = a.final_score > 0 ? a.final_score : ((a.round1_score || 0) + (a.round2_score || 0));
      const bScore = b.final_score > 0 ? b.final_score : ((b.round1_score || 0) + (b.round2_score || 0));
      return bScore - aScore;
    });

    return sorted.map((t, idx) => {
      const computedFinal = t.final_score > 0
        ? t.final_score
        : Number(((t.round1_score || 0) + (t.round2_score || 0)).toFixed(2));
      return {
        ...t,
        rank: idx + 1,
        final_score: computedFinal,
      };
    });
  }, [teams, demoDataMode]);

  const top1 = processedTeams[0] || null;
  const top2 = processedTeams[1] || null;
  const top3 = processedTeams[2] || null;

  // Step durations in seconds for auto-play
  const stepDurations: Record<number, number> = {
    0: 4,  // Intro
    1: 6,  // 3rd Place
    2: 6,  // 2nd Place
    3: 3.5,// Suspense buildup
    4: 8,  // 1st Place Champion
    5: 6,  // Grand Podium
    6: 30, // All 45 teams (auto-cycles pages with Tournament BGM playing!)
  };

  // Sound triggering on step change
  useEffect(() => {
    if (!isOpen) return;

    if (currentStep === 0) {
      stopWinnerBgm();
      if (soundEnabled) playIntroBgm(0.9);
    } else if (currentStep === 1) {
      // 🥉 3rd Place Bronze BGM
      if (soundEnabled) playWinnerBgm(3);
    } else if (currentStep === 2) {
      // 🥈 2nd Place Silver BGM
      if (soundEnabled) playWinnerBgm(2);
    } else if (currentStep === 3) {
      stopWinnerBgm();
      // Dramatic suspense drums buildup before Champion (no artificial beeps!)
      if (soundEnabled) playSuspenseBgm(0.9);
    } else if (currentStep === 4) {
      // 🥇 1st Place Champion BGM
      if (soundEnabled) playWinnerBgm(1);
    } else if (currentStep === 5) {
      if (soundEnabled) playAmbientPulse();
    } else if (currentStep === 6) {
      // 🏆 ALL 45 RESULTS RELEASED — Tournament Celebration BGM!
      if (soundEnabled) {
        playWhooshTransition();
        playTournamentBgm(0.85);
      }
    }

    return () => {
      if (!isOpen) {
        stopWinnerBgm();
      }
    };
  }, [currentStep, soundEnabled, isOpen]);

  // Auto-advance timer logic
  useEffect(() => {
    if (!isOpen || !autoPlay) return;

    const duration = (stepDurations[currentStep] || 5) * 1000;
    const intervalMs = 100;
    const stepIncrement = (intervalMs / duration) * 100;

    setProgress(0);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentStep < 6) {
            setCurrentStep((s) => s + 1);
          } else {
            // In step 6 (All 45 teams), cycle pages of 9 teams
            const maxPages = Math.ceil(processedTeams.length / 9);
            setLeaderboardPage((p) => (p + 1) % maxPages);
          }
          return 0;
        }
        return prev + stepIncrement;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isOpen, autoPlay, currentStep, processedTeams.length]);

  // Keyboard navigation (Space to pause/play, Arrows to navigate)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setCurrentStep((s) => Math.min(6, s + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentStep((s) => Math.max(0, s - 1));
      } else if (e.key === ' ') {
        e.preventDefault();
        setAutoPlay((p) => !p);
      } else if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  if (!isOpen) return null;

  const filteredTeams = processedTeams.filter((t) =>
    t.team_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.team_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.problem_title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#030712] text-[#f0f6ff] select-none overflow-hidden font-sans"
    >
      {/* Cinematic Background Backdrop Artwork */}
      <div
        className="absolute inset-0 bg-cover bg-center pointer-events-none opacity-60 scale-100 transition-transform duration-1000"
        style={{
          backgroundImage: `url('/bionode26-hero-banner.png')`,
          filter: 'contrast(1.1) brightness(0.85)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/70 via-[#030712]/45 to-[#030712]/85 pointer-events-none" />
      <div className="pointer-events-none absolute -top-40 -left-40 w-[600px] h-[600px] bg-cyan-500/15 rounded-full blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-amber-500/15 rounded-full blur-[140px]" />

      {/* Top HUD Control Bar */}
      <header className="relative z-30 flex items-center justify-between px-6 sm:px-10 py-4 border-b border-cyan-500/20 bg-slate-950/70 backdrop-blur-xl">
        <div className="flex items-center space-x-4">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-black tracking-widest text-cyan-300 text-sm sm:text-base">
                BIONODE ’26
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/30 text-cyan-300 font-mono">
                STAGE CEREMONY
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">
              GRAND RESULT ANNOUNCEMENT PROTOCOL
            </p>
          </div>
        </div>

        {/* Step Progress Tracker */}
        <div className="hidden md:flex items-center space-x-2 font-mono text-xs">
          {[
            { id: 0, label: 'INTRO' },
            { id: 1, label: '🥉 3RD' },
            { id: 2, label: '🥈 2ND' },
            { id: 3, label: 'SUSPENSE' },
            { id: 4, label: '🥇 1ST' },
            { id: 5, label: 'PODIUM' },
            { id: 6, label: 'ALL 45' },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setCurrentStep(s.id);
                setProgress(0);
              }}
              className={`px-3 py-1 rounded-lg transition-all ${
                currentStep === s.id
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(0,240,255,0.4)] scale-105'
                  : currentStep > s.id
                  ? 'bg-slate-800/80 text-cyan-400 border border-cyan-500/20'
                  : 'bg-slate-900/50 text-slate-500 border border-slate-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Top Control Buttons */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Demo Rehearsal Marks Toggle (if scores are 0) */}
          <button
            onClick={() => setDemoDataMode(!demoDataMode)}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border transition-colors ${
              demoDataMode
                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle Rehearsal Preview Scores"
          >
            {demoDataMode ? '⚡ REHEARSAL MARKS' : 'OFFICIAL LIVE MARKS'}
          </button>

          {/* Auto-Play Toggle */}
          <button
            onClick={() => setAutoPlay(!autoPlay)}
            className="p-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-400 hover:bg-slate-800 transition-colors"
            title={autoPlay ? 'Pause Auto-Advance' : 'Play Auto-Advance'}
          >
            {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-400 hover:bg-slate-800 transition-colors"
            title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-slate-300 hover:text-white transition-colors"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close Button */}
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 hover:bg-red-900/80 transition-colors"
              title="Close Presentation"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Auto-advance Smooth Progress Bar */}
      {autoPlay && (
        <div className="w-full h-1 bg-slate-900 relative z-30">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-amber-400 transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* ========================================================= */}
      {/* MAIN CINEMATIC REVEAL STAGE */}
      {/* ========================================================= */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center p-6 sm:p-10 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {/* ----------------------------------------------------- */}
          {/* STEP 0: DRAMATIC INTRO */}
          {/* ----------------------------------------------------- */}
          {currentStep === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.8 }}
              className="text-center max-w-4xl space-y-6"
            >
              <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-cyan-500/10 border border-cyan-400/40 text-cyan-300 font-cyber text-sm tracking-widest uppercase shadow-[0_0_30px_rgba(0,240,255,0.2)]">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
                <span>BANNARI AMMAN INSTITUTE OF TECHNOLOGY // BIT SATHY</span>
              </div>

              {/* Holographic Banner Card */}
              <div className="relative mx-auto w-full max-w-2xl rounded-2xl overflow-hidden border-2 border-cyan-400/50 shadow-[0_0_60px_rgba(0,240,255,0.35)]">
                <img
                  src="/bionode26-hero-banner.png"
                  alt="BIONODE ’26 Hackathon"
                  className="w-full h-auto object-cover"
                />
              </div>

              <h1 className="text-4xl sm:text-6xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-white to-amber-200 uppercase tracking-tight">
                WINNER CEREMONY
              </h1>

              <p className="text-2xl sm:text-3xl font-serif italic text-amber-200/90 font-light">
                “DECODE LIFE. BUILD THE FUTURE.”
              </p>

              <div className="pt-4 flex items-center justify-center gap-4">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="px-8 py-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-cyber font-black text-base tracking-widest uppercase transition-all shadow-[0_0_40px_rgba(0,240,255,0.6)] hover:scale-105 flex items-center gap-3"
                >
                  <span>START ONE-BY-ONE REVEAL</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ----------------------------------------------------- */}
          {/* STEP 1: 🥉 3RD PLACE BRONZE REVEAL */}
          {/* ----------------------------------------------------- */}
          {currentStep === 1 && top3 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, scale: 0.8, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -40 }}
              transition={{ duration: 0.8, type: 'spring' }}
              className="w-full max-w-3xl flex flex-col items-center p-10 sm:p-14 rounded-3xl bg-slate-950/90 border-2 border-amber-600/60 backdrop-blur-3xl shadow-[0_0_80px_rgba(217,119,6,0.3)] text-center relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-amber-600/10 via-transparent to-transparent pointer-events-none" />

              <span className="text-7xl sm:text-8xl mb-4 drop-shadow-[0_0_30px_rgba(217,119,6,0.6)] animate-pulse">
                🥉
              </span>

              <div className="inline-block px-4 py-1.5 rounded-full bg-amber-600/20 border border-amber-500/40 text-amber-400 font-cyber text-xs tracking-widest uppercase font-bold mb-2">
                BIONODE ’26 // THIRD PLACE
              </div>

              <div className="text-lg text-slate-400 font-tech tracking-widest uppercase mb-3">
                BRONZE MEDAL WINNER
              </div>

              {/* Team ID */}
              <div className="px-4 py-1 rounded-lg bg-slate-900 border border-amber-600/40 text-amber-400 font-numbers font-bold text-sm mb-3">
                TEAM ID: {top3.team_id}
              </div>

              {/* Team Name */}
              <h2 className="text-4xl sm:text-6xl font-display font-black text-white mb-4 tracking-tight drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                {top3.team_name}
              </h2>

              {/* Problem Statement */}
              <p className="text-base sm:text-xl text-cyan-300 font-tech mb-6 max-w-xl">
                {top3.problem_title}
              </p>

              {/* Score Display */}
              <div className="px-10 py-4 rounded-2xl bg-amber-600/15 border-2 border-amber-600/50 text-amber-400 score-stat-bronze text-5xl sm:text-6xl shadow-[0_0_30px_rgba(217,119,6,0.4)]">
                {top3.final_score} <span className="text-2xl sm:text-3xl text-slate-400 font-sans font-normal">/ 100</span>
              </div>

              <div className="mt-8 flex items-center justify-between w-full pt-4 border-t border-slate-800 text-xs font-mono text-slate-400">
                <span>LEADER: {top3.leader_name || 'Team Captain'}</span>
                <span>DEPT: {top3.department || 'Biotechnology'}</span>
              </div>
            </motion.div>
          )}

          {/* ----------------------------------------------------- */}
          {/* STEP 2: 🥈 2ND PLACE SILVER REVEAL */}
          {/* ----------------------------------------------------- */}
          {currentStep === 2 && top2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, scale: 0.8, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -40 }}
              transition={{ duration: 0.8, type: 'spring' }}
              className="w-full max-w-3xl flex flex-col items-center p-10 sm:p-14 rounded-3xl bg-slate-950/90 border-2 border-slate-300/60 backdrop-blur-3xl shadow-[0_0_80px_rgba(203,213,225,0.3)] text-center relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-slate-300/10 via-transparent to-transparent pointer-events-none" />

              <span className="text-7xl sm:text-8xl mb-4 drop-shadow-[0_0_30px_rgba(203,213,225,0.6)] animate-pulse">
                🥈
              </span>

              <div className="inline-block px-4 py-1.5 rounded-full bg-slate-300/20 border border-slate-300/40 text-slate-200 font-cyber text-xs tracking-widest uppercase font-bold mb-2">
                BIONODE ’26 // SECOND PLACE
              </div>

              <div className="text-lg text-slate-400 font-tech tracking-widest uppercase mb-3">
                SILVER MEDAL // RUNNER-UP
              </div>

              {/* Team ID */}
              <div className="px-4 py-1 rounded-lg bg-slate-900 border border-slate-300/40 text-slate-200 font-numbers font-bold text-sm mb-3">
                TEAM ID: {top2.team_id}
              </div>

              {/* Team Name */}
              <h2 className="text-4xl sm:text-6xl font-display font-black text-white mb-4 tracking-tight drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                {top2.team_name}
              </h2>

              {/* Problem Statement */}
              <p className="text-base sm:text-xl text-cyan-300 font-tech mb-6 max-w-xl">
                {top2.problem_title}
              </p>

              {/* Score Display */}
              <div className="px-10 py-4 rounded-2xl bg-slate-300/15 border-2 border-slate-300/50 text-slate-100 score-stat-silver text-5xl sm:text-6xl shadow-[0_0_30px_rgba(203,213,225,0.4)]">
                {top2.final_score} <span className="text-2xl sm:text-3xl text-slate-400 font-sans font-normal">/ 100</span>
              </div>

              <div className="mt-8 flex items-center justify-between w-full pt-4 border-t border-slate-800 text-xs font-mono text-slate-400">
                <span>LEADER: {top2.leader_name || 'Team Captain'}</span>
                <span>DEPT: {top2.department || 'Biotechnology'}</span>
              </div>
            </motion.div>
          )}

          {/* ----------------------------------------------------- */}
          {/* STEP 3: SUSPENSE BUILDUP BEFORE CHAMPION */}
          {/* ----------------------------------------------------- */}
          {currentStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-3xl space-y-6"
            >
              <div className="w-24 h-24 rounded-full border-4 border-amber-400/30 border-t-amber-400 animate-spin mx-auto mb-6" />

              <div className="inline-block px-5 py-2 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 font-cyber text-sm tracking-widest uppercase">
                THE FINAL VERDICT IS IN
              </div>

              <h2 className="text-4xl sm:text-6xl lg:text-7xl font-display font-black text-white tracking-tight uppercase">
                AND THE CHAMPION IS...
              </h2>

              <p className="text-lg text-slate-400 font-tech tracking-widest uppercase">
                STAND BY FOR THE OFFICIAL OVERALL WINNER ANNOUNCEMENT
              </p>
            </motion.div>
          )}

          {/* ----------------------------------------------------- */}
          {/* STEP 4: 🥇 1ST PLACE OVERALL CHAMPION REVEAL */}
          {/* ----------------------------------------------------- */}
          {currentStep === 4 && top1 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, scale: 0.7, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -40 }}
              transition={{ duration: 1.2, type: 'spring' }}
              className="w-full max-w-4xl flex flex-col items-center p-10 sm:p-16 rounded-3xl bg-slate-950/95 border-4 border-amber-400 backdrop-blur-3xl shadow-[0_0_120px_rgba(245,158,11,0.55)] text-center relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-amber-500/20 via-transparent to-transparent pointer-events-none" />

              <span className="text-8xl sm:text-9xl mb-4 drop-shadow-[0_0_50px_rgba(245,158,11,0.8)] animate-bounce">
                🥇
              </span>

              <div className="inline-block px-6 py-2 rounded-full bg-amber-400/20 border-2 border-amber-400 text-amber-300 font-cyber text-sm tracking-widest uppercase font-black mb-3">
                BIONODE ’26 // OVERALL CHAMPION
              </div>

              <div className="text-xl sm:text-2xl text-amber-300 font-display font-bold tracking-widest uppercase mb-3">
                FIRST PLACE GOLD WINNER
              </div>

              {/* Team ID */}
              <div className="px-5 py-1.5 rounded-lg bg-amber-950/80 border border-amber-400 text-amber-300 font-numbers font-black text-base mb-4">
                TEAM ID: {top1.team_id}
              </div>

              {/* Team Name */}
              <h1 className="text-5xl sm:text-7xl font-display font-black text-white mb-4 tracking-tight drop-shadow-[0_0_40px_rgba(255,255,255,0.5)]">
                {top1.team_name}
              </h1>

              {/* Problem Statement */}
              <p className="text-lg sm:text-2xl text-cyan-300 font-tech mb-8 max-w-2xl">
                {top1.problem_title}
              </p>

              {/* Score Display */}
              <div className="px-12 py-5 rounded-3xl bg-amber-400/20 border-3 border-amber-400 text-amber-300 score-stat-gold text-6xl sm:text-7xl shadow-[0_0_50px_rgba(245,158,11,0.6)]">
                {top1.final_score} <span className="text-3xl sm:text-4xl text-slate-400 font-sans font-normal">/ 100</span>
              </div>

              <div className="mt-8 flex items-center justify-between w-full pt-6 border-t border-amber-500/30 text-sm font-mono text-slate-300">
                <span>LEADER: {top1.leader_name || 'Team Captain'}</span>
                <span>DEPT: {top1.department || 'Biotechnology'}</span>
              </div>
            </motion.div>
          )}

          {/* ----------------------------------------------------- */}
          {/* STEP 5: GRAND PODIUM (TOP 3 SUMMARY) */}
          {/* ----------------------------------------------------- */}
          {currentStep === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col items-center max-w-5xl"
            >
              <div className="text-center mb-8">
                <span className="px-6 py-2 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-cyber tracking-widest uppercase font-bold">
                  OFFICIAL PODIUM // BIONODE ’26
                </span>
                <h2 className="text-4xl sm:text-5xl font-display font-black text-white mt-3">
                  GRAND FINAL PODIUM
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full items-end">
                {/* 2nd Place */}
                {top2 && (
                  <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="p-6 rounded-2xl bg-slate-950/80 border border-slate-300/40 flex flex-col items-center text-center shadow-lg h-[360px] justify-between order-2 md:order-1"
                  >
                    <span className="text-5xl">🥈</span>
                    <div>
                      <span className="text-xs font-cyber text-slate-300 font-bold">2ND PLACE</span>
                      <div className="text-xs font-numbers text-slate-400">{top2.team_id}</div>
                      <h4 className="text-2xl font-display font-black text-white mt-1 line-clamp-2">
                        {top2.team_name}
                      </h4>
                      <p className="text-xs text-cyan-300 font-tech mt-1 line-clamp-2">
                        {top2.problem_title}
                      </p>
                    </div>
                    <div className="text-4xl font-numbers font-black score-stat-silver">
                      {top2.final_score} <span className="text-base text-slate-400 font-normal">/ 100</span>
                    </div>
                  </motion.div>
                )}

                {/* 1st Place Champion */}
                {top1 && (
                  <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="p-8 rounded-3xl bg-slate-950/95 border-2 border-amber-400 flex flex-col items-center text-center shadow-[0_0_60px_rgba(245,158,11,0.4)] h-[420px] justify-between order-1 md:order-2"
                  >
                    <span className="text-7xl animate-bounce">🥇</span>
                    <div>
                      <span className="text-xs font-cyber text-amber-400 font-black tracking-wider">CHAMPION</span>
                      <div className="text-xs font-numbers text-amber-300">{top1.team_id}</div>
                      <h4 className="text-3xl font-display font-black text-white mt-1 line-clamp-2">
                        {top1.team_name}
                      </h4>
                      <p className="text-sm text-cyan-300 font-tech mt-1 line-clamp-2">
                        {top1.problem_title}
                      </p>
                    </div>
                    <div className="text-5xl font-numbers font-black score-stat-gold">
                      {top1.final_score} <span className="text-xl text-slate-400 font-normal">/ 100</span>
                    </div>
                  </motion.div>
                )}

                {/* 3rd Place */}
                {top3 && (
                  <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="p-6 rounded-2xl bg-slate-950/80 border border-amber-600/40 flex flex-col items-center text-center shadow-lg h-[340px] justify-between order-3"
                  >
                    <span className="text-5xl">🥉</span>
                    <div>
                      <span className="text-xs font-cyber text-amber-500 font-bold">3RD PLACE</span>
                      <div className="text-xs font-numbers text-amber-400">{top3.team_id}</div>
                      <h4 className="text-2xl font-display font-black text-white mt-1 line-clamp-2">
                        {top3.team_name}
                      </h4>
                      <p className="text-xs text-cyan-300 font-tech mt-1 line-clamp-2">
                        {top3.problem_title}
                      </p>
                    </div>
                    <div className="text-4xl font-numbers font-black score-stat-bronze">
                      {top3.final_score} <span className="text-base text-slate-400 font-normal">/ 100</span>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="mt-8">
                <button
                  onClick={() => setCurrentStep(6)}
                  className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-slate-950 font-cyber font-black text-sm tracking-widest uppercase transition-all shadow-[0_0_30px_rgba(0,240,255,0.5)] flex items-center gap-2"
                >
                  <span>RELEASE ALL 45 RESULTS</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ----------------------------------------------------- */}
          {/* STEP 6: ALL 45 RESULTS RELEASED! (FULL TOURNAMENT) */}
          {/* ----------------------------------------------------- */}
          {currentStep === 6 && (
            <motion.div
              key="step-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="w-full flex flex-col h-[78vh] justify-between"
            >
              {/* Leaderboard Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-cyber text-xs font-bold uppercase">
                      ALL 45 RESULTS RELEASED
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      CUMULATIVE RANKINGS (100 MARKS)
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-display font-black text-white mt-1">
                    BIONODE ’26 OFFICIAL LEADERBOARD
                  </h2>
                </div>

                {/* Filter Search */}
                <div className="flex items-center gap-3">
                  <div className="relative w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search team or BN-ID..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-cyan-500/30 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div className="text-xs font-numbers text-cyan-300 bg-cyan-950/80 px-3 py-2 rounded-xl border border-cyan-500/30">
                    PAGE {leaderboardPage + 1} / {Math.max(1, Math.ceil(filteredTeams.length / 9))}
                  </div>
                </div>
              </div>

              {/* Leaderboard Table Container */}
              <div className="w-full overflow-hidden rounded-2xl border border-cyan-500/30 bg-slate-950/80 backdrop-blur-2xl flex-1 flex flex-col shadow-2xl">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-3 px-6 py-3 bg-slate-900/90 border-b border-cyan-500/20 text-xs font-cyber font-bold text-cyan-300 tracking-wider uppercase">
                  <span className="col-span-1">RANK</span>
                  <span className="col-span-2">TEAM ID</span>
                  <span className="col-span-4">TEAM NAME</span>
                  <span className="col-span-2">PROBLEM</span>
                  <span className="col-span-1 text-center font-numbers">R1 /20</span>
                  <span className="col-span-1 text-center font-numbers">R2 /80</span>
                  <span className="col-span-1 text-right font-numbers">TOTAL /100</span>
                </div>

                {/* Table Rows (Cascading animation) */}
                <div className="divide-y divide-slate-800/60 flex-1 overflow-y-auto">
                  {filteredTeams
                    .slice(leaderboardPage * 9, (leaderboardPage + 1) * 9)
                    .map((team, idx) => {
                      const actualRank = team.rank || leaderboardPage * 9 + idx + 1;
                      const isGold = actualRank === 1;
                      const isSilver = actualRank === 2;
                      const isBronze = actualRank === 3;
                      const isPodium = actualRank <= 3;

                      return (
                        <motion.div
                          key={team.team_id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className={`grid grid-cols-12 gap-3 px-6 py-3 items-center transition-colors text-sm font-mono ${
                            isGold
                              ? 'bg-amber-500/10 border-l-4 border-amber-400'
                              : isSilver
                              ? 'bg-slate-300/10 border-l-4 border-slate-300'
                              : isBronze
                              ? 'bg-amber-600/10 border-l-4 border-amber-600'
                              : 'hover:bg-cyan-500/5'
                          }`}
                        >
                          {/* Rank Badge */}
                          <span className="col-span-1 font-numbers font-black flex items-center gap-1">
                            {isGold ? (
                              <span className="text-amber-300 text-base">🥇 #01</span>
                            ) : isSilver ? (
                              <span className="text-slate-200 text-base">🥈 #02</span>
                            ) : isBronze ? (
                              <span className="text-amber-500 text-base">🥉 #03</span>
                            ) : (
                              <span className="text-cyan-400">
                                #{String(actualRank).padStart(2, '0')}
                              </span>
                            )}
                          </span>

                          {/* Team ID */}
                          <span className="col-span-2 font-numbers font-bold text-slate-300 flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 text-xs">
                              {team.team_id}
                            </span>
                          </span>

                          {/* Team Name */}
                          <div className="col-span-4 truncate">
                            <span className={`font-display font-bold text-base ${isPodium ? 'text-white' : 'text-slate-100'}`}>
                              {team.team_name}
                            </span>
                            {team.department && (
                              <span className="block text-[11px] font-sans text-slate-400 truncate">
                                {team.department}
                              </span>
                            )}
                          </div>

                          {/* Problem */}
                          <div className="col-span-2 truncate">
                            <span className="text-xs text-teal-300 font-tech truncate block">
                              {team.problem_title}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {team.problem_id}
                            </span>
                          </div>

                          {/* R1 */}
                          <span className="col-span-1 text-center font-numbers text-slate-300">
                            {team.round1_score}
                          </span>

                          {/* R2 */}
                          <span className="col-span-1 text-center font-numbers text-slate-300">
                            {team.round2_score}
                          </span>

                          {/* Total Cumulative */}
                          <span className={`col-span-1 text-right font-numbers text-lg font-black ${
                            isGold
                              ? 'score-stat-gold'
                              : isSilver
                              ? 'score-stat-silver'
                              : isBronze
                              ? 'score-stat-bronze'
                              : 'score-stat-cyan'
                          }`}>
                            {team.final_score}
                          </span>
                        </motion.div>
                      );
                    })}
                </div>
              </div>

              {/* Bottom Pagination & Footer */}
              <div className="mt-3 flex items-center justify-between text-xs font-mono text-slate-400">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setLeaderboardPage((p) => Math.max(0, p - 1))}
                    disabled={leaderboardPage === 0}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-40 hover:border-cyan-500/40"
                  >
                    PREV 9
                  </button>
                  <button
                    onClick={() =>
                      setLeaderboardPage((p) =>
                        Math.min(Math.ceil(filteredTeams.length / 9) - 1, p + 1)
                      )
                    }
                    disabled={
                      leaderboardPage >= Math.ceil(filteredTeams.length / 9) - 1
                    }
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-40 hover:border-cyan-500/40"
                  >
                    NEXT 9
                  </button>
                  <span className="ml-2 text-slate-500">
                    Showing {leaderboardPage * 9 + 1} -{' '}
                    {Math.min((leaderboardPage + 1) * 9, filteredTeams.length)} of {filteredTeams.length} Teams
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setCurrentStep(0);
                      setProgress(0);
                    }}
                    className="flex items-center gap-1 text-cyan-400 hover:underline"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>REPLAY CEREMONY</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom HUD Quick Controls */}
      <footer className="relative z-30 flex items-center justify-between px-6 sm:px-10 py-3 border-t border-cyan-500/15 bg-slate-950/70 backdrop-blur-md text-xs font-mono">
        <div className="flex items-center gap-3 text-slate-400">
          <span>KEYBOARD: [SPACE] PLAY/PAUSE</span>
          <span>[← / →] STEP REVEAL</span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            className="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 disabled:opacity-40 text-slate-300 hover:text-white"
          >
            ← PREV
          </button>
          <span className="font-numbers text-cyan-300 font-bold">
            STAGE {currentStep} / 6
          </span>
          <button
            onClick={() => setCurrentStep(Math.min(6, currentStep + 1))}
            disabled={currentStep === 6}
            className="px-4 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold"
          >
            NEXT →
          </button>
        </div>
      </footer>
    </div>
  );
}
