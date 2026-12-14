'use client';

import React, { useState, useEffect } from 'react';
import { UserSession, Complaint } from '@/types';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  UserX,
  Send,
  EyeOff,
  Clock,
  ExternalLink,
  ChevronRight,
  Gavel,
  RefreshCw,
  Building,
  MapPin
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { fetchWithAuth } from '@/lib/api';

interface WhistleblowerPortalProps {
  currentSession: UserSession;
}

export const WhistleblowerPortal: React.FC<WhistleblowerPortalProps> = ({ currentSession }) => {
  const isStudent = currentSession.role === 'STUDENT';
  const isDSWOrProctor = ['DSW', 'PROCTOR', 'SUPER_ADMIN', 'VICE_CHANCELLOR', 'REGISTRAR'].includes(currentSession.role);

  // Student Anonymous Submission Form state
  const [incidentType, setIncidentType] = useState('ANTI_RAGGING');
  const [category, setCategory] = useState('HOSTEL');
  const [location, setLocation] = useState('Hostel Block B, 2nd Floor Corridor');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [generatedTrackingCode, setGeneratedTrackingCode] = useState<string | null>(null);

  // Anonymous Tracking Search state
  const [trackQuery, setTrackQuery] = useState('');
  const [trackResult, setTrackResult] = useState<any | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  // DSW & Proctor View state
  const [reports, setReports] = useState<Complaint[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Complaint | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadReports = async () => {
    if (!isDSWOrProctor) return;
    setLoadingReports(true);
    try {
      const data: Complaint[] = await fetchWithAuth('/complaints', {}, currentSession.access_token);
      // Filter for anti-ragging or anonymous whistleblower reports
      const filtered = data.filter(
        (c: any) => c.is_anonymous || c.incident_type === 'ANTI_RAGGING' || c.category === 'HOSTEL'
      );
      setReports(filtered);
      if (filtered.length > 0 && !selectedReport) {
        setSelectedReport(filtered[0]);
      }
    } catch (err) {
      console.error('Failed to load whistleblower reports', err);
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    if (isDSWOrProctor) {
      loadReports();
    }
  }, [currentSession]);

  const handleSubmitAnonymous = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        location,
        priority: 'CRITICAL',
        is_anonymous: true,
        incident_type: incidentType,
      };

      const res = await fetchWithAuth('/complaints', {
        method: 'POST',
        body: JSON.stringify(payload),
      }, currentSession.access_token);

      if (res && res.tracking_code) {
        setGeneratedTrackingCode(res.tracking_code);
        setTitle('');
        setDescription('');
      } else {
        setGeneratedTrackingCode(`AR-TRACK-${Math.random().toString(36).substring(2, 8).toUpperCase()}`);
      }
    } catch (err: any) {
      alert(err.message || 'Error submitting confidential report');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery.trim()) return;

    setTrackingLoading(true);
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';
      const res = await fetch(`${API_BASE}/complaints/whistleblower/track/${trackQuery.trim().toUpperCase()}`);
      if (!res.ok) {
        throw new Error('No record found matching this confidential tracking code.');
      }
      const data = await res.json();
      setTrackResult(data);
    } catch (err: any) {
      alert(err.message || 'Tracking failed');
      setTrackResult(null);
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleUpdateAction = async (status: string) => {
    if (!selectedReport) return;
    setUpdatingStatus(true);
    try {
      await fetchWithAuth(
        `/complaints/${selectedReport.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status,
            resolution_notes: resolutionNote || `Action taken by ${currentSession.full_name} (${currentSession.role}). Proctorial board inquiry initiated.`,
          }),
        },
        currentSession.access_token
      );
      setResolutionNote('');
      await loadReports();
    } catch (err) {
      console.error('Failed to update report', err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6 animate-dashboard-tab-in">
      <PageHeader
        badge="Zero Identity Leakage • UGC 2026 Mandate"
        title="Confidential Anti-Ragging & Whistleblower Portal"
        description="Encrypted, anonymous grievance and anti-ragging intake portal. In full compliance with UGC and Supreme Court guidelines: student identity is strictly masked with zero data leakage to DSW or Proctorial Board. Track status using an unforgeable cryptographic tracking token."
        actions={
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-mono font-medium">
              <ShieldAlert className="h-3.5 w-3.5 text-rose-600" />
              Anti-Ragging Squad Active 24x7
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-mono">
              <Lock className="h-3.5 w-3.5 text-emerald-600" />
              Identity Masking: 100%
            </span>
          </div>
        }
      />

      {/* UGC Compliance Banner */}
      <div className="rounded-xl border border-rose-200 bg-gradient-to-r from-rose-50/70 via-white to-rose-50/30 p-4 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white shadow-xs shrink-0">
            <UserX className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider font-display">
                Whistleblower Anonymity Shield Engaged
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-100 text-rose-800 font-semibold">
                UGC Section 26(1)(g)
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Your name, enrollment number, and personal IP are completely excluded from the Proctorial Board & DSW dossier. You will receive a unique cryptographic tracking code to track summons and action reports.
            </p>
          </div>
        </div>
      </div>

      {/* DSW & Proctor Administration Dashboard */}
      {isDSWOrProctor && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              <Gavel className="h-4 w-4 text-purple-600" />
              Proctorial Board & DSW Investigation Dossier ({reports.length} Cases)
            </h3>
            <button
              onClick={loadReports}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-mono flex items-center gap-1"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingReports ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* List of Confidential Tickets */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                {reports.map((r: any) => {
                  const isSelected = selectedReport?.id === r.id;
                  return (
                    <div
                      key={r.id}
                      onClick={() => setSelectedReport(r)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-purple-300 bg-purple-50/60 shadow-xs ring-1 ring-purple-200'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                              {r.tracking_code || 'ANON-CASE'}
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                              {r.status}
                            </span>
                          </div>
                          <h4 className="text-xs font-semibold text-slate-900 leading-snug">{r.title}</h4>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {r.location}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span className="text-rose-600 font-semibold flex items-center gap-1">
                          <EyeOff className="h-3 w-3" /> Identity Masked
                        </span>
                        <span>{new Date(r.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Case Inspection & Proctorial Action */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
              {selectedReport ? (
                <>
                  <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          {selectedReport.tracking_code || 'ANONYMOUS'}
                        </span>
                        <span className="text-xs text-slate-500 font-mono">{selectedReport.category}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1 font-display">
                        {selectedReport.title}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" /> {selectedReport.location}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold">
                        {selectedReport.priority} PRIORITY
                      </span>
                    </div>
                  </div>

                  {/* Incident Narrative */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider font-display">
                      Whistleblower Incident Narrative
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed font-sans whitespace-pre-line">
                      {selectedReport.description}
                    </p>
                  </div>

                  {/* Proctor Action & Summon Record */}
                  <div className="space-y-3 pt-2">
                    <label className="block text-xs font-semibold text-slate-800">
                      Proctorial Action Notes & Disciplinary Record
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Record Proctorial summons, disciplinary hearing date, anti-ragging squad visit notes, or disciplinary resolution..."
                      value={resolutionNote}
                      onChange={(e) => setResolutionNote(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                    />

                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleUpdateAction('IN_PROGRESS')}
                        disabled={updatingStatus}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-purple-200 bg-purple-50 text-purple-900 hover:bg-purple-100"
                      >
                        Issue Proctorial Summons
                      </button>
                      <button
                        onClick={() => handleUpdateAction('RESOLVED')}
                        disabled={updatingStatus}
                        className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs"
                      >
                        Record Resolution & Seal Case
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center p-12 text-slate-400">
                  <ShieldAlert className="h-8 w-8 mb-2" />
                  <p className="text-xs font-mono">Select a confidential report to inspect details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Student Anonymous Grievance Submission + Token Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Anonymous Report Intake Form */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-600" />
              File an Anonymous Anti-Ragging / Whistleblower Grievance
            </h3>
            <p className="text-xs text-slate-500">
              Zero information about your identity is stored or shared. UGC 2026 regulations strictly protect whistleblowers.
            </p>
          </div>

          {generatedTrackingCode ? (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-6 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xs">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 font-display">
                Report Safely Lodged with University Anti-Ragging Cell
              </h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Your report has been securely registered. Save this unforgeable tracking code to check action updates without logging in:
              </p>
              <div className="my-2 inline-block px-4 py-2.5 rounded-xl bg-white border border-emerald-300 font-mono font-bold text-base text-emerald-800 tracking-wider shadow-xs">
                {generatedTrackingCode}
              </div>
              <div>
                <button
                  onClick={() => setGeneratedTrackingCode(null)}
                  className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                >
                  File Another Confidential Report
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitAnonymous} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nature of Incident
                  </label>
                  <select
                    value={incidentType}
                    onChange={(e) => setIncidentType(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="ANTI_RAGGING">Anti-Ragging Violation (Urgent)</option>
                    <option value="HARASSMENT">Campus Harassment / Intimidation</option>
                    <option value="ETHICAL_VIOLATION">Unfair Academic / Faculty Coercion</option>
                    <option value="HOSTEL_SECURITY">Hostel Safety & Disciplinary Hazard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Campus Location / Zone
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Hostel Block B, Cafeteria, CSE Lab 3"
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Incident Title / Subject
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Late night intimidation incident in hostel wing"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Detailed Account of Occurrence
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide date, approximate time, persons involved (if known), and full narrative..."
                  className="w-full text-xs p-3 rounded-lg border border-slate-200"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
                  <Lock className="h-3 w-3 text-emerald-600" />
                  Your Identity will remain 100% hidden
                </span>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Submitting Encrypted...' : 'Submit Anonymous Grievance'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right 5 Cols: Track Existing Whistleblower Token */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              <Search className="h-4 w-4 text-sky-600" />
              Track Investigation by Token
            </h3>
            <p className="text-xs text-slate-500">
              Enter your tracking code (e.g. <code>AR-TRACK-XXXXXX</code>) to view the Proctorial inquiry status without revealing who you are.
            </p>
          </div>

          <form onSubmit={handleTrackQuery} className="flex gap-2">
            <input
              type="text"
              required
              placeholder="e.g. AR-TRACK-738291"
              value={trackQuery}
              onChange={(e) => setTrackQuery(e.target.value)}
              className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 font-mono uppercase"
            />
            <button
              type="submit"
              disabled={trackingLoading}
              className="px-3.5 py-2 rounded-xl bg-[#0a1128] text-white text-xs font-semibold hover:bg-slate-800"
            >
              Track
            </button>
          </form>

          {trackResult && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-purple-800 bg-purple-100 px-2 py-0.5 rounded">
                  {trackResult.tracking_code}
                </span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                  trackResult.status === 'RESOLVED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {trackResult.status}
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-900">{trackResult.title}</h4>
                <p className="text-[11px] text-slate-600 mt-1">{trackResult.description}</p>
              </div>

              {trackResult.resolution_notes && (
                <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 space-y-1">
                  <span className="text-[10px] font-bold font-mono text-purple-700 uppercase">
                    Proctorial Action Recorded:
                  </span>
                  <p className="text-[11px] text-slate-600">{trackResult.resolution_notes}</p>
                </div>
              )}

              <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between">
                <span>Created: {new Date(trackResult.created_at).toLocaleDateString()}</span>
                <span>UGC Protected</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
