'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DnaCanvas from '@/components/DnaCanvas';
import {
  playAmbientPulse,
  playWhooshTransition,
  playSuspenseRiser,
  playRevealChime,
  playChampionFanfare,
  playWinnerBgm,
  stopWinnerBgm,
  playIntroBgm,
  playSuspenseBgm,
  playTournamentBgm,
} from '@/lib/sound';
import { DisplayScene, PublicationState } from '@/lib/types';
import { Volume2, VolumeX, Maximize2, ShieldAlert, Sparkles, Trophy, Award, Medal } from 'lucide-react';
import GrandCinematicReveal, { RevealTeam } from '@/components/GrandCinematicReveal';

interface TeamResultDisplay {
  team_id: string;
  team_name: string;
  problem_id: string;
  problem_title: string;
  track: string;
  department?: string;
  round1_score?: number;
  round2_score?: number;
  final_score?: number;
  total_score?: number;
  rank?: number;
}

export default function LiveProjectorDisplay() {
  const [scene, setScene] = useState<DisplayScene>('DEFAULT');
  const [publicationState, setPublicationState] = useState<PublicationState>('PRE_EVENT');
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [emergencyMessage, setEmergencyMessage] = useState('PLEASE STAND BY — EVALUATION IN PROGRESS');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioInitialized, setAudioInitialized] = useState(false);

  // Reveal sequence step (0 to 4)
  const [revealStep, setRevealStep] = useState(0);
  const [tablePage, setTablePage] = useState(0);

  // Data
  const [round1Results, setRound1Results] = useState<TeamResultDisplay[]>([]);
  const [round1Top3, setRound1Top3] = useState<TeamResultDisplay[]>([]);
  const [finalResults, setFinalResults] = useState<TeamResultDisplay[]>([]);
  const [finalTop3, setFinalTop3] = useState<TeamResultDisplay[]>([]);
  const [allTeams, setAllTeams] = useState<any[]>([]);
  const [showGrandModal, setShowGrandModal] = useState(false);

  // Fetch results and current state
  const fetchData = useCallback(async () => {
    try {
      const [stateRes, resultsRes, teamsRes] = await Promise.all([
        fetch('/api/realtime/state'),
        fetch('/api/results?scope=admin'),
        fetch('/api/teams'),
      ]);

      const stateData = await stateRes.json();
      const resultsData = await resultsRes.json();
      const teamsData = await teamsRes.json();

      if (stateData.success && stateData.state) {
        const s = stateData.state;
        setScene(s.active_display_scene);
        setPublicationState(s.publication_state);
        setEmergencyActive(Boolean(s.emergency_active));
        setEmergencyMessage(s.emergency_message || 'PLEASE STAND BY');
        setSoundEnabled(Boolean(s.sound_enabled));
      }

      if (resultsData.success) {
        if (resultsData.round1) {
          setRound1Results(resultsData.round1.results || []);
          setRound1Top3(resultsData.round1.top3 || []);
        }
        if (resultsData.final) {
          setFinalResults(resultsData.final.results || []);
          setFinalTop3(resultsData.final.top3 || []);
        }
      }

      if (teamsData.success && teamsData.teams) {
        setAllTeams(teamsData.teams);
      }
    } catch (err) {
      console.warn('Display fetch error', err);
    }
  }, []);

  const revealTeams: RevealTeam[] = React.useMemo(() => {
    if (finalResults && finalResults.length > 0) {
      return finalResults.map((r, idx) => ({
        rank: r.rank || idx + 1,
        team_id: r.team_id,
        team_name: r.team_name,
        problem_id: r.problem_id || 'PS01',
        problem_title: r.problem_title || 'Assigned Problem',
        track: r.track,
        department: r.department,
        round1_score: r.round1_score || 0,
        round2_score: r.round2_score || 0,
        final_score: r.final_score || r.total_score || 0,
      }));
    }
    return allTeams.map((t, idx) => ({
      rank: idx + 1,
      team_id: t.team_id,
      team_name: t.team_name,
      problem_id: t.problem_id || 'PS01',
      problem_title: t.problem_title || 'Biotechnology Innovation',
      track: t.track,
      department: t.department,
      leader_name: t.leader_name,
      round1_score: 0,
      round2_score: 0,
      final_score: 0,
    }));
  }, [finalResults, allTeams]);

  // Initial load and periodic refresh
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, [fetchData]);

  // Real-time EventSource and BroadcastChannel
  useEffect(() => {
    let es: EventSource | null = null;
    let bc: BroadcastChannel | null = null;

    try {
      es = new EventSource('/api/realtime/stream');
      es.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          handleRealtimeEvent(payload);
        } catch {
          // ignore heartbeats
        }
      };
    } catch (err) {
      console.warn('EventSource error', err);
    }

    try {
      bc = new BroadcastChannel('bionode26_realtime');
      bc.onmessage = (e) => {
        handleRealtimeEvent(e.data);
      };
    } catch {
      // BroadcastChannel unsupported fallback
    }

    const handleRealtimeEvent = (payload: any) => {
      if (!payload || !payload.type) return;

      if (payload.type === 'ROUND1_RESULTS_PUBLISHED') {
        setScene('ROUND1_REVEAL');
        setRevealStep(0);
        fetchData();
        if (soundEnabled) playWhooshTransition();
      } else if (payload.type === 'FINAL_RESULTS_PUBLISHED') {
        setScene('FINAL_REVEAL');
        setRevealStep(0);
        fetchData();
        if (soundEnabled) playWhooshTransition();
      } else if (payload.type === 'DISPLAY_SCENE_CHANGE') {
        if (payload.data?.scene) {
          setScene(payload.data.scene);
          setRevealStep(0);
          fetchData();
          if (soundEnabled) playWhooshTransition();
        }
      } else if (payload.type === 'EMERGENCY_STATE_CHANGE') {
        setEmergencyActive(Boolean(payload.data?.active));
        if (payload.data?.message) setEmergencyMessage(payload.data.message);
      }
    };

    return () => {
      if (es) es.close();
      if (bc) bc.close();
    };
  }, [fetchData, soundEnabled]);

  // Handle sequential animation steps for reveal scenes
  useEffect(() => {
    if (scene === 'ROUND1_REVEAL') {
      const timers: NodeJS.Timeout[] = [];
      setRevealStep(0);
      stopWinnerBgm();

      if (soundEnabled) playIntroBgm(0.9);

      // Intro
      timers.push(setTimeout(() => {
        setRevealStep(1); // 3rd Place
        if (soundEnabled) playWinnerBgm(3);
      }, 3000));

      timers.push(setTimeout(() => {
        setRevealStep(2); // 2nd Place
        if (soundEnabled) playWinnerBgm(2);
      }, 7000));

      timers.push(setTimeout(() => {
        setRevealStep(3); // 1st Place
        if (soundEnabled) playWinnerBgm(1);
      }, 11000));

      timers.push(setTimeout(() => {
        setRevealStep(4); // Full Top 3 Showcase
        if (soundEnabled) playTournamentBgm(0.85);
      }, 15000));

      return () => {
        timers.forEach(clearTimeout);
        stopWinnerBgm();
      };
    }

    if (scene === 'FINAL_REVEAL') {
      const timers: NodeJS.Timeout[] = [];
      setRevealStep(0);
      stopWinnerBgm();

      // Atmospheric intro pulse from authentic user audio (no synthetic beeps)
      if (soundEnabled) playIntroBgm(0.9);

      timers.push(setTimeout(() => {
        setRevealStep(1); // 3rd Place
        if (soundEnabled) playWinnerBgm(3);
      }, 4000));

      timers.push(setTimeout(() => {
        setRevealStep(2); // 2nd Place
        if (soundEnabled) playWinnerBgm(2);
      }, 9000));

      timers.push(setTimeout(() => {
        setRevealStep(3); // Dramatic suspense pause before Champion
        stopWinnerBgm();
        if (soundEnabled) playSuspenseBgm(0.9);
      }, 14000));

      timers.push(setTimeout(() => {
        setRevealStep(4); // 🥇 1st Place CHAMPION
        if (soundEnabled) playWinnerBgm(1);
      }, 17500));

      timers.push(setTimeout(() => {
        setRevealStep(5); // Grand Podium & Top 3 Summary
        if (soundEnabled) playTournamentBgm(0.85);
      }, 23000));

      return () => {
        timers.forEach(clearTimeout);
        stopWinnerBgm();
      };
    }
  }, [scene, soundEnabled]);

  // Auto-pagination for table scenes (cycling batches of 9 teams every 10s)
  useEffect(() => {
    if (scene === 'ROUND1_TABLE' || scene === 'FINAL_TABLE') {
      if (soundEnabled) {
        playTournamentBgm(0.75);
      }
      const items = scene === 'ROUND1_TABLE' ? round1Results : finalResults;
      const totalPages = Math.max(1, Math.ceil(items.length / 9));
      const interval = setInterval(() => {
        setTablePage((prev) => (prev + 1) % totalPages);
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [scene, round1Results, finalResults]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleUserGestureAudio = () => {
    setAudioInitialized(true);
    playAmbientPulse();
  };

  return (
    <div
      onClick={handleUserGestureAudio}
      className="relative w-screen h-screen overflow-hidden bg-[#030712] text-[#f0f6ff] font-sans select-none flex flex-col justify-between"
      style={{ aspectRatio: '16/9' }}
    >
      {/* Background Bioluminescent DNA Helix & Particle Matrix */}
      <DnaCanvas className="opacity-70" speed={0.012} particlesCount={50} />

      {/* Official BIONODE '26 Cinematic Hackathon Artwork Background Layer */}
      <div
        className="absolute inset-0 bg-cover bg-center pointer-events-none opacity-80 scale-100 transition-opacity duration-1000"
        style={{
          backgroundImage: `url('/bionode26-hero-banner.png')`,
          filter: 'contrast(1.15) brightness(0.92) saturate(1.1)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/40 via-[#030712]/20 to-[#030712]/80 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(3,7,18,0.6)_100%)] pointer-events-none" />

      {/* Subtle radial glow accents */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-teal-500/10 rounded-full blur-3xl" />

      {/* Top Scientific HUD Header */}
      <header className="relative z-20 flex items-center justify-between px-10 py-6 border-b border-cyan-500/15 bg-slate-950/40 backdrop-blur-md">
        <div className="flex items-center space-x-4">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
          <div>
            <h1 className="text-xl font-bold tracking-[0.25em] text-cyan-300 font-mono">
              BIONODE ’26
            </h1>
            <p className="text-xs text-slate-400 tracking-widest uppercase font-mono">
              BIOHEALTH & DIGITAL INNOVATION // BIT SATHY
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <div className="px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/30 text-xs font-mono tracking-wider text-cyan-200">
            {emergencyActive ? (
              <span className="text-amber-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                SYSTEM STANDBY
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                STAGE BROADCAST ACTIVE
              </span>
            )}
          </div>

          {/* Result Announcement Trigger */}
          <button
            onClick={() => setShowGrandModal(true)}
            className="px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-500 via-teal-400 to-amber-300 hover:from-cyan-400 hover:to-amber-200 text-slate-950 font-cyber font-black text-xs tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(0,240,255,0.4)] flex items-center gap-2 hover:scale-105"
          >
            <Trophy className="w-3.5 h-3.5 text-slate-950" />
            <span>RESULT ANNOUNCEMENT</span>
          </button>

          {/* Quick HUD controls (fullscreen & mute) */}
          <button
            onClick={toggleFullscreen}
            className="text-slate-400 hover:text-cyan-300 transition-colors p-1"
            title="Toggle Fullscreen"
          >
            <Maximize2 className="w-5 h-5" />
          </button>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="text-slate-400 hover:text-cyan-300 transition-colors p-1"
            title={soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5 text-cyan-400" /> : <VolumeX className="w-5 h-5 text-slate-500" />}
          </button>
        </div>
      </header>

      {/* Main Presentation Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-12 py-4">
        {/* EMERGENCY OVERLAY */}
        <AnimatePresence>
          {emergencyActive && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-xl border border-amber-500/30 p-12 text-center"
            >
              <ShieldAlert className="w-24 h-24 text-amber-400 animate-bounce mb-6" />
              <h2 className="text-4xl lg:text-6xl font-extrabold tracking-widest text-amber-300 font-mono mb-4">
                BIONODE ’26
              </h2>
              <div className="h-1 w-32 bg-amber-400/50 mb-6 rounded-full" />
              <p className="text-2xl lg:text-4xl font-semibold text-slate-200 uppercase tracking-widest font-mono">
                {emergencyMessage}
              </p>
              <p className="text-sm text-slate-400 mt-6 tracking-widest font-mono">
                BIT SATHY BIOTECHNOLOGY SEMINAR HALL
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SCENE 1: DEFAULT STANDBY SCENE */}
        {scene === 'DEFAULT' && !emergencyActive && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center text-center max-w-5xl"
          >
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 font-mono text-sm tracking-widest mb-6">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
              DEPARTMENT OF BIOTECHNOLOGY × BIT SATHY
            </div>

            {/* Official Grand Cinematic Hackathon Banner Holographic Card */}
            <div className="relative max-w-3xl w-full rounded-2xl overflow-hidden border-2 border-cyan-400/40 shadow-[0_0_60px_rgba(0,240,255,0.35)] mb-6">
              <img
                src="/bionode26-hero-banner.png"
                alt="BIONODE ’26 Hackathon Banner"
                className="w-full h-auto object-cover"
              />
            </div>

            <div className="h-px w-64 bg-gradient-to-r from-transparent via-cyan-400 to-transparent my-3" />

            <p className="text-3xl lg:text-4xl font-serif italic text-amber-200/90 font-light tracking-wide mb-4">
              “DECODE LIFE. BUILD THE FUTURE.”
            </p>

            <p className="text-base lg:text-lg text-slate-300 font-mono tracking-widest uppercase">
              BIOLOGY × DATA × AI × HEALTHCARE
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={() => setShowGrandModal(true)}
                className="px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-amber-300 hover:from-cyan-400 hover:to-amber-200 text-slate-950 font-cyber font-black text-sm tracking-widest uppercase transition-all shadow-[0_0_40px_rgba(0,240,255,0.6)] hover:scale-105 flex items-center gap-3 cursor-pointer"
              >
                <Trophy className="w-5 h-5 text-slate-950" />
                <span>START RESULT ANNOUNCEMENT (ONE BY ONE & ALL 45)</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* SCENE 2: ROUND 1 REVEAL */}
        {scene === 'ROUND1_REVEAL' && !emergencyActive && (
          <div className="w-full max-w-6xl flex flex-col items-center">
            {/* Reveal Intro */}
            {revealStep === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <div className="text-cyan-400 font-mono text-lg tracking-widest uppercase mb-4">
                  BIONODE ’26 // EVALUATION STAGE 01
                </div>
                <h2 className="text-5xl lg:text-7xl font-black text-white font-mono tracking-tight mb-4">
                  ROUND 1 RESULTS
                </h2>
                <p className="text-2xl text-teal-300 font-mono tracking-widest uppercase mb-8">
                  PITCH DECK EVALUATION // MAXIMUM 20 MARKS
                </p>
                <div className="inline-block px-8 py-4 rounded-2xl bg-cyan-950/60 border border-cyan-400/40 text-cyan-200 text-xl font-mono tracking-widest animate-pulse">
                  RESULTS ARE IN
                </div>
              </motion.div>
            )}

            {/* Individual Reveal: 3rd Place */}
            {revealStep === 1 && round1Top3[2] && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, type: 'spring' }}
                className="w-full max-w-3xl flex flex-col items-center p-12 rounded-3xl bg-slate-900/80 border-2 border-amber-600/40 backdrop-blur-2xl shadow-[0_0_60px_rgba(217,119,6,0.2)] text-center"
              >
                <span className="text-6xl mb-4">🥉</span>
                <span className="text-sm font-mono tracking-[0.3em] uppercase text-amber-500 font-bold mb-2">
                  TOP 3 — ROUND 1
                </span>
                <span className="text-xl font-mono text-slate-400 uppercase tracking-widest mb-4">
                  THIRD HIGHEST SCORE
                </span>
                <h3 className="text-4xl lg:text-5xl font-black text-white mb-4">
                  {round1Top3[2].team_name}
                </h3>
                <p className="text-lg text-cyan-300 font-mono mb-6">
                  {round1Top3[2].problem_title}
                </p>
                <div className="px-8 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-4xl lg:text-5xl font-bold font-mono">
                  {round1Top3[2].total_score} <span className="text-2xl text-slate-400">/ 20</span>
                </div>
              </motion.div>
            )}

            {/* Individual Reveal: 2nd Place */}
            {revealStep === 2 && round1Top3[1] && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, type: 'spring' }}
                className="w-full max-w-3xl flex flex-col items-center p-12 rounded-3xl bg-slate-900/80 border-2 border-slate-300/40 backdrop-blur-2xl shadow-[0_0_60px_rgba(203,213,225,0.2)] text-center"
              >
                <span className="text-6xl mb-4">🥈</span>
                <span className="text-sm font-mono tracking-[0.3em] uppercase text-slate-300 font-bold mb-2">
                  TOP 3 — ROUND 1
                </span>
                <span className="text-xl font-mono text-slate-400 uppercase tracking-widest mb-4">
                  SECOND HIGHEST SCORE
                </span>
                <h3 className="text-4xl lg:text-5xl font-black text-white mb-4">
                  {round1Top3[1].team_name}
                </h3>
                <p className="text-lg text-cyan-300 font-mono mb-6">
                  {round1Top3[1].problem_title}
                </p>
                <div className="px-8 py-3 rounded-2xl bg-slate-400/10 border border-slate-300/30 text-slate-200 text-4xl lg:text-5xl font-bold font-mono">
                  {round1Top3[1].total_score} <span className="text-2xl text-slate-400">/ 20</span>
                </div>
              </motion.div>
            )}

            {/* Individual Reveal: 1st Place */}
            {revealStep === 3 && round1Top3[0] && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, type: 'spring' }}
                className="w-full max-w-3xl flex flex-col items-center p-12 rounded-3xl bg-slate-900/80 border-2 border-amber-400/60 backdrop-blur-2xl shadow-[0_0_80px_rgba(245,158,11,0.3)] text-center"
              >
                <span className="text-7xl mb-4">🥇</span>
                <span className="text-sm font-mono tracking-[0.3em] uppercase text-amber-400 font-bold mb-2">
                  TOP 3 — ROUND 1
                </span>
                <span className="text-xl font-mono text-slate-400 uppercase tracking-widest mb-4">
                  FIRST HIGHEST SCORE
                </span>
                <h3 className="text-4xl lg:text-6xl font-black text-white mb-4">
                  {round1Top3[0].team_name}
                </h3>
                <p className="text-xl text-cyan-300 font-mono mb-6">
                  {round1Top3[0].problem_title}
                </p>
                <div className="px-10 py-4 rounded-2xl bg-amber-400/10 border-2 border-amber-400/40 text-amber-300 text-5xl lg:text-6xl font-black font-mono">
                  {round1Top3[0].total_score} <span className="text-3xl text-slate-400">/ 20</span>
                </div>
              </motion.div>
            )}

            {/* Stage 4: Top 3 Full Showcase */}
            {revealStep >= 4 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full flex flex-col items-center"
              >
                <div className="text-center mb-8">
                  <span className="px-5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-sm font-mono tracking-widest uppercase">
                    PITCH DECK EVALUATION // ROUND 1
                  </span>
                  <h2 className="text-4xl lg:text-5xl font-extrabold text-white font-mono mt-3 tracking-wide">
                    TOP 3 — ROUND 1
                  </h2>
                  <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
                    * Scores out of 20 marks. Cumulative Round 2 evaluation determines final winners.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-6 w-full max-w-5xl items-end">
                  {/* 2nd Place */}
                  {round1Top3[1] && (
                    <motion.div
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.1 }}
                      className="p-6 rounded-2xl bg-slate-900/70 border border-slate-300/30 flex flex-col items-center text-center shadow-lg h-[340px] justify-between"
                    >
                      <span className="text-5xl">🥈</span>
                      <div>
                        <span className="text-xs font-mono text-slate-400 tracking-wider">SECOND</span>
                        <h4 className="text-xl font-bold text-white mt-1 line-clamp-2">
                          {round1Top3[1].team_name}
                        </h4>
                        <p className="text-xs text-cyan-300 font-mono mt-1">
                          {round1Top3[1].problem_title}
                        </p>
                      </div>
                      <div className="text-3xl font-black font-mono text-slate-200">
                        {round1Top3[1].total_score} <span className="text-base text-slate-400">/ 20</span>
                      </div>
                    </motion.div>
                  )}

                  {/* 1st Place */}
                  {round1Top3[0] && (
                    <motion.div
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="p-8 rounded-2xl bg-slate-900/90 border-2 border-amber-400/50 flex flex-col items-center text-center shadow-[0_0_40px_rgba(245,158,11,0.25)] h-[390px] justify-between"
                    >
                      <span className="text-6xl">🥇</span>
                      <div>
                        <span className="text-xs font-mono text-amber-400 tracking-widest font-bold">FIRST</span>
                        <h4 className="text-2xl font-black text-white mt-1 line-clamp-2">
                          {round1Top3[0].team_name}
                        </h4>
                        <p className="text-xs text-cyan-300 font-mono mt-1">
                          {round1Top3[0].problem_title}
                        </p>
                      </div>
                      <div className="text-4xl font-black font-mono text-amber-300">
                        {round1Top3[0].total_score} <span className="text-lg text-slate-400">/ 20</span>
                      </div>
                    </motion.div>
                  )}

                  {/* 3rd Place */}
                  {round1Top3[2] && (
                    <motion.div
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="p-6 rounded-2xl bg-slate-900/70 border border-amber-600/30 flex flex-col items-center text-center shadow-lg h-[310px] justify-between"
                    >
                      <span className="text-4xl">🥉</span>
                      <div>
                        <span className="text-xs font-mono text-amber-500 tracking-wider">THIRD</span>
                        <h4 className="text-xl font-bold text-white mt-1 line-clamp-2">
                          {round1Top3[2].team_name}
                        </h4>
                        <p className="text-xs text-cyan-300 font-mono mt-1">
                          {round1Top3[2].problem_title}
                        </p>
                      </div>
                      <div className="text-3xl font-black font-mono text-amber-400">
                        {round1Top3[2].total_score} <span className="text-base text-slate-400">/ 20</span>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* SCENE 3: ROUND 1 ALL TEAMS TABLE */}
        {scene === 'ROUND1_TABLE' && !emergencyActive && (
          <div className="w-full max-w-6xl flex flex-col h-full justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-3xl font-extrabold text-white font-mono">
                  ROUND 1 EVALUATION RESULTS
                </h2>
                <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">
                  PITCH DECK SCORES // MAXIMUM 20 MARKS
                </p>
              </div>
              <div className="text-xs font-mono text-cyan-400 bg-cyan-950/50 px-3 py-1.5 rounded border border-cyan-500/30">
                DISPLAYING PAGE {tablePage + 1} OF {Math.max(1, Math.ceil(round1Results.length / 9))}
              </div>
            </div>

            <div className="w-full overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-950/60 backdrop-blur-xl flex-1 flex flex-col">
              <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-slate-900/80 border-b border-cyan-500/20 text-xs font-mono font-bold text-cyan-300 tracking-widest uppercase">
                <span className="col-span-1">RANK</span>
                <span className="col-span-2">TEAM ID</span>
                <span className="col-span-4">TEAM NAME</span>
                <span className="col-span-3">PROBLEM</span>
                <span className="col-span-2 text-right">SCORE /20</span>
              </div>

              <div className="divide-y divide-slate-800/60 flex-1">
                {round1Results
                  .slice(tablePage * 9, (tablePage + 1) * 9)
                  .map((team, idx) => {
                    const actualRank = tablePage * 9 + idx + 1;
                    return (
                      <div
                        key={team.team_id}
                        className="grid grid-cols-12 gap-4 px-6 py-3 items-center hover:bg-cyan-500/5 transition-colors text-sm font-mono"
                      >
                        <span className="col-span-1 font-bold text-cyan-400">
                          #{String(actualRank).padStart(2, '0')}
                        </span>
                        <span className="col-span-2 text-slate-400 font-bold">
                          {team.team_id}
                        </span>
                        <span className="col-span-4 font-bold text-white truncate text-base">
                          {team.team_name}
                        </span>
                        <span className="col-span-3 text-slate-300 text-xs truncate">
                          {team.problem_title}
                        </span>
                        <span className="col-span-2 text-right font-black text-cyan-300 text-lg">
                          {team.total_score}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="mt-4 flex justify-between items-center text-xs text-slate-500 font-mono">
              <span>BIT SATHY // BIOINFORMATICS & DATA ANALYTICS COMMUNITY</span>
              <span>AUTO-SCROLLING ACTIVE</span>
            </div>
          </div>
        )}

        {/* SCENE 4: WAITING / ROUND 2 IN PROGRESS */}
        {scene === 'WAITING' && !emergencyActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center text-center max-w-4xl"
          >
            <div className="w-16 h-16 rounded-full border-2 border-teal-400/40 border-t-teal-300 animate-spin mb-8" />
            <h2 className="text-4xl lg:text-6xl font-black text-white font-mono tracking-tight mb-4">
              ROUND 2 IN PROGRESS
            </h2>
            <p className="text-xl lg:text-2xl text-teal-300 font-mono tracking-widest uppercase mb-8">
              SOLUTION / PROTOTYPE & SCIENTIFIC DEFENCE (/80)
            </p>
            <div className="px-6 py-3 rounded-xl bg-slate-900/60 border border-teal-500/30 text-slate-300 text-sm font-mono">
              JURY EVALUATION UNDERWAY // FINAL RESULTS LOCK PENDING
            </div>
          </motion.div>
        )}

        {/* SCENE 5: GRAND FINAL WINNER REVEAL */}
        {scene === 'FINAL_REVEAL' && !emergencyActive && (
          <div className="w-full max-w-6xl flex flex-col items-center">
            {/* Stage 0: Intro Blackout Suspense */}
            {revealStep === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <div className="text-amber-400 font-mono text-lg tracking-widest uppercase mb-4">
                  BIONODE ’26 // THE MOMENT OF TRUTH
                </div>
                <h2 className="text-5xl lg:text-7xl font-black text-white font-mono tracking-tight mb-4">
                  FINAL RESULTS
                </h2>
                <p className="text-2xl text-cyan-300 font-mono tracking-widest uppercase mb-8">
                  AFTER TWO ROUNDS OF RIGOROUS EVALUATION...
                </p>
                <div className="inline-block px-8 py-4 rounded-2xl bg-amber-950/60 border border-amber-400/40 text-amber-200 text-2xl font-mono tracking-widest animate-pulse">
                  THE SCORES ARE IN
                </div>
              </motion.div>
            )}

            {/* Individual Reveal: 3rd Place */}
            {revealStep === 1 && finalTop3[2] && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, type: 'spring' }}
                className="w-full max-w-3xl flex flex-col items-center p-12 rounded-3xl bg-slate-900/90 border-2 border-amber-600/50 backdrop-blur-2xl shadow-[0_0_70px_rgba(217,119,6,0.3)] text-center"
              >
                <span className="text-7xl mb-4">🥉</span>
                <span className="text-base font-mono tracking-[0.3em] uppercase text-amber-500 font-bold mb-2">
                  BIONODE ’26
                </span>
                <span className="text-2xl font-mono text-slate-300 uppercase tracking-widest mb-4">
                  THIRD PLACE
                </span>
                <h3 className="text-4xl lg:text-6xl font-black text-white mb-4">
                  {finalTop3[2].team_name}
                </h3>
                <p className="text-lg text-cyan-300 font-mono mb-6">
                  {finalTop3[2].problem_title}
                </p>
                <div className="px-10 py-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-400 text-5xl lg:text-6xl font-black font-mono">
                  {finalTop3[2].final_score} <span className="text-3xl text-slate-400">/ 100</span>
                </div>
              </motion.div>
            )}

            {/* Individual Reveal: 2nd Place */}
            {revealStep === 2 && finalTop3[1] && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, type: 'spring' }}
                className="w-full max-w-3xl flex flex-col items-center p-12 rounded-3xl bg-slate-900/90 border-2 border-slate-300/50 backdrop-blur-2xl shadow-[0_0_70px_rgba(203,213,225,0.3)] text-center"
              >
                <span className="text-7xl mb-4">🥈</span>
                <span className="text-base font-mono tracking-[0.3em] uppercase text-slate-300 font-bold mb-2">
                  BIONODE ’26
                </span>
                <span className="text-2xl font-mono text-slate-300 uppercase tracking-widest mb-4">
                  SECOND PLACE // RUNNER UP
                </span>
                <h3 className="text-4xl lg:text-6xl font-black text-white mb-4">
                  {finalTop3[1].team_name}
                </h3>
                <p className="text-lg text-cyan-300 font-mono mb-6">
                  {finalTop3[1].problem_title}
                </p>
                <div className="px-10 py-4 rounded-2xl bg-slate-400/10 border border-slate-300/40 text-slate-100 text-5xl lg:text-6xl font-black font-mono">
                  {finalTop3[1].final_score} <span className="text-3xl text-slate-400">/ 100</span>
                </div>
              </motion.div>
            )}

            {/* Suspense Pause before Champion */}
            {revealStep === 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <div className="w-20 h-20 rounded-full border-4 border-amber-400/30 border-t-amber-400 animate-spin mx-auto mb-8" />
                <h3 className="text-3xl font-mono text-amber-300 tracking-widest uppercase mb-4">
                  PREPARING WINNER ANNOUNCEMENT
                </h3>
                <h2 className="text-5xl lg:text-7xl font-black text-white font-mono">
                  AND THE CHAMPION IS...
                </h2>
              </motion.div>
            )}

            {/* Stage 4: 🥇 1st Place CHAMPION */}
            {revealStep === 4 && finalTop3[0] && (
              <motion.div
                initial={{ opacity: 0, scale: 0.7, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 1.2, type: 'spring' }}
                className="w-full max-w-4xl flex flex-col items-center p-14 rounded-3xl bg-slate-900/90 border-4 border-amber-400 backdrop-blur-3xl shadow-[0_0_120px_rgba(245,158,11,0.5)] text-center relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-amber-500/10 via-transparent to-transparent pointer-events-none" />
                <span className="text-8xl mb-4 animate-bounce">🥇</span>
                <span className="text-base font-mono tracking-[0.4em] uppercase text-amber-400 font-black mb-2">
                  BIONODE ’26
                </span>
                <span className="text-3xl lg:text-4xl font-extrabold font-mono text-amber-300 uppercase tracking-widest mb-6">
                  OVERALL CHAMPION
                </span>
                <h3 className="text-5xl lg:text-7xl font-black text-white mb-4 tracking-tight drop-shadow-[0_0_30px_rgba(255,255,255,0.4)]">
                  {finalTop3[0].team_name}
                </h3>
                <p className="text-2xl text-cyan-300 font-mono mb-8">
                  {finalTop3[0].problem_title}
                </p>
                <div className="px-12 py-5 rounded-3xl bg-amber-400/20 border-2 border-amber-400 text-amber-300 text-6xl lg:text-7xl font-black font-mono">
                  {finalTop3[0].final_score} <span className="text-4xl text-slate-400">/ 100</span>
                </div>
              </motion.div>
            )}

            {/* Stage 5: Grand Podium */}
            {revealStep >= 5 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full flex flex-col items-center"
              >
                <div className="text-center mb-6">
                  <span className="px-6 py-2 rounded-full bg-amber-500/10 border border-amber-400/40 text-amber-300 text-sm font-mono tracking-widest uppercase">
                    OFFICIAL WINNER CEREMONY // BIONODE ’26
                  </span>
                  <h2 className="text-4xl lg:text-5xl font-black text-white font-mono mt-3">
                    GRAND PODIUM // TOP 3
                  </h2>
                </div>

                <div className="grid grid-cols-3 gap-6 w-full max-w-5xl items-end">
                  {/* Runner Up (2nd) */}
                  {finalTop3[1] && (
                    <motion.div
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="p-6 rounded-2xl bg-slate-900/80 border border-slate-300/40 flex flex-col items-center text-center shadow-lg h-[360px] justify-between"
                    >
                      <span className="text-5xl">🥈</span>
                      <div>
                        <span className="text-xs font-mono text-slate-300 tracking-wider">2ND PLACE</span>
                        <h4 className="text-2xl font-black text-white mt-1 line-clamp-2">
                          {finalTop3[1].team_name}
                        </h4>
                        <p className="text-xs text-cyan-300 font-mono mt-1">
                          {finalTop3[1].problem_title}
                        </p>
                      </div>
                      <div className="text-4xl font-black font-mono text-slate-100">
                        {finalTop3[1].final_score} <span className="text-lg text-slate-400">/ 100</span>
                      </div>
                    </motion.div>
                  )}

                  {/* Champion (1st) */}
                  {finalTop3[0] && (
                    <motion.div
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="p-8 rounded-3xl bg-slate-900/95 border-2 border-amber-400 flex flex-col items-center text-center shadow-[0_0_60px_rgba(245,158,11,0.35)] h-[430px] justify-between"
                    >
                      <span className="text-7xl">🥇</span>
                      <div>
                        <span className="text-xs font-mono text-amber-400 tracking-widest font-black">CHAMPION</span>
                        <h4 className="text-3xl font-black text-white mt-1 line-clamp-2">
                          {finalTop3[0].team_name}
                        </h4>
                        <p className="text-sm text-cyan-300 font-mono mt-1">
                          {finalTop3[0].problem_title}
                        </p>
                      </div>
                      <div className="text-5xl font-black font-mono text-amber-300">
                        {finalTop3[0].final_score} <span className="text-xl text-slate-400">/ 100</span>
                      </div>
                    </motion.div>
                  )}

                  {/* 3rd Place */}
                  {finalTop3[2] && (
                    <motion.div
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="p-6 rounded-2xl bg-slate-900/80 border border-amber-600/40 flex flex-col items-center text-center shadow-lg h-[330px] justify-between"
                    >
                      <span className="text-4xl">🥉</span>
                      <div>
                        <span className="text-xs font-mono text-amber-500 tracking-wider">3RD PLACE</span>
                        <h4 className="text-2xl font-black text-white mt-1 line-clamp-2">
                          {finalTop3[2].team_name}
                        </h4>
                        <p className="text-xs text-cyan-300 font-mono mt-1">
                          {finalTop3[2].problem_title}
                        </p>
                      </div>
                      <div className="text-4xl font-black font-mono text-amber-400">
                        {finalTop3[2].final_score} <span className="text-lg text-slate-400">/ 100</span>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* SCENE 6: GRAND FINAL COMPLETE TABLE */}
        {scene === 'FINAL_TABLE' && !emergencyActive && (
          <div className="w-full max-w-6xl flex flex-col h-full justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-3xl font-extrabold text-white font-mono">
                  BIONODE ’26 FINAL RESULTS LEADERBOARD
                </h2>
                <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">
                  CUMULATIVE SCORING: ROUND 1 (/20) + ROUND 2 (/80) = TOTAL (/100)
                </p>
              </div>
              <div className="text-xs font-mono text-cyan-400 bg-cyan-950/50 px-3 py-1.5 rounded border border-cyan-500/30">
                DISPLAYING PAGE {tablePage + 1} OF {Math.max(1, Math.ceil(finalResults.length / 9))}
              </div>
            </div>

            <div className="w-full overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-950/60 backdrop-blur-xl flex-1 flex flex-col">
              <div className="grid grid-cols-12 gap-3 px-6 py-3 bg-slate-900/80 border-b border-cyan-500/20 text-xs font-mono font-bold text-cyan-300 tracking-widest uppercase">
                <span className="col-span-1">RANK</span>
                <span className="col-span-2">TEAM ID</span>
                <span className="col-span-4">TEAM NAME</span>
                <span className="col-span-2">PROBLEM</span>
                <span className="col-span-1 text-center">R1 /20</span>
                <span className="col-span-1 text-center">R2 /80</span>
                <span className="col-span-1 text-right">TOTAL</span>
              </div>

              <div className="divide-y divide-slate-800/60 flex-1">
                {finalResults
                  .slice(tablePage * 9, (tablePage + 1) * 9)
                  .map((team, idx) => {
                    const actualRank = team.rank || tablePage * 9 + idx + 1;
                    const isPodium = actualRank <= 3;
                    return (
                      <div
                        key={team.team_id}
                        className={`grid grid-cols-12 gap-3 px-6 py-3 items-center transition-colors text-sm font-mono ${
                          isPodium ? 'bg-amber-500/5' : 'hover:bg-cyan-500/5'
                        }`}
                      >
                        <span className={`col-span-1 font-black ${
                          actualRank === 1 ? 'text-amber-400' : actualRank === 2 ? 'text-slate-300' : actualRank === 3 ? 'text-amber-600' : 'text-cyan-400'
                        }`}>
                          {actualRank === 1 ? '🥇 01' : actualRank === 2 ? '🥈 02' : actualRank === 3 ? '🥉 03' : `#${String(actualRank).padStart(2, '0')}`}
                        </span>
                        <span className="col-span-2 text-slate-400 font-bold">
                          {team.team_id}
                        </span>
                        <span className="col-span-4 font-bold text-white truncate text-base">
                          {team.team_name}
                        </span>
                        <span className="col-span-2 text-slate-300 text-xs truncate">
                          {team.problem_title}
                        </span>
                        <span className="col-span-1 text-center text-slate-300 font-bold">
                          {team.round1_score}
                        </span>
                        <span className="col-span-1 text-center text-slate-300 font-bold">
                          {team.round2_score}
                        </span>
                        <span className="col-span-1 text-right font-black text-amber-300 text-lg">
                          {team.final_score}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="mt-4 flex justify-between items-center text-xs text-slate-500 font-mono">
              <span>BANNARI AMMAN INSTITUTE OF TECHNOLOGY // BIOTECHNOLOGY</span>
              <span>AUTO-SCROLLING ACTIVE</span>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Technical Ticker */}
      <footer className="relative z-20 flex items-center justify-between px-10 py-3 border-t border-cyan-500/15 bg-slate-950/60 backdrop-blur-md text-xs font-mono text-slate-400">
        <div className="flex items-center space-x-6">
          <span>EVENT: BIONODE ’26</span>
          <span>DATE: 22 SEP 2026</span>
          <span>VENUE: BIOTECHNOLOGY SEMINAR HALL</span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-cyan-300">BIOINFORMATICS & DATA ANALYTICS COMMUNITY</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-500">v2.6 COMMAND SYSTEM</span>
        </div>
      </footer>

      {/* Grand Cinematic Reveal Modal (One by One & All 45 Results) */}
      <GrandCinematicReveal
        teams={revealTeams}
        isOpen={showGrandModal}
        onClose={() => setShowGrandModal(false)}
        isProjectorMode={true}
      />
    </div>
  );
}
