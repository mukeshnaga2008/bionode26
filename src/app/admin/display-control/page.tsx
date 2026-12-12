'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Tv,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  ShieldAlert,
  ExternalLink,
  Sparkles,
  Maximize2,
} from 'lucide-react';
import { DisplayScene } from '@/lib/types';
import WinnerBgmManager from '@/components/WinnerBgmManager';

export default function DisplayControlPanel() {
  const [currentScene, setCurrentScene] = useState<DisplayScene>('DEFAULT');
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [emergencyMessage, setEmergencyMessage] = useState('PLEASE STAND BY — EVALUATION IN PROGRESS');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/realtime/state');
      const data = await res.json();
      if (data.success && data.state) {
        setCurrentScene(data.state.active_display_scene);
        setEmergencyActive(Boolean(data.state.emergency_active));
        setEmergencyMessage(data.state.emergency_message);
        setSoundEnabled(Boolean(data.state.sound_enabled));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 4000);
    return () => clearInterval(interval);
  }, []);

  const sendControl = async (payload: any) => {
    try {
      setLoading(true);
      const res = await fetch('/api/display/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback(`Sent command: ${payload.action || payload.scene || 'Updated'}`);
        setTimeout(() => setFeedback(''), 3000);
        fetchStatus();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const scenes: { id: DisplayScene; label: string; desc: string }[] = [
    { id: 'DEFAULT', label: 'EVENT LOOP', desc: 'Main BIONODE ’26 cinematic DNA loop with tagline & stats' },
    { id: 'ROUND1_REVEAL', label: 'ROUND 1 REVEAL', desc: 'Sequential Top 3 Round 1 reveal (🥉 3rd → 🥈 2nd → 🥇 1st)' },
    { id: 'ROUND1_TABLE', label: 'ROUND 1 TABLE', desc: 'Full dynamic leaderboard of all Round 1 scores /20' },
    { id: 'WAITING', label: 'ROUND 2 WAITING', desc: 'Stage standby: Round 2 Defence & Prototype Evaluation in progress' },
    { id: 'FINAL_REVEAL', label: 'FINAL WINNERS REVEAL', desc: 'Dramatic blackout, suspense riser & Grand Champion reveal /100' },
    { id: 'FINAL_TABLE', label: 'FINAL LEADERBOARD', desc: 'Grand 3D Podium & Complete cumulative ranking table /100' },
  ];

  const emergencyPresets = [
    'PLEASE STAND BY — EVALUATION IN PROGRESS',
    'TECHNICAL PAUSE — SESSION RESUMING SHORTLY',
    'RESULTS BEING VERIFIED BY JURY COMMITTEE',
    'PLEASE BE SEATED — CEREMONY COMMENCING',
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Tv className="w-3.5 h-3.5" />
            STAGE DISPLAY TELEMETRY
          </div>
          <h1 className="text-2xl font-extrabold font-mono text-white">
            LIVE PROJECTOR REMOTE CONTROLLER
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Remotely switch scenes, trigger sound cues, and deploy emergency standby screens on the stage LED screen.
          </p>
        </div>

        <a
          href="/display"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold transition-all shadow-[0_0_20px_rgba(0,240,255,0.2)]"
        >
          <Tv className="w-4 h-4" />
          <span>LAUNCH PROJECTOR WINDOW</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
        </a>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-cyan-950/80 border border-cyan-400/40 text-cyan-300 font-mono text-xs animate-pulse">
          ✓ {feedback}
        </div>
      )}

      {/* Current Active Scene Card */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-slate-400">
            CURRENT ACTIVE SCENE ON STAGE
          </div>
          <div className="text-3xl font-black font-mono text-cyan-300 mt-2 flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
            {currentScene}
          </div>
          <div className="text-xs text-slate-400 font-mono mt-1">
            {scenes.find((s) => s.id === currentScene)?.desc}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => sendControl({ action: 'REPLAY', scene: currentScene })}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition-colors"
            title="Replay the reveal sequence"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>REPLAY SCENE</span>
          </button>

          <button
            onClick={() => sendControl({ sound_enabled: !soundEnabled, action: 'TOGGLE_SOUND' })}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono transition-colors ${
              soundEnabled
                ? 'bg-cyan-500/20 border border-cyan-400/40 text-cyan-300'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>SOUND {soundEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Scene Dispatcher Grid */}
      <div className="space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-widest text-slate-400">
          SELECT SCENE TO BROADCAST
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {scenes.map((s) => {
            const isActive = currentScene === s.id;
            return (
              <button
                key={s.id}
                onClick={() => sendControl({ scene: s.id, action: `Switch to ${s.label}` })}
                className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between h-[160px] ${
                  isActive
                    ? 'bg-cyan-500/15 border-cyan-400/60 shadow-[0_0_25px_rgba(0,240,255,0.25)]'
                    : 'bg-slate-900/50 border-slate-800 hover:border-cyan-500/40 hover:bg-slate-900/80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider font-bold">
                      SCENE
                    </span>
                    {isActive && (
                      <span className="px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 text-[10px] font-mono font-bold">
                        LIVE NOW
                      </span>
                    )}
                  </div>
                  <div className="text-base font-bold font-mono text-white mt-1">
                    {s.label}
                  </div>
                  <div className="text-xs text-slate-400 mt-2 line-clamp-2">
                    {s.desc}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 mt-2 font-bold">
                  <Play className="w-3 h-3" />
                  <span>{isActive ? 'BROADCASTING' : 'TRIGGER ON LED'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Winner BGM Audio Management Suite */}
      <WinnerBgmManager />

      {/* Emergency Display States */}
      <div className="p-6 rounded-2xl bg-slate-900/50 border border-amber-500/30 backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-400">
            <ShieldAlert className="w-5 h-5" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider">
              EMERGENCY STANDBY BROADCAST
            </h2>
          </div>

          {emergencyActive ? (
            <button
              onClick={() => sendControl({ emergency: false, action: 'CLEAR_EMERGENCY' })}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.4)]"
            >
              ✓ RESUME NORMAL STAGE DISPLAY
            </button>
          ) : (
            <span className="text-xs font-mono text-slate-500">STANDBY DORMANT</span>
          )}
        </div>

        <p className="text-xs text-slate-400 font-mono">
          Immediately covers the stage projector with an urgent, high-contrast standby message while preserving the cinematic molecular background.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {emergencyPresets.map((preset) => (
            <button
              key={preset}
              onClick={() =>
                sendControl({
                  emergency: true,
                  emergency_message: preset,
                  action: `Deploy Standby: ${preset}`,
                })
              }
              className={`p-3 rounded-xl border text-left text-xs font-mono transition-all ${
                emergencyActive && emergencyMessage === preset
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-950/80 border-slate-800 hover:border-amber-500/40 text-slate-300'
              }`}
            >
              <div className="font-bold text-amber-400 mb-1">DEPLOY STANDBY:</div>
              <div>{preset}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
