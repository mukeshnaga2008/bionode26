'use client';

import React, { useEffect } from 'react';
import { CheckCircle2, Download, ArrowLeft, Calendar, Clock, MapPin, Sparkles, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { RegistrationRecord } from '@/lib/db';

interface RegistrationSuccessModalProps {
  registration: RegistrationRecord | null;
  onClose: () => void;
}

export default function RegistrationSuccessModal({ registration, onClose }: RegistrationSuccessModalProps) {
  useEffect(() => {
    if (registration) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00F0FF', '#0DDFBA', '#E6C875'],
      });
    }
  }, [registration]);

  if (!registration) return null;

  const handleDownloadPass = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const passHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>BIONODE '26 Pass - ${registration.registration_id}</title>
        <style>
          body { font-family: system-ui, sans-serif; background: #050811; color: #f0f6ff; padding: 40px; }
          .pass { max-width: 600px; margin: 0 auto; border: 2px solid #00f0ff; border-radius: 16px; padding: 32px; background: #0a1128; box-shadow: 0 0 30px rgba(0,240,255,0.3); }
          .inst { color: #8899b0; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; margin: 0; }
          .title { color: #00f0ff; font-size: 32px; margin: 8px 0; font-family: monospace; }
          .id-badge { background: rgba(0,240,255,0.15); border: 1px solid #00f0ff; color: #00f0ff; font-size: 24px; font-weight: bold; padding: 10px 20px; display: inline-block; border-radius: 8px; margin: 20px 0; font-family: monospace; }
          .field { margin-bottom: 12px; }
          .label { color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; }
          .val { color: #fff; font-size: 16px; font-weight: 600; margin-top: 2px; }
          .footer { margin-top: 24px; border-top: 1px solid #1e293b; padding-top: 16px; text-align: center; color: #64748b; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="pass">
          <p class="inst">BANNARI AMMAN INSTITUTE OF TECHNOLOGY • BIT SATHY</p>
          <p class="inst">BIOINFORMATICS & DATA ANALYTICS COMMUNITY</p>
          <h1 class="title">BIONODE ’26 PASS</h1>
          
          <div class="id-badge">${registration.registration_id}</div>

          <div class="field">
            <div class="label">Team Name</div>
            <div class="val">${registration.team_name}</div>
          </div>
          <div class="field">
            <div class="label">Team Leader</div>
            <div class="val">${registration.leader_name} (${registration.leader_register_number}) — ${registration.leader_department}</div>
          </div>
          <div class="field">
            <div class="label">Team Size</div>
            <div class="val">${registration.team_size} Participant(s)</div>
          </div>
          <div class="field">
            <div class="label">Selected Track</div>
            <div class="val" style="color: #00f0ff;">${registration.selected_track}</div>
          </div>
          <div class="field">
            <div class="label">Event Schedule</div>
            <div class="val">22 September 2026 | 8:30 AM – 6:30 PM | Biotechnology Seminar Hall</div>
          </div>

          <div class="footer">
            Present this pass at event check-in. Tagline: DECODE LIFE. BUILD THE FUTURE.
          </div>
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(passHtml);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel w-full max-w-2xl rounded-3xl border border-[#00f0ff]/50 shadow-2xl p-6 sm:p-10 text-center animate-in zoom-in-95 duration-300 relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-72 bg-[#00f0ff]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-16 h-16 rounded-full bg-[#00f0ff]/20 border-2 border-[#00f0ff] flex items-center justify-center text-[#00f0ff] mx-auto mb-6 shadow-lg shadow-[#00f0ff]/30">
          <CheckCircle2 className="w-10 h-10 animate-bounce" />
        </div>

        <span className="text-xs font-mono text-[#0ddfba] uppercase tracking-widest font-bold">
          CONFIRMATION DISPATCHED
        </span>

        <h2 className="text-3xl sm:text-4xl font-black text-white font-mono uppercase glow-cyan my-2">
          REGISTRATION RECEIVED
        </h2>
        <p className="text-slate-300 text-sm sm:text-base font-semibold mb-6">
          Welcome to BIONODE ’26.
        </p>

        {/* Unique Registration ID Badge */}
        <div className="inline-block p-4 rounded-2xl bg-[#050811]/90 border border-[#00f0ff] shadow-inner mb-6">
          <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-widest">
            YOUR OFFICIAL REGISTRATION ID
          </span>
          <span className="text-3xl sm:text-4xl font-black font-mono text-[#00f0ff] glow-cyan">
            {registration.registration_id}
          </span>
        </div>

        {/* Ticket Summary Details */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 text-left space-y-3 mb-6 font-mono text-xs sm:text-sm">
          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">TEAM NAME:</span>
            <span className="text-white font-bold">{registration.team_name}</span>
          </div>

          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">TEAM LEADER:</span>
            <span className="text-white font-bold">{registration.leader_name}</span>
          </div>

          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">TEAM SIZE:</span>
            <span className="text-white font-bold">{registration.team_size} Participant(s)</span>
          </div>

          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">SELECTED TRACK:</span>
            <span className="text-[#00f0ff] font-bold">{registration.selected_track}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-[11px] text-slate-300">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0ddfba]" />
              <span>22 Sept 2026</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#0ddfba]" />
              <span>8:30 AM – 6:30 PM</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#0ddfba]" />
              <span>Biotech Hall</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-300 mb-6">
          Confirmation email dispatched to: <strong className="text-[#00f0ff]">{registration.leader_email}</strong>
          <br />
          <span className="text-slate-400 text-[11px] font-mono mt-1 block">
            Please keep your Registration ID for future communication and check-in.
          </span>
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={handleDownloadPass}
            className="btn-luminous-cyan px-6 py-3.5 rounded-xl text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 w-full sm:w-auto cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>DOWNLOAD REGISTRATION DETAILS</span>
          </button>

          <button
            onClick={onClose}
            className="px-6 py-3.5 rounded-xl text-xs font-bold tracking-widest uppercase text-slate-300 glass-panel hover:bg-[#00f0ff]/10 hover:text-[#00f0ff] border border-slate-700 w-full sm:w-auto flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO BIONODE ’26</span>
          </button>
        </div>
      </div>
    </div>
  );
}
