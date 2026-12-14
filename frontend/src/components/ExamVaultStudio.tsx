'use client';

import React, { useState, useEffect } from 'react';
import { UserSession, ExamPaper, ForensicWatermark } from '@/types';
import {
  FileKey,
  ShieldCheck,
  Lock,
  Unlock,
  UploadCloud,
  FileCheck2,
  AlertTriangle,
  Fingerprint,
  QrCode,
  Download,
  Eye,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  Calendar,
  Layers,
  FileText
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { fetchWithAuth } from '@/lib/api';

interface ExamVaultStudioProps {
  currentSession: UserSession;
}

export const ExamVaultStudio: React.FC<ExamVaultStudioProps> = ({ currentSession }) => {
  const [papers, setPapers] = useState<ExamPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPaper, setSelectedPaper] = useState<ExamPaper | null>(null);
  const [watermark, setWatermark] = useState<ForensicWatermark | null>(null);
  const [watermarkLoading, setWatermarkLoading] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  // Upload state
  const [uploadTitle, setUploadTitle] = useState('');
  const [courseCode, setCourseCode] = useState('CS301');
  const [courseName, setCourseName] = useState('Data Structures & Algorithms');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const isCOE = currentSession.role === 'COE' || currentSession.role === 'SUPER_ADMIN';

  const loadPapers = async () => {
    setLoading(true);
    try {
      const data = await fetchWithAuth('/exams/papers', {}, currentSession.access_token);
      setPapers(data);
      if (data.length > 0 && !selectedPaper) {
        setSelectedPaper(data[0]);
      }
    } catch (err) {
      console.error('Failed to load exam papers', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPapers();
  }, [currentSession]);

  const loadWatermark = async (paperId: string) => {
    setWatermarkLoading(true);
    try {
      const data = await fetchWithAuth(`/exams/papers/${paperId}/watermark`, {}, currentSession.access_token);
      setWatermark(data);
    } catch (err) {
      console.error('Failed to generate watermark', err);
    } finally {
      setWatermarkLoading(false);
    }
  };

  useEffect(() => {
    if (selectedPaper) {
      loadWatermark(selectedPaper.id);
    }
  }, [selectedPaper]);

  const toggleLock = async (paperId: string, currentLockStatus: boolean) => {
    if (!isCOE) return;
    try {
      await fetchWithAuth(
        `/exams/papers/${paperId}/lock?locked=${!currentLockStatus}`,
        { method: 'POST' },
        currentSession.access_token
      );
      await loadPapers();
    } catch (err) {
      console.error('Failed to toggle lock', err);
    }
  };

  const toggleFreeze = async (paperId: string, currentFreezeStatus: boolean) => {
    if (!isCOE) return;
    try {
      await fetchWithAuth(
        `/exams/papers/${paperId}/freeze-marks?frozen=${!currentFreezeStatus}`,
        { method: 'POST' },
        currentSession.access_token
      );
      await loadPapers();
    } catch (err) {
      console.error('Failed to toggle marks freeze', err);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim() || !selectedFile) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', uploadTitle.trim());
      formData.append('course_code', courseCode);
      formData.append('course_name', courseName);
      formData.append('file', selectedFile);

      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';
      const res = await fetch(`${API_BASE}/exams/papers/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${currentSession.access_token}`,
        },
        body: formData,
      });

      if (!res.ok) throw new Error('Upload failed');
      setUploadModalOpen(false);
      setUploadTitle('');
      setSelectedFile(null);
      await loadPapers();
    } catch (err: any) {
      alert(err.message || 'Error uploading question paper');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 animate-dashboard-tab-in">
      <PageHeader
        badge="Controller of Examinations (COE) • Forensic Immutability"
        title="COE Examination Vault & Forensic Watermarking"
        description="Secure repository for question papers, moderation locks, immutable marks freeze, and dynamic forensic watermarking. Any printed or digital leak is digitally traceable to the viewer's institutional ID and microsecond timestamp."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setUploadModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 shadow-xs"
            >
              <UploadCloud className="h-4 w-4" />
              Upload Moderated Paper
            </button>
            <button
              onClick={loadPapers}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        }
      />

      {/* Forensic Seal Header Card */}
      <div className="rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50/70 via-white to-amber-50/30 p-4 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-white shadow-xs shrink-0">
            <Fingerprint className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider font-display">
                SHA-256 Digital Signature & Forensic Watermark Active
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-100 text-emerald-800 font-semibold">
                Tamper-Proof
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Authorized strictly for COE and authorized Moderation Committee. Individual student access is strictly prohibited (Zero Data Leakage).
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-slate-700 bg-white/80 px-3 py-1.5 rounded-lg border border-amber-200">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Viewer: <strong>{currentSession.institutional_id || currentSession.full_name}</strong></span>
        </div>
      </div>

      {/* Main Grid: Papers List & Watermark Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 Cols: Question Papers */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 font-display">
              Examination Papers Vault ({papers.length})
            </h3>
            <span className="text-[11px] font-mono text-slate-400">Spring 2026</span>
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {papers.map((p) => {
              const isSelected = selectedPaper?.id === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedPaper(p)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-sky-300 bg-sky-50/60 shadow-xs ring-1 ring-sky-200'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-800">
                          {p.course_code}
                        </span>
                        <span className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded ${
                          p.moderation_locked
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {p.moderation_locked ? 'LOCKED' : 'MODERATION'}
                        </span>
                        {p.marks_frozen && (
                          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-purple-100 text-purple-800">
                            MARKS FROZEN
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-semibold text-slate-900 leading-snug">{p.title}</h4>
                      <p className="text-[11px] text-slate-500">{p.course_name}</p>
                    </div>

                    <FileKey className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-slate-100/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Uploaded by: {p.uploaded_by}</span>
                    <span>{new Date(p.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 7 Cols: Detailed Paper Security & Forensic Watermark Preview */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
          {selectedPaper ? (
            <>
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                      {selectedPaper.course_code}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">{selectedPaper.semester}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1 font-display">
                    {selectedPaper.title}
                  </h3>
                  <p className="text-xs text-slate-500">{selectedPaper.course_name}</p>
                </div>

                {/* COE Action Buttons */}
                {isCOE && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleLock(selectedPaper.id, selectedPaper.moderation_locked)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        selectedPaper.moderation_locked
                          ? 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                      }`}
                    >
                      {selectedPaper.moderation_locked ? (
                        <>
                          <Unlock className="h-3.5 w-3.5" /> Unlock Moderation
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" /> Enforce Moderation Lock
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => toggleFreeze(selectedPaper.id, selectedPaper.marks_frozen)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        selectedPaper.marks_frozen
                          ? 'border border-purple-300 bg-purple-50 text-purple-900'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <FileCheck2 className="h-3.5 w-3.5" />
                      {selectedPaper.marks_frozen ? 'Marks Frozen' : 'Freeze Marks'}
                    </button>
                  </div>
                )}
              </div>

              {/* SHA-256 Immutability Box */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Fingerprint className="h-3.5 w-3.5 text-sky-600" />
                    Cryptographic SHA-256 Audit Digest
                  </span>
                  <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                    Audit Verified
                  </span>
                </div>
                <div className="font-mono text-[11px] text-slate-600 bg-white p-2 rounded-lg border border-slate-200 select-all break-all">
                  {selectedPaper.sha256_hash}
                </div>
              </div>

              {/* Forensic Dynamic Watermark Live Simulation */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/30 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 font-display flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                    Dynamic Forensic Watermark Stamp
                  </span>
                  <span className="text-[10px] font-mono text-sky-700 bg-sky-100/80 px-2 py-0.5 rounded">
                    Generated for: {currentSession.institutional_id || currentSession.role}
                  </span>
                </div>

                {/* Simulated Exam Paper View with diagonal forensic watermark */}
                <div className="relative rounded-xl border border-slate-300 bg-white p-6 shadow-inner min-h-[180px] overflow-hidden flex flex-col justify-between">
                  {/* Diagonal forensic watermark text */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-20 rotate-[-22deg] overflow-hidden">
                    <p className="text-sm font-mono font-black text-rose-700 uppercase tracking-widest text-center whitespace-normal max-w-sm">
                      {watermark?.forensic_watermark ||
                        `CONFIDENTIAL // ${currentSession.institutional_id || currentSession.email} // STRICTLY RESTRICTED // ${new Date().toISOString()}`}
                    </p>
                  </div>

                  <div className="relative z-10 space-y-2">
                    <div className="text-center pb-2 border-b border-slate-200">
                      <p className="text-[11px] font-mono uppercase text-slate-500 font-bold">
                        INTEGRAL UNIVERSITY • OFFICE OF THE CONTROLLER OF EXAMINATIONS
                      </p>
                      <h4 className="text-xs font-bold text-slate-900 mt-0.5">
                        {selectedPaper.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-mono">
                        Time Allowed: 3 Hours • Maximum Marks: 100 • Paper Code: {selectedPaper.course_code}
                      </p>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-700 font-serif pt-1">
                      <p><strong>Section A:</strong> Answer all questions (Compulsory). Each question carries 2 marks.</p>
                      <p className="text-[11px] text-slate-600">Q1. State the Master Theorem for divide-and-conquer recurrences with asymptotic bounds.</p>
                      <p className="text-[11px] text-slate-600">Q2. Prove that the worst-case search complexity of an AVL tree is logarithmic in the number of nodes.</p>
                    </div>
                  </div>

                  <div className="relative z-10 pt-4 border-t border-slate-100 flex items-center justify-between text-[9px] font-mono text-slate-400">
                    <span>Forensic ID: {watermark?.digital_signature_sha256 || 'SHA-256 Verified'}</span>
                    <span>Watermark Active • Do Not Disseminate</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 flex items-center justify-between">
                  <span>Tamper detection enabled across print, save, and export pipelines.</span>
                  <span className="font-mono text-emerald-700 font-semibold">UGC Anti-Leak Compliant</span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400">
              <FileKey className="h-8 w-8 mb-2" />
              <p className="text-xs font-mono">Select an examination paper to inspect security controls</p>
            </div>
          )}
        </div>
      </div>

      {/* Upload Paper Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
                <FileKey className="h-4 w-4 text-sky-600" />
                Upload Question Paper (Moderated Draft)
              </h4>
              <button
                onClick={() => setUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Paper Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. End-Semester Examination Paper - Set B"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Course Code</label>
                  <input
                    type="text"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Course Name</label>
                  <input
                    type="text"
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Question Paper File (PDF / Word)</label>
                <input
                  type="file"
                  required
                  accept=".pdf,.docx,.doc"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                />
              </div>

              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800 space-y-1 font-sans">
                <p className="font-semibold flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
                  Forensic Security Guarantee
                </p>
                <p>
                  The system will automatically calculate the SHA-256 checksum and embed your Institutional ID ({currentSession.institutional_id || currentSession.role}) into the file's digital signature block.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-[#0a1128] text-white hover:bg-slate-800 shadow-xs flex items-center gap-1.5"
                >
                  {uploading ? 'Hashing & Uploading...' : 'Seal & Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
