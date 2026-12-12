'use client';

import React, { useState } from 'react';
import {
  Download,
  Upload,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  FileDown,
  Layers,
  Sparkles,
} from 'lucide-react';
import { ImportValidationResult } from '@/lib/excel';

export default function ImportExportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<ImportValidationResult | null>(null);
  const [committing, setCommitting] = useState(false);
  const [commitMessage, setCommitMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setValidationResult(null);
      setCommitMessage('');
      setErrorMsg('');

      // Auto-trigger validation
      await validateFile(selectedFile);
    }
  };

  const validateFile = async (targetFile: File) => {
    try {
      setValidating(true);
      setErrorMsg('');
      const formData = new FormData();
      formData.append('file', targetFile);
      formData.append('action', 'validate');

      const res = await fetch('/api/admin/import', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error);
      }
      setValidationResult(data.validation);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setValidating(false);
    }
  };

  const handleCommitImport = async () => {
    if (!file) return;
    try {
      setCommitting(true);
      setErrorMsg('');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('action', 'commit');
      formData.append('admin_user', 'ADMIN');

      const res = await fetch('/api/admin/import', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error);
      }
      setCommitMessage(data.message);
      setValidationResult(null);
      setFile(null);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            ENTERPRISE DATA PIPELINE
          </div>
          <h1 className="text-2xl font-extrabold font-mono text-white">
            DATA IMPORT / EXPORT & BACKUP
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Import participant rosters via Excel/CSV with integrity checks. Download multi-sheet event archives and templates.
          </p>
        </div>

        <a
          href="/api/admin/export?type=backup"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black font-mono text-xs tracking-wider transition-all shadow-[0_0_20px_rgba(0,240,255,0.4)]"
        >
          <Layers className="w-4 h-4" />
          <span>DOWNLOAD COMPLETE EVENT DATA (7 SHEETS)</span>
        </a>
      </div>

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Import Section */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <Upload className="w-4 h-4 text-cyan-400" />
              BATCH PARTICIPANT ROSTER IMPORT (.XLSX / .CSV)
            </h2>

            <p className="text-xs text-slate-400">
              Upload an Excel (.xlsx) or CSV spreadsheet. The system validates mandatory fields, checks for duplicate team names or leader emails, and provides a preview before writing to the database.
            </p>

            {/* Drag and drop upload container */}
            <div className="relative border-2 border-dashed border-cyan-500/30 rounded-2xl p-8 text-center bg-slate-950/60 hover:border-cyan-400 transition-colors">
              <input
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <FileSpreadsheet className="w-12 h-12 text-cyan-400/60 mx-auto mb-3" />
              <div className="text-sm font-bold text-white font-mono">
                {file ? file.name : 'Click or drag & drop spreadsheet here'}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Supports .xlsx or .csv formatted with standard participant columns
              </p>
            </div>

            {validating && (
              <div className="text-xs font-mono text-cyan-300 animate-pulse flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                Analyzing spreadsheet columns and validating duplicate records...
              </div>
            )}

            {commitMessage && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{commitMessage}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-mono">
                {errorMsg}
              </div>
            )}

            {/* Validation Preview Card */}
            {validationResult && (
              <div className="p-5 rounded-xl bg-slate-950 border border-cyan-500/20 space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Validation Status:</span>
                  {validationResult.valid ? (
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      PASSED ({validationResult.totalRows} valid rows)
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-400 font-bold flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      FAILED ({validationResult.errors.length} errors found)
                    </span>
                  )}
                </div>

                {validationResult.errors.length > 0 && (
                  <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 space-y-1 max-h-40 overflow-y-auto">
                    <div className="font-bold uppercase text-[10px] text-red-400">
                      Integrity Errors:
                    </div>
                    {validationResult.errors.map((err, i) => (
                      <div key={i} className="text-[11px]">
                        • {err}
                      </div>
                    ))}
                  </div>
                )}

                {/* Preview rows */}
                {validationResult.previewRows.length > 0 && (
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">
                      First 5 Preview Rows:
                    </div>
                    <div className="space-y-1.5">
                      {validationResult.previewRows.map((row, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-300 flex justify-between"
                        >
                          <span className="font-bold text-white">
                            {row['Team Name'] || row['team_name']}
                          </span>
                          <span className="text-slate-400">{row['Leader Name']}</span>
                          <span className="text-cyan-400">{row['Track']}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {validationResult.valid && (
                  <button
                    onClick={handleCommitImport}
                    disabled={committing}
                    className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black font-mono text-xs tracking-wider transition-all disabled:opacity-50"
                  >
                    {committing
                      ? 'IMPORTING TO DATABASE...'
                      : `CONFIRM & IMPORT ${validationResult.totalRows} TEAMS`}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Templates & Exports */}
        <div className="lg:col-span-5 space-y-6">
          {/* Templates */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <FileDown className="w-4 h-4 text-teal-400" />
              DOWNLOAD OFFICIAL IMPORT TEMPLATES
            </h2>

            <div className="space-y-2.5">
              <a
                href="/api/admin/export?template=teams"
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-cyan-500/15 hover:border-cyan-400/40 text-xs font-mono transition-colors group"
              >
                <div>
                  <div className="font-bold text-white group-hover:text-cyan-300">
                    teams_import_template.xlsx
                  </div>
                  <div className="text-[11px] text-slate-400">Team, leader & member column schema</div>
                </div>
                <Download className="w-4 h-4 text-cyan-400" />
              </a>

              <a
                href="/api/admin/export?template=problems"
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-cyan-500/15 hover:border-cyan-400/40 text-xs font-mono transition-colors group"
              >
                <div>
                  <div className="font-bold text-white group-hover:text-cyan-300">
                    problems_import_template.xlsx
                  </div>
                  <div className="text-[11px] text-slate-400">10 problem statements format</div>
                </div>
                <Download className="w-4 h-4 text-cyan-400" />
              </a>

              <a
                href="/api/admin/export?template=evaluation"
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-cyan-500/15 hover:border-cyan-400/40 text-xs font-mono transition-colors group"
              >
                <div>
                  <div className="font-bold text-white group-hover:text-cyan-300">
                    evaluation_template.xlsx
                  </div>
                  <div className="text-[11px] text-slate-400">Criteria scoring matrix template</div>
                </div>
                <Download className="w-4 h-4 text-cyan-400" />
              </a>
            </div>
          </div>

          {/* Individual Exports */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-cyan-500/20 backdrop-blur-md space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <Download className="w-4 h-4 text-amber-400" />
              INDIVIDUAL SPREADSHEET EXPORTS
            </h2>

            <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
              <a
                href="/api/admin/export?type=teams"
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white flex items-center justify-between"
              >
                <span>EXPORT TEAMS</span>
                <Download className="w-3.5 h-3.5 text-cyan-400" />
              </a>

              <a
                href="/api/admin/export?type=problems"
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white flex items-center justify-between"
              >
                <span>EXPORT PROBLEMS</span>
                <Download className="w-3.5 h-3.5 text-cyan-400" />
              </a>

              <a
                href="/api/admin/export?type=assignments"
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white flex items-center justify-between"
              >
                <span>EXPORT MAPPINGS</span>
                <Download className="w-3.5 h-3.5 text-cyan-400" />
              </a>

              <a
                href="/api/admin/export?type=round1"
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white flex items-center justify-between"
              >
                <span>EXPORT R1 SCORES</span>
                <Download className="w-3.5 h-3.5 text-cyan-400" />
              </a>

              <a
                href="/api/admin/export?type=round2"
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white flex items-center justify-between"
              >
                <span>EXPORT R2 SCORES</span>
                <Download className="w-3.5 h-3.5 text-cyan-400" />
              </a>

              <a
                href="/api/admin/export?type=final"
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white flex items-center justify-between"
              >
                <span>EXPORT FINAL RANKS</span>
                <Download className="w-3.5 h-3.5 text-cyan-400" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
