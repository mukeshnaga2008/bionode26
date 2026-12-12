'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Music,
  Upload,
  Play,
  Square,
  Volume2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RotateCcw,
  Trophy,
  Award,
  Medal,
} from 'lucide-react';

interface TrackStatus {
  rank: number;
  filename: string;
  exists: boolean;
  sizeBytes: number;
  sizeFormatted: string;
  url: string | null;
  updatedAt: string | null;
}

interface BgmState {
  winner_1: TrackStatus;
  winner_2: TrackStatus;
  winner_3: TrackStatus;
}

export default function WinnerBgmManager() {
  const [tracks, setTracks] = useState<BgmState | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingRank, setUploadingRank] = useState<number | null>(null);
  const [playingRank, setPlayingRank] = useState<number | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRefs = {
    1: useRef<HTMLInputElement | null>(null),
    2: useRef<HTMLInputElement | null>(null),
    3: useRef<HTMLInputElement | null>(null),
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/audio');
      const data = await res.json();
      if (data.success && data.tracks) {
        setTracks(data.tracks);
      }
    } catch (err: any) {
      console.error('Failed to load audio status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleFileUpload = async (rank: 1 | 2 | 3, file: File) => {
    try {
      setUploadingRank(rank);
      const formData = new FormData();
      formData.append('rank', String(rank));
      formData.append('file', file);

      const res = await fetch('/api/audio', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        showNotification(`Winner #${rank} BGM successfully installed!`, 'success');
        fetchStatus();
      } else {
        showNotification(data.error || 'Upload failed', 'error');
      }
    } catch (err: any) {
      showNotification(err.message || 'Upload error', 'error');
    } finally {
      setUploadingRank(null);
    }
  };

  const handlePlayPreview = (rank: 1 | 2 | 3) => {
    if (playingRank === rank) {
      // Stop current playback
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setPlayingRank(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    const trackKey = `winner_${rank}` as keyof BgmState;
    const track = tracks?.[trackKey];

    const audioUrl = track?.exists ? track.url! : `/audio/winner_${rank}.mp3`;
    const audio = new Audio(audioUrl);
    audio.volume = 0.9;
    audioRef.current = audio;

    audio.onended = () => {
      setPlayingRank(null);
    };

    audio.onerror = () => {
      showNotification(`No audio file found for Winner #${rank}. Procedural synth will play during ceremony.`, 'error');
      setPlayingRank(null);
    };

    audio.play()
      .then(() => setPlayingRank(rank))
      .catch((e) => {
        showNotification(`Could not play track: ${e.message}`, 'error');
        setPlayingRank(null);
      });
  };

  const handleReset = async (rank: 1 | 2 | 3) => {
    if (playingRank === rank && audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setPlayingRank(null);
    }

    try {
      const res = await fetch(`/api/audio?rank=${rank}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showNotification(`Winner #${rank} reset to procedural synthesizer.`, 'success');
        fetchStatus();
      }
    } catch (err: any) {
      showNotification(err.message, 'error');
    }
  };

  const trackConfig = [
    {
      rank: 1 as const,
      title: '1ST PLACE — CHAMPION',
      subtitle: 'Gold Trophy Reveal Track',
      filename: 'winner_1.mp3',
      icon: Trophy,
      color: 'from-amber-500/20 via-yellow-500/10 to-transparent',
      borderColor: 'border-yellow-500/40',
      badgeColor: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
      accentColor: 'text-yellow-400',
    },
    {
      rank: 2 as const,
      title: '2ND PLACE — 1ST RUNNER UP',
      subtitle: 'Silver Medal Reveal Track',
      filename: 'winner_2.mp3',
      icon: Award,
      color: 'from-slate-400/20 via-cyan-500/10 to-transparent',
      borderColor: 'border-cyan-400/40',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      accentColor: 'text-cyan-300',
    },
    {
      rank: 3 as const,
      title: '3RD PLACE — 2ND RUNNER UP',
      subtitle: 'Bronze Medal Reveal Track',
      filename: 'winner_3.mp3',
      icon: Medal,
      color: 'from-amber-700/20 via-orange-500/10 to-transparent',
      borderColor: 'border-amber-600/40',
      badgeColor: 'bg-amber-700/20 text-amber-300 border-amber-600/40',
      accentColor: 'text-amber-400',
    },
  ];

  return (
    <div className="p-6 rounded-2xl bg-slate-900/80 border border-cyan-500/30 backdrop-blur-xl shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cyan-500/20 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-400">
            <Music className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-bold font-mono tracking-wider text-cyan-300 flex items-center gap-2">
              WINNER BGM AUDIO SUITE
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-mono">
                CEREMONY READY
              </span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Upload custom background music for 1st, 2nd, and 3rd place grand reveals
            </p>
          </div>
        </div>

        {notification && (
          <div
            className={`text-xs font-mono px-4 py-2 rounded-xl flex items-center gap-2 animate-fade-in ${
              notification.type === 'success'
                ? 'bg-emerald-950/80 border border-emerald-500/40 text-emerald-300'
                : 'bg-red-950/80 border border-red-500/40 text-red-300'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400" />
            )}
            <span>{notification.message}</span>
          </div>
        )}
      </div>

      {/* Info Banner */}
      <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/20 text-xs font-mono text-cyan-200 flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">HOW IT WORKS DURING THE EVENT:</p>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            When you trigger the Grand Cinematic Reveal on the <span className="text-cyan-300 font-bold">LED Projector (/display)</span> or click <span className="text-cyan-300 font-bold">“Launch Grand Cinematic Reveal”</span> on the Results page, each winner's entrance will immediately play their custom BGM track!
            If a custom MP3 is not uploaded, our built-in procedural Web Audio synthesizer automatically plays triumphant orchestral brass & chimes.
          </p>
        </div>
      </div>

      {/* 3 Winner Audio Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {trackConfig.map((item) => {
          const trackKey = `winner_${item.rank}` as keyof BgmState;
          const track = tracks?.[trackKey];
          const isCustom = Boolean(track?.exists);
          const isPlaying = playingRank === item.rank;
          const isUploading = uploadingRank === item.rank;
          const Icon = item.icon;

          return (
            <div
              key={item.rank}
              className={`p-5 rounded-xl bg-gradient-to-b ${item.color} border ${item.borderColor} backdrop-blur-md flex flex-col justify-between space-y-4 relative overflow-hidden transition-all hover:scale-[1.01]`}
            >
              {/* Background Accent Glow */}
              <div className="absolute top-0 right-0 w-28 h-28 bg-white/5 rounded-full blur-2xl pointer-events-none" />

              {/* Title & Status */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full border ${item.badgeColor} font-bold flex items-center gap-1.5`}>
                    <Icon className="w-3.5 h-3.5" />
                    RANK #{item.rank}
                  </span>

                  {isCustom ? (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      CUSTOM MP3
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-950/60 border border-amber-500/30 text-amber-300 font-bold">
                      SYNTH FALLBACK
                    </span>
                  )}
                </div>

                <h3 className={`text-sm font-bold font-mono ${item.accentColor} tracking-wide`}>
                  {item.title}
                </h3>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  {item.subtitle}
                </p>

                <div className="mt-3 p-2.5 rounded-lg bg-slate-950/60 border border-white/5 font-mono text-[11px] space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Target File:</span>
                    <span className="text-slate-200 font-bold">{item.filename}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>File Size:</span>
                    <span className={isCustom ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                      {track?.sizeFormatted || 'Checking...'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRefs[item.rank]}
                  accept=".mp3,.wav,.ogg,.m4a,.aac"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(item.rank, file);
                    e.target.value = '';
                  }}
                />

                {/* Upload Button */}
                <button
                  onClick={() => fileInputRefs[item.rank].current?.click()}
                  disabled={isUploading}
                  className="w-full py-2 px-3 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploading ? 'Uploading...' : isCustom ? 'Replace BGM Audio' : 'Upload BGM Audio'}</span>
                </button>

                <div className="flex items-center gap-2">
                  {/* Test Play Button */}
                  <button
                    onClick={() => handlePlayPreview(item.rank)}
                    className={`flex-1 py-1.5 px-3 rounded-lg border font-mono text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      isPlaying
                        ? 'bg-amber-500 text-slate-950 border-amber-400 animate-pulse'
                        : 'bg-slate-950/80 hover:bg-slate-800 border-white/10 text-slate-300'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Square className="w-3 h-3 fill-current" />
                        <span>Stop Test</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>Test Play</span>
                      </>
                    )}
                  </button>

                  {/* Reset to Synth Fallback (if custom exists) */}
                  {isCustom && (
                    <button
                      onClick={() => handleReset(item.rank)}
                      title="Reset back to built-in synthesizer fallback"
                      className="p-2 rounded-lg bg-slate-950/80 hover:bg-red-950/60 border border-white/10 hover:border-red-500/40 text-slate-400 hover:text-red-400 transition-all"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Direct folder instruction */}
      <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
        <span>
          💡 <strong className="text-slate-300">Alternative Direct Drop:</strong> You can also paste audio files directly into the project folder:{' '}
          <code className="text-cyan-300">public/audio/winner_1.mp3</code>, <code className="text-cyan-300">winner_2.mp3</code>, <code className="text-cyan-300">winner_3.mp3</code>.
        </span>
        <button
          onClick={fetchStatus}
          className="text-cyan-400 hover:text-cyan-300 underline shrink-0 ml-4"
        >
          Refresh Status
        </button>
      </div>
    </div>
  );
}
