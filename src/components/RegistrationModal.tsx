'use client';

import React, { useState, useEffect } from 'react';
import { X, Users, User, ShieldCheck, CheckCircle2, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { RegistrationRecord } from '@/lib/db';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedTrack?: string;
  onSuccess: (record: RegistrationRecord) => void;
}

export default function RegistrationModal({
  isOpen,
  onClose,
  preselectedTrack = '',
  onSuccess,
}: RegistrationModalProps) {
  const [activeTab, setActiveTab] = useState<'leader' | 'member1' | 'member2'>('leader');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    team_name: '',
    leader_name: '',
    leader_register_number: '',
    leader_department: '',
    leader_email: '',
    contact_number: '',

    member1_name: '',
    member1_register_number: '',
    member1_department: '',
    member1_email: '',

    member2_name: '',
    member2_register_number: '',
    member2_department: '',
    member2_email: '',

    selected_track: preselectedTrack || 'Digital Health & Medication Safety',
    declaration: false,
  });

  useEffect(() => {
    if (preselectedTrack) {
      setFormData((prev) => ({ ...prev, selected_track: preselectedTrack }));
    }
  }, [preselectedTrack]);

  if (!isOpen) return null;

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errorMessage) setErrorMessage('');
  };

  const tracks = [
    'Digital Health & Medication Safety',
    'Infectious Disease & Molecular Surveillance',
    'Genomic Diagnostics & Bio-Forensics',
    'Precision Biology & Genomic Intelligence',
    'Drug Discovery & Pharmaceutical Intelligence',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Client-side quick checks
    if (!formData.team_name.trim()) {
      setErrorMessage('Please enter your Team Name.');
      setActiveTab('leader');
      return;
    }
    if (!formData.leader_name.trim() || !formData.leader_register_number.trim() || !formData.leader_email.trim() || !formData.contact_number.trim()) {
      setErrorMessage('Please complete all required Team Leader fields (*).');
      setActiveTab('leader');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(formData.leader_email)) {
      setErrorMessage('Please enter a valid Team Leader email address.');
      setActiveTab('leader');
      return;
    }
    const cleanPhone = formData.contact_number.replace(/[\s-]/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setErrorMessage('Please enter a valid 10-digit Indian Mobile Number for Contact Number.');
      setActiveTab('leader');
      return;
    }

    // Check Member 1 if entered
    if (formData.member1_name.trim()) {
      if (!formData.member1_register_number.trim() || !formData.member1_department.trim() || !formData.member1_email.trim()) {
        setErrorMessage('Please complete all Member 1 details or leave Member 1 Name empty for a solo entry.');
        setActiveTab('member1');
        return;
      }
      if (!/\S+@\S+\.\S+/.test(formData.member1_email)) {
        setErrorMessage('Please enter a valid Member 1 email address.');
        setActiveTab('member1');
        return;
      }
    }

    // Check Member 2 if entered
    if (formData.member2_name.trim()) {
      if (!formData.member1_name.trim()) {
        setErrorMessage('Member 1 details must be completed before adding Member 2.');
        setActiveTab('member1');
        return;
      }
      if (!formData.member2_register_number.trim() || !formData.member2_department.trim() || !formData.member2_email.trim()) {
        setErrorMessage('Please complete all Member 2 details or leave Member 2 Name empty.');
        setActiveTab('member2');
        return;
      }
      if (!/\S+@\S+\.\S+/.test(formData.member2_email)) {
        setErrorMessage('Please enter a valid Member 2 email address.');
        setActiveTab('member2');
        return;
      }
    }

    // Duplicate check within team
    const regNums = [
      formData.leader_register_number.trim().toUpperCase(),
      formData.member1_register_number.trim().toUpperCase(),
      formData.member2_register_number.trim().toUpperCase(),
    ].filter(Boolean);

    if (new Set(regNums).size !== regNums.length) {
      setErrorMessage('Duplicate register numbers detected within the team.');
      return;
    }

    if (!formData.declaration) {
      setErrorMessage('Please confirm the accuracy declaration checkbox before submitting.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to process registration.');
      }

      onSuccess(data.registration);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Server network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel w-full max-w-3xl rounded-3xl border border-[#00f0ff]/40 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 sm:p-8 bg-[#0a1128]/80 border-b border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono text-[#00f0ff] uppercase tracking-widest font-bold">
              BIONODE ’26 REGISTRATION PORTAL
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-mono uppercase glow-cyan">
              ENTER BIONODE ’26
            </h2>
            <p className="text-xs text-slate-400 mt-1">REGISTER YOUR TEAM (1–3 PARTICIPANTS)</p>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-xl bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="mx-6 sm:mx-8 mt-6 p-4 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {/* Track Selection */}
          <div>
            <label className="block text-xs font-mono text-[#0ddfba] uppercase tracking-wider mb-2 font-bold">
              SELECT YOUR TRACK *
            </label>
            <select
              value={formData.selected_track}
              onChange={(e) => handleInputChange('selected_track', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#050811] border border-[#00f0ff]/30 text-white text-xs sm:text-sm font-semibold focus:outline-none focus:border-[#00f0ff]"
            >
              {tracks.map((t, idx) => (
                <option key={t} value={t} className="bg-[#050811] text-white">
                  {idx + 1}. {t}
                </option>
              ))}
            </select>
          </div>

          {/* Team Name */}
          <div>
            <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1 font-bold">
              TEAM NAME *
            </label>
            <input
              type="text"
              placeholder="e.g. BioCore AI, GeneInnovators"
              value={formData.team_name}
              onChange={(e) => handleInputChange('team_name', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00f0ff]"
            />
          </div>

          {/* Member Tabs Header */}
          <div className="border-b border-slate-800 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('leader')}
              className={`px-4 py-2.5 text-xs font-bold font-mono tracking-wider border-b-2 transition-colors ${
                activeTab === 'leader'
                  ? 'border-[#00f0ff] text-[#00f0ff]'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              TEAM LEADER *
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('member1')}
              className={`px-4 py-2.5 text-xs font-bold font-mono tracking-wider border-b-2 transition-colors ${
                activeTab === 'member1'
                  ? 'border-[#0ddfba] text-[#0ddfba]'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              MEMBER 1 (OPTIONAL)
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('member2')}
              className={`px-4 py-2.5 text-xs font-bold font-mono tracking-wider border-b-2 transition-colors ${
                activeTab === 'member2'
                  ? 'border-[#e6c875] text-[#e6c875]'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              MEMBER 2 (OPTIONAL)
            </button>
          </div>

          {/* TAB 1: TEAM LEADER */}
          {activeTab === 'leader' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    LEADER NAME *
                  </label>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={formData.leader_name}
                    onChange={(e) => handleInputChange('leader_name', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00f0ff]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    REGISTER NUMBER *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 7376221BT101"
                    value={formData.leader_register_number}
                    onChange={(e) => handleInputChange('leader_register_number', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00f0ff] uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    DEPARTMENT *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Biotechnology, CS, ECE"
                    value={formData.leader_department}
                    onChange={(e) => handleInputChange('leader_department', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00f0ff]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    EMAIL ADDRESS *
                  </label>
                  <input
                    type="email"
                    placeholder="student@bitsathy.ac.in"
                    value={formData.leader_email}
                    onChange={(e) => handleInputChange('leader_email', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00f0ff]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                  CONTACT MOBILE NUMBER *
                </label>
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={formData.contact_number}
                  onChange={(e) => handleInputChange('contact_number', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00f0ff]"
                />
              </div>
            </div>
          )}

          {/* TAB 2: MEMBER 1 */}
          {activeTab === 'member1' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <p className="text-xs text-slate-400 font-mono">
                Leave empty if participating as a solo team leader.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    MEMBER 1 NAME
                  </label>
                  <input
                    type="text"
                    placeholder="Member 1 Full Name"
                    value={formData.member1_name}
                    onChange={(e) => handleInputChange('member1_name', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#0ddfba]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    REGISTER NUMBER
                  </label>
                  <input
                    type="text"
                    placeholder="Register Number"
                    value={formData.member1_register_number}
                    onChange={(e) => handleInputChange('member1_register_number', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#0ddfba] uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    DEPARTMENT
                  </label>
                  <input
                    type="text"
                    placeholder="Department Name"
                    value={formData.member1_department}
                    onChange={(e) => handleInputChange('member1_department', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#0ddfba]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={formData.member1_email}
                    onChange={(e) => handleInputChange('member1_email', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#0ddfba]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MEMBER 2 */}
          {activeTab === 'member2' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <p className="text-xs text-slate-400 font-mono">
                Optional third member. Max team size is 3 participants.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    MEMBER 2 NAME
                  </label>
                  <input
                    type="text"
                    placeholder="Member 2 Full Name"
                    value={formData.member2_name}
                    onChange={(e) => handleInputChange('member2_name', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#e6c875]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    REGISTER NUMBER
                  </label>
                  <input
                    type="text"
                    placeholder="Register Number"
                    value={formData.member2_register_number}
                    onChange={(e) => handleInputChange('member2_register_number', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#e6c875] uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    DEPARTMENT
                  </label>
                  <input
                    type="text"
                    placeholder="Department Name"
                    value={formData.member2_department}
                    onChange={(e) => handleInputChange('member2_department', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#e6c875]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                    EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={formData.member2_email}
                    onChange={(e) => handleInputChange('member2_email', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#e6c875]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Declaration Checkbox */}
          <div className="pt-4 border-t border-slate-800">
            <label className="flex items-start gap-3 cursor-pointer text-xs text-slate-300 leading-normal">
              <input
                type="checkbox"
                checked={formData.declaration}
                onChange={(e) => handleInputChange('declaration', e.target.checked)}
                className="mt-0.5 rounded border-slate-700 text-[#00f0ff] focus:ring-[#00f0ff]"
              />
              <span>
                I confirm that the information provided is accurate and that my team consists of no more than 3 participants.
              </span>
            </label>
          </div>

          {/* Submit CTA */}
          <div className="pt-2 flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl text-xs font-bold uppercase text-slate-400 hover:text-white"
            >
              CANCEL
            </button>

            <button
              type="submit"
              disabled={loading}
              className="btn-luminous-cyan px-8 py-3.5 rounded-xl text-xs font-black tracking-widest uppercase flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>PROCESSING REGISTRATION...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>SUBMIT REGISTRATION</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
