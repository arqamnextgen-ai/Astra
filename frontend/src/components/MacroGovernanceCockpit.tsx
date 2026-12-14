'use client';

import React, { useState } from 'react';
import { UserSession } from '@/types';
import {
  Crown,
  ShieldCheck,
  TrendingUp,
  Award,
  AlertTriangle,
  Building,
  Users,
  CheckCircle2,
  FileText,
  DollarSign,
  Landmark,
  Radio,
  Sparkles,
  Lock,
  ArrowUpRight,
  EyeOff,
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { LivePulseDot } from '@/components/dashboard/DashboardVisuals';

interface MacroGovernanceCockpitProps {
  currentSession: UserSession;
  onNavigate?: (tab: string) => void;
}

export const MacroGovernanceCockpit: React.FC<MacroGovernanceCockpitProps> = ({
  currentSession,
  onNavigate,
}) => {
  const [selectedAuditPeriod, setSelectedAuditPeriod] = useState('FY 2025-26');
  const [approvedDecisions, setApprovedDecisions] = useState<string[]>([
    'STRAT-2026-01',
    'AUDIT-2026-03',
  ]);

  const toggleDecisionApproval = (id: string) => {
    setApprovedDecisions((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const isChancellor = currentSession.role === 'CHANCELLOR';
  const isVC = currentSession.role === 'VICE_CHANCELLOR';
  const isRegistrar = currentSession.role === 'REGISTRAR';

  return (
    <div className="space-y-6 animate-dashboard-tab-in">
      <PageHeader
        badge="Zero Data Leakage • Tier-1 Institutional Governance"
        title={
          isChancellor
            ? "Chancellor's University Macro-Governance & Board Cockpit"
            : isVC
            ? "Vice-Chancellor's Executive Campus Cockpit"
            : isRegistrar
            ? "Registrar's Statutory Governance & Macro Cockpit"
            : "Executive Leadership Governance Cockpit"
        }
        description={
          isChancellor
            ? "High-level strategic approvals, annual audits, multi-faculty accreditation health, and endowment allocation. Confidential routine student marks and daily complaints are strictly filtered out (Zero Data Leakage policy)."
            : isVC
            ? "Executive campus cockpit with cross-departmental KPI comparisons, emergency alert oversight, and institutional operational telemetry."
            : isRegistrar
            ? "Statutory governance, university ordinances, Executive Council proceedings, and institutional compliance telemetry."
            : "Executive campus cockpit with cross-departmental KPI comparisons, emergency alert oversight, and institutional operational telemetry."
        }
        actions={
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50 text-amber-900 text-xs font-mono font-medium">
              <Crown className="h-3.5 w-3.5 text-amber-600" />
              {currentSession.institutional_id || currentSession.role} Authenticated
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-mono">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Audit Trail: Immutably Sealed
            </span>
          </div>
        }
      />

      {/* Zero Data Leakage Security Guard Banner */}
      <div className="rounded-xl border border-sky-200 bg-gradient-to-r from-sky-50/80 via-white to-sky-50/40 p-4 shadow-2xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white shadow-xs shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider font-display">
                Strict Role-Based Boundary Guard Active
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-100 text-emerald-800 font-semibold">
                Zero Data Leakage Verified
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Authorized view: Institutional macro-governance, strategic approvals, university KPI health. Individual classroom test scores and personal student counseling records are blocked.
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-500">
          <EyeOff className="h-3.5 w-3.5 text-slate-400" />
          <span>Routine records isolated</span>
        </div>
      </div>

      {/* Macro Institutional Health KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
              Total Enrolled Cohort
            </span>
            <Users className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-slate-900">15,480</span>
            <span className="text-xs font-medium text-emerald-600 flex items-center">
              <ArrowUpRight className="h-3 w-3" /> +12.4% YoY
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Across 8 Academic Faculties & 55+ Depts</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
              NAAC Accreditation Index
            </span>
            <Award className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-slate-900">3.68 / 4.0</span>
            <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
              Grade A++
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Institutional Audit Cycle IV Compliant</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
              Annual Research Grants
            </span>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-slate-900">₹42.8 Cr</span>
            <span className="text-xs font-medium text-emerald-600 flex items-center">
              <ArrowUpRight className="h-3 w-3" /> DST/SERB Approved
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">128 Funded Patent & Lab Projects</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
              Executive Concurrency Headroom
            </span>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-slate-900">15,000+</span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
              Redis Cached
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Zero downtime on exam result release</p>
        </div>
      </div>

      {/* Strategic Board Resolutions & Approval Cockpit */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-display">
                Strategic Executive Board Resolutions (Awaiting Sign-off)
              </h3>
              <p className="text-xs text-slate-500">
                Statutory approvals requiring Chancellor / Vice-Chancellor executive digital signature.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              Session: {selectedAuditPeriod}
            </span>
          </div>

          <div className="space-y-3">
            {[
              {
                id: 'STRAT-2026-01',
                title: 'Establishment of Advanced Center for Quantum Computing & AI',
                dept: 'Engineering & Technology',
                budget: '₹8.50 Cr',
                proposedBy: 'Dean (Faculty of Engineering)',
                urgency: 'HIGH',
                status: 'AWAITING_CHANCELLOR_SEAL',
              },
              {
                id: 'AUDIT-2026-03',
                title: 'Statutory Annual Institutional Governance & Financial Audit Report',
                dept: 'Finance Committee & Registrar',
                budget: 'Statutory Compliance',
                proposedBy: 'Chief Finance Officer',
                urgency: 'CRITICAL',
                status: 'AUDIT_VERIFIED',
              },
              {
                id: 'CURR-2026-08',
                title: 'NEP 2020 Framework Expansion & Multidisciplinary Honors Curriculum',
                dept: 'Academic Council',
                budget: 'Academic Re-structure',
                proposedBy: 'Academic Council Secretary',
                urgency: 'MEDIUM',
                status: 'PENDING_EXECUTIVE_DECREE',
              },
            ].map((item) => {
              const isApproved = approvedDecisions.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isApproved
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold font-mono text-slate-700">
                          {item.id}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {item.dept}
                        </span>
                        <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          Budget: {item.budget}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900">{item.title}</h4>
                      <p className="text-xs text-slate-500">
                        Submitted by: <strong className="text-slate-700">{item.proposedBy}</strong>
                      </p>
                    </div>

                    <button
                      onClick={() => toggleDecisionApproval(item.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 ${
                        isApproved
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-[#0a1128] text-white hover:bg-slate-800'
                      }`}
                    >
                      {isApproved ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approved & Sealed
                        </>
                      ) : (
                        <>
                          <Crown className="h-3.5 w-3.5 text-amber-400" /> Executive Approval
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Multi-Faculty Health Telemetry & Macro Comparison */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 font-display">
              Faculties KPI Comparison
            </h3>
            <p className="text-xs text-slate-500">Institutional health across main university faculties</p>
          </div>

          <div className="space-y-3">
            {[
              { faculty: 'Faculty of Engineering (CSE/ECE/ME)', score: 96, staff: 180, students: 5400, color: 'bg-sky-500' },
              { faculty: 'Faculty of Health Sciences & Medicine', score: 92, staff: 140, students: 3200, color: 'bg-emerald-500' },
              { faculty: 'Faculty of Computer Applications & IT', score: 89, staff: 95, students: 2800, color: 'bg-indigo-500' },
              { faculty: 'Faculty of Management & Commerce', score: 88, staff: 80, students: 2200, color: 'bg-purple-500' },
              { faculty: 'Faculty of Law & Humanities', score: 85, staff: 65, students: 1880, color: 'bg-amber-500' },
            ].map((fac) => (
              <div key={fac.faculty} className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 truncate">{fac.faculty}</span>
                  <span className="font-mono font-bold text-slate-900">{fac.score}% KPI</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`${fac.color} h-1.5 rounded-full transition-all duration-500`}
                    style={{ width: `${fac.score}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>{fac.staff} Faculty Members</span>
                  <span>{fac.students} Active Students</span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={() => onNavigate && onNavigate('analytics')}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1.5"
            >
              <span>Inspect Full Predictive Analytics</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
