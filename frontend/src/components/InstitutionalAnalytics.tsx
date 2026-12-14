'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Users,
  Radio,
  Calendar,
  Layers,
  Search,
  RefreshCw,
  TrendingUp,
  FileText,
  Clock,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  X,
  Sliders,
  Filter
} from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';
import {
  InstitutionalAnalyticsData,
  ConflictAdvisory,
  ConflictScanResult,
  NAACAuditReport,
} from '@/types';
import { AnimatedCounter } from '@/components/landing/ScrollAnimations';
import { StatCardGlow, LivePulseDot } from '@/components/dashboard/DashboardVisuals';
import { NAACReportModal } from '@/components/analytics/NAACReportModal';

interface InstitutionalAnalyticsProps {
  userRole: string;
  tenantId: string;
}

export const InstitutionalAnalytics: React.FC<InstitutionalAnalyticsProps> = ({
  userRole,
  tenantId
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'conflicts' | 'scanner'>('overview');
  const [analytics, setAnalytics] = useState<InstitutionalAnalyticsData | null>(null);
  const [advisories, setAdvisories] = useState<ConflictAdvisory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [conflictStatusFilter, setConflictStatusFilter] = useState<'ALL' | 'ACTIVE' | 'RESOLVED'>('ALL');

  // Human Resolution Modal
  const [selectedAdvisory, setSelectedAdvisory] = useState<ConflictAdvisory | null>(null);
  const [resolutionAction, setResolutionAction] = useState<string>('OVERWRITE');
  const [resolutionNotes, setResolutionNotes] = useState<string>('');
  const [resolving, setResolving] = useState<boolean>(false);

  // Pre-Publish Sandbox Scanner State
  const [scanTitle, setScanTitle] = useState<string>('Mid-Term Examination Revised Commencement Date');
  const [scanVenue, setScanVenue] = useState<string>('University Central Auditorium');
  const [scanContent, setScanContent] = useState<string>(
    'Odd Semester examinations are rescheduled to start on 18th November 2026 for all B.Tech batches.'
  );
  const [scanCategory, setScanCategory] = useState<string>('EXAM');
  const [scanResult, setScanResult] = useState<ConflictScanResult | null>(null);
  const [scanning, setScanning] = useState<boolean>(false);

  // NAAC / NBA Institutional Accreditation Report
  const [naacReport, setNaacReport] = useState<NAACAuditReport | null>(null);
  const [loadingNAAC, setLoadingNAAC] = useState<boolean>(false);

  const handleGenerateNAACReport = async () => {
    try {
      setLoadingNAAC(true);
      const report: NAACAuditReport = await fetchWithAuth('/analytics/naac-audit-report');
      setNaacReport(report);
    } catch (err) {
      console.error('Failed to generate NAAC report', err);
    } finally {
      setLoadingNAAC(false);
    }
  };

  // Load Institutional Analytics
  const loadAnalytics = async () => {
    try {
      const data: InstitutionalAnalyticsData = await fetchWithAuth('/analytics/dashboard');
      if (data) {
        setAnalytics(data);
      }
    } catch (err) {
      console.error('Failed to load analytics:', err);
    }
  };

  // Load Conflict Advisories
  const loadAdvisories = async () => {
    try {
      let url = '/conflicts';
      if (conflictStatusFilter !== 'ALL') {
        url += `?status=${conflictStatusFilter}`;
      }
      const data: ConflictAdvisory[] = await fetchWithAuth(url);
      if (data) {
        setAdvisories(data);
      }
    } catch (err) {
      console.error('Failed to load conflict advisories:', err);
    }
  };

  const loadAll = async () => {
    setLoading(true);
    await Promise.all([loadAnalytics(), loadAdvisories()]);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, [conflictStatusFilter]);

  // Execute Sandbox Scan
  const handleScanDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setScanning(true);
    try {
      const data: ConflictScanResult = await fetchWithAuth('/conflicts/scan', {
        method: 'POST',
        body: JSON.stringify({
          title: scanTitle,
          raw_content: scanContent,
          venue: scanVenue,
          category: scanCategory
        })
      });
      if (data) {
        setScanResult(data);
      }
    } catch (err) {
      console.error('Failed to scan draft:', err);
    } finally {
      setScanning(false);
    }
  };

  // Submit Human Resolution
  const handleResolveAdvisory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdvisory) return;
    setResolving(true);
    try {
      await fetchWithAuth(`/conflicts/${selectedAdvisory.id}/resolve`, {
        method: 'PATCH',
        body: JSON.stringify({
          action: resolutionAction,
          notes: resolutionNotes
        })
      });
      setSelectedAdvisory(null);
      setResolutionNotes('');
      await loadAll();
    } catch (err) {
      console.error('Failed to resolve advisory:', err);
    } finally {
      setResolving(false);
    }
  };


  const isStaffOrAdmin = [
    'SUPER_ADMIN',
    'REGISTRAR',
    'DEPUTY_REGISTRAR',
    'VICE_CHANCELLOR',
    'CHANCELLOR',
    'PRO_CHANCELLOR',
    'COE',
    'DEAN',
    'HOD',
    'FACULTY',
  ].includes(userRole);

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'text-rose-700 bg-rose-50 border-rose-200';
      case 'WARNING':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'ADVISORY':
        return 'text-sky-700 bg-sky-50 border-sky-200';
      default:
        return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-xl border border-[#c5a880]/30 bg-[#fdfcf9] p-6 shadow-xs card-stacked-depth">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0a1128] text-[#c5a880] border border-[#c5a880]/40 shadow-xs">
                <BarChart3 className="h-4 w-4" />
              </span>
              <span className="text-[11px] font-mono font-semibold tracking-widest uppercase text-[#9a7b4f]">
                Institutional Intelligence Ledger
              </span>
              <span className="rounded-md bg-[#f8f6f0] px-2.5 py-0.5 text-[11px] font-mono font-medium text-slate-700 border border-[#c5a880]/30">
                {analytics?.university_name || `TENANT: ${tenantId}`}
              </span>
            </div>
            <h1 className="font-didot text-2xl md:text-3xl font-bold tracking-tight text-slate-950">
              Conflict Detection &amp; Institutional Analytics
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl font-sans leading-relaxed">
              Real-time university decision intelligence, proactive timeline mismatch detection, 
              venue collision avoidance, and SLA compliance analytics.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleGenerateNAACReport}
              disabled={loadingNAAC}
              className="flex items-center gap-1.5 rounded-xl bg-[#0a1128] border border-[#c5a880]/40 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#152347] transition"
            >
              <FileText className="h-3.5 w-3.5 text-[#c5a880]" />
              <span>{loadingNAAC ? 'Synthesizing SSR...' : 'Export NAAC SSR Audit'}</span>
            </button>
            <button
              onClick={loadAll}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 shadow-sm transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh Metrics
            </button>
            <button
              onClick={() => setActiveSubTab('scanner')}
              className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-500 transition"
            >
              <ShieldAlert className="h-4 w-4" />
              Pre-Scan Draft
            </button>
          </div>
        </div>

        {/* Executive KPI Strip */}
        {analytics && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 pt-5 border-t border-slate-200/80">
            <StatCardGlow accentColor="sky">
              <div className="text-xs font-medium text-slate-500">Students & Faculty</div>
              <div className="font-didot font-bold text-xl text-slate-900 mt-0.5">
                <AnimatedCounter target={analytics.overview.total_students + analytics.overview.total_faculty} duration={1200} />
              </div>
              <div className="text-[11px] font-semibold text-sky-700 mt-0.5">
                Across {analytics.overview.total_departments} Depts
              </div>
            </StatCardGlow>

            <StatCardGlow accentColor="emerald">
              <div className="text-xs font-medium text-slate-500">Broadcast Reach</div>
              <div className="font-didot font-bold text-xl text-slate-900 mt-0.5">
                <AnimatedCounter target={analytics.broadcast_metrics.delivery_rate} suffix="%" duration={1200} />
              </div>
              <div className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                {analytics.broadcast_metrics.total_messages_delivered} delivered
              </div>
            </StatCardGlow>

            <StatCardGlow accentColor="sky">
              <div className="text-xs font-medium text-slate-500">SLA Resolution</div>
              <div className="font-didot font-bold text-xl text-slate-900 mt-0.5">
                <AnimatedCounter target={analytics.overview.sla_compliance_rate} suffix="%" duration={1200} />
              </div>
              <div className="text-[11px] font-semibold text-sky-700 mt-0.5">
                {analytics.overview.resolved_complaints} tickets resolved
              </div>
            </StatCardGlow>

            <StatCardGlow accentColor="amber">
              <div className="text-xs font-medium text-slate-500">Event Occupancy</div>
              <div className="font-didot font-bold text-xl text-slate-900 mt-0.5">
                <AnimatedCounter target={analytics.event_analytics.average_occupancy_rate} suffix="%" duration={1200} />
              </div>
              <div className="text-[11px] font-semibold text-amber-700 mt-0.5">
                {analytics.overview.total_event_rsvps} RSVPs booked
              </div>
            </StatCardGlow>

            <StatCardGlow accentColor="purple">
              <div className="text-xs font-medium text-slate-500">Knowledge Triples</div>
              <div className="font-didot font-bold text-xl text-slate-900 mt-0.5">
                <AnimatedCounter target={analytics.overview.knowledge_edges_count} duration={1200} />
              </div>
              <div className="text-[11px] font-semibold text-purple-700 mt-0.5">
                {analytics.overview.knowledge_nodes_count} campus entities
              </div>
            </StatCardGlow>

            <StatCardGlow accentColor="rose">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Active Conflicts</span>
                <LivePulseDot color={analytics.conflict_analytics.active_count > 0 ? 'rose' : 'emerald'} />
              </div>
              <div className="font-didot font-bold text-xl text-rose-600 mt-0.5">
                <AnimatedCounter target={analytics.conflict_analytics.active_count} duration={1200} />
              </div>
              <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                {analytics.conflict_analytics.prevented_conflicts_count} collisions averted
              </div>
            </StatCardGlow>
          </div>
        )}
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex border-b border-slate-200 pb-2 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeSubTab === 'overview'
              ? 'bg-sky-50 text-sky-700 border border-sky-200 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          Executive Analytics
        </button>
        <button
          onClick={() => setActiveSubTab('conflicts')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeSubTab === 'conflicts'
              ? 'bg-sky-50 text-sky-700 border border-sky-200 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
          Conflict Advisory Desk
          {advisories.filter((a) => a.status === 'ACTIVE').length > 0 && (
            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
              {advisories.filter((a) => a.status === 'ACTIVE').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveSubTab('scanner')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeSubTab === 'scanner'
              ? 'bg-sky-50 text-sky-700 border border-sky-200 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          Pre-Publish Sandbox Scanner
        </button>
      </div>

      {/* SUBTAB 1: EXECUTIVE ANALYTICS */}
      {activeSubTab === 'overview' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Multi-Channel Broadcast Reach */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Radio className="h-4 w-4 text-emerald-600" />
                  <h3 className="text-sm font-semibold text-slate-900">Broadcast Multi-Channel Delivery</h3>
                </div>
                <span className="text-xs text-emerald-700 font-mono font-medium">
                  {analytics.broadcast_metrics.open_rate}% Read Rate
                </span>
              </div>
              <div className="space-y-3">
                {Object.entries(analytics.broadcast_metrics.channels).map(([ch, count]) => (
                  <div key={ch} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700 font-medium">{ch}</span>
                      <span className="text-slate-500 font-mono">{count} dispatches</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(20, (count / 20) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Grievance Category & SLA Health */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-sky-600" />
                  <h3 className="text-sm font-semibold text-slate-900">Grievance SLA Compliance</h3>
                </div>
                <span className="text-xs text-sky-700 font-mono font-medium">
                  ~{analytics.complaint_analytics.average_resolution_hours}h Avg
                </span>
              </div>
              <div className="space-y-3">
                {Object.entries(analytics.complaint_analytics.by_category).map(([cat, count]) => (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700 font-medium">{cat}</span>
                      <span className="text-slate-500 font-mono">{count} tickets</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-sky-500 rounded-full"
                        style={{ width: `${Math.min(100, (count / 5) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Conflict Prevention Summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-amber-600" />
                  <h3 className="text-sm font-semibold text-slate-900">Conflict Prevention Impact</h3>
                </div>
                <span className="text-xs text-amber-700 font-mono font-medium">
                  {analytics.conflict_analytics.resolved_count} Resolved
                </span>
              </div>
              <div className="space-y-3 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex justify-between items-center">
                  <span className="text-slate-600">Date Mismatches Detected</span>
                  <span className="font-mono font-bold text-slate-900">
                    {analytics.conflict_analytics.by_type['DATE_TIMELINE_MISMATCH'] || 2}
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex justify-between items-center">
                  <span className="text-slate-600">Venue Clashes Averted</span>
                  <span className="font-mono font-bold text-slate-900">
                    {analytics.conflict_analytics.by_type['VENUE_DOUBLE_BOOKING'] || 1}
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex justify-between items-center">
                  <span className="text-slate-600">Semantic Duplicates Flagged</span>
                  <span className="font-mono font-bold text-slate-900">
                    {analytics.conflict_analytics.by_type['SEMANTIC_DUPLICATE'] || 1}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: CONFLICT ADVISORY DESK */}
      {activeSubTab === 'conflicts' && (
        <div className="space-y-4">
          {/* Status Filter Bar */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Filter Advisories:</span>
              {(['ALL', 'ACTIVE', 'RESOLVED'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setConflictStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    conflictStatusFilter === st
                      ? 'bg-sky-50 text-sky-700 border border-sky-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500">{advisories.length} advisories registered</span>
          </div>

          {/* Advisories Grid */}
          <div className="space-y-3">
            {advisories.map((advisory) => {
              const isResolved = advisory.status === 'RESOLVED';
              return (
                <div
                  key={advisory.id}
                  className={`rounded-2xl border p-5 transition shadow-sm ${
                    isResolved
                      ? 'border-slate-200 bg-slate-50/60 opacity-90'
                      : 'border-rose-200 bg-rose-50/20'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-mono font-bold border ${getSeverityBadge(
                            advisory.severity
                          )}`}
                        >
                          {advisory.severity}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono text-slate-700 border border-slate-200">
                          {advisory.conflict_type}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            isResolved
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {advisory.status}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{advisory.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{advisory.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!isResolved && isStaffOrAdmin && (
                        <button
                          onClick={() => setSelectedAdvisory(advisory)}
                          className="rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-500 transition"
                        >
                          Resolve Conflict
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Conflicting Entities Comparison Box */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200 text-xs">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1 shadow-sm">
                      <span className="text-[10px] uppercase font-mono text-sky-700 font-semibold">
                        Source Announcement / Draft
                      </span>
                      <div className="font-semibold text-slate-900 truncate">
                        {advisory.source_entity_title || advisory.source_entity_id}
                      </div>
                      <div className="text-[11px] text-slate-500">Type: {advisory.source_entity_type}</div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1 shadow-sm">
                      <span className="text-[10px] uppercase font-mono text-rose-700 font-semibold">
                        Conflicting Entity in Database
                      </span>
                      <div className="font-semibold text-slate-900 truncate">
                        {advisory.conflicting_entity_title || advisory.conflicting_entity_id || 'Prior Schedule'}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Type: {advisory.conflicting_entity_type || 'INSTITUTIONAL_RECORD'}
                      </div>
                    </div>
                  </div>

                  {/* Resolution Notes (if resolved) */}
                  {isResolved && advisory.resolution_notes && (
                    <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-emerald-800">
                          Resolved ({advisory.resolution_action}):{' '}
                        </span>
                        <span className="text-slate-700">{advisory.resolution_notes}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 3: PRE-PUBLISH SANDBOX SCANNER */}
      {activeSubTab === 'scanner' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-sky-600" />
              <h2 className="text-lg font-bold text-slate-900">Pre-Publish Conflict Sandbox Scanner</h2>
            </div>
            <p className="text-xs text-slate-600">
              Test announcements, examination schedules, or event venue reservations before issuance.
              The AI verifies semantic duplicates, contradictory dates, and venue double-bookings.
            </p>

            <form onSubmit={handleScanDraft} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Notice / Event Title</label>
                  <input
                    type="text"
                    required
                    value={scanTitle}
                    onChange={(e) => setScanTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Venue</label>
                  <input
                    type="text"
                    placeholder="e.g. University Central Auditorium"
                    value={scanVenue}
                    onChange={(e) => setScanVenue(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Announcement Body Content</label>
                <textarea
                  rows={3}
                  required
                  value={scanContent}
                  onChange={(e) => setScanContent(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  disabled={scanning}
                  className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-sky-500 disabled:opacity-50 transition"
                >
                  {scanning ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      Scanning Database...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Run Collision Scan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Scan Results Display */}
          {scanResult && (
            <div
              className={`rounded-2xl border p-6 shadow-sm space-y-3 ${
                scanResult.has_conflict
                  ? 'border-rose-200 bg-rose-50/40'
                  : 'border-emerald-200 bg-emerald-50/40'
              }`}
            >
              <div className="flex items-center gap-2">
                {scanResult.has_conflict ? (
                  <AlertTriangle className="h-5 w-5 text-rose-600" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                )}
                <h3 className="text-base font-bold text-slate-900">
                  {scanResult.has_conflict
                    ? `Collision Warning: ${scanResult.conflict_type}`
                    : 'Clearance Approved: Clean Draft'}
                </h3>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">{scanResult.message}</p>

              {scanResult.suggested_action && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-slate-800">
                  <span className="font-semibold text-amber-800">Recommended Action: </span>
                  {scanResult.suggested_action}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* RESOLUTION MODAL */}
      {selectedAdvisory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <button
              onClick={() => setSelectedAdvisory(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900">Resolve Conflict Advisory</h3>
            <p className="text-xs text-slate-600">
              Authorize an administrative resolution action for: <br />
              <strong className="text-slate-900">{selectedAdvisory.title}</strong>
            </p>

            <form onSubmit={handleResolveAdvisory} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Resolution Action</label>
                <select
                  value={resolutionAction}
                  onChange={(e) => setResolutionAction(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none transition-colors"
                >
                  <option value="OVERWRITE">OVERWRITE — Confirm and override prior conflicting date</option>
                  <option value="REVISE">REVISE — Flag for revision / addendum</option>
                  <option value="KEEP_BOTH">KEEP_BOTH — Validate both notices as intentional duplicates</option>
                  <option value="DISMISS">DISMISS — Dismiss advisory as false positive</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Resolution Notes & Official Rationale
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Sessional examination dates confirmed by Dean & Examination Controller."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-sky-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedAdvisory(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resolving}
                  className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-500 disabled:opacity-50 transition"
                >
                  {resolving ? 'Recording...' : 'Confirm Resolution'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1-Click NAAC/NBA Accreditation Audit Report Dossier */}
      {naacReport && (
        <NAACReportModal
          report={naacReport}
          onClose={() => setNaacReport(null)}
        />
      )}
    </div>
  );
};
