'use client';

import React from 'react';
import {
  X,
  FileText,
  Printer,
  ShieldCheck,
  Award,
  CheckCircle2,
  TrendingUp,
  Building2,
  Users,
  Calendar,
  AlertTriangle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { NAACAuditReport } from '@/types';

interface NAACReportModalProps {
  report: NAACAuditReport;
  onClose: () => void;
}

export const NAACReportModal: React.FC<NAACReportModalProps> = ({ report, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-4xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#0a1128] text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-400/40 flex items-center justify-center text-amber-400">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                1-Click Institutional Accreditation Audit Dossier
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  NAAC SSR &middot; NBA READY
                </span>
              </h2>
              <p className="text-[11px] text-slate-400 font-mono">
                {report.institution_name} &middot; AY {report.academic_year}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-semibold transition-colors"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Report Content */}
        <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
          {/* Executive Summary Card */}
          <div className="rounded-2xl border-2 border-[#c5a880]/40 bg-gradient-to-r from-amber-50/60 via-white to-sky-50/40 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold uppercase tracking-wider mb-2 border border-amber-200">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  Institutional Quality Assurance Directorate
                </div>
                <h1 className="text-xl md:text-2xl font-serif font-bold text-slate-900">
                  Self-Study Report (SSR) Institutional Metric Assessment
                </h1>
                <p className="text-xs text-slate-600 mt-1">
                  Synthesized automatically from ASTRA Immutable Ledger, RBAC Hierarchy, Conflict Detector, and Broadcast Telemetry.
                </p>
              </div>

              <div className="text-center md:text-right flex-shrink-0 bg-white p-4 rounded-2xl border border-amber-200 shadow-xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Institutional Health Score
                </div>
                <div className="font-serif font-bold text-3xl text-amber-700 mt-0.5">
                  {report.institutional_health_score} <span className="text-base text-slate-400 font-sans font-normal">/ 4.00</span>
                </div>
                <div className="mt-1 text-[11px] font-bold text-emerald-700 flex items-center justify-center md:justify-end gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Grade A+ Projected
                </div>
              </div>
            </div>
          </div>

          {/* 4 Criteria Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Criterion 1 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700 font-bold text-xs">
                    C1
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-slate-900">Curricular Aspects &amp; Planning</h3>
                    <p className="text-[10px] text-slate-500">Criterion 1</p>
                  </div>
                </div>
                <span className="font-serif font-bold text-sm text-sky-700">
                  {report.criteria_1_curricular.score} / 4.00
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] text-slate-500">Academic Calendar Adherence</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {report.criteria_1_curricular.academic_calendar_adherence_percent}%
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] text-slate-500">Conflict-Free Scheduling</p>
                  <p className="font-bold text-emerald-700 text-sm mt-0.5">
                    {report.criteria_1_curricular.conflict_free_scheduling_rate}%
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed bg-sky-50/50 p-2.5 rounded-xl border border-sky-100">
                {report.criteria_1_curricular.summary}
              </p>
            </div>

            {/* Criterion 2 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold text-xs">
                    C2
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-slate-900">Teaching-Learning &amp; Evaluation</h3>
                    <p className="text-[10px] text-slate-500">Criterion 2</p>
                  </div>
                </div>
                <span className="font-serif font-bold text-sm text-emerald-700">
                  {report.criteria_2_teaching_learning.score} / 4.00
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] text-slate-500">Student-Faculty Ratio</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {report.criteria_2_teaching_learning.student_faculty_ratio}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] text-slate-500">Broadcast Dissemination Rate</p>
                  <p className="font-bold text-emerald-700 text-sm mt-0.5">
                    {report.criteria_2_teaching_learning.broadcast_delivery_rate_percent}%
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100">
                {report.criteria_2_teaching_learning.summary}
              </p>
            </div>

            {/* Criterion 3 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-bold text-xs">
                    C3
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-slate-900">Student Support &amp; Grievance Redressal</h3>
                    <p className="text-[10px] text-slate-500">Criterion 3</p>
                  </div>
                </div>
                <span className="font-serif font-bold text-sm text-amber-700">
                  {report.criteria_3_student_support.score} / 4.00
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] text-slate-500">Grievance SLA Compliance</p>
                  <p className="font-bold text-emerald-700 text-sm mt-0.5">
                    {report.criteria_3_student_support.grievance_redressal_sla_compliance_percent}%
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] text-slate-500">E-Certificates Issued</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {report.criteria_3_student_support.tamper_evident_certificates_issued}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed bg-amber-50/50 p-2.5 rounded-xl border border-amber-100">
                {report.criteria_3_student_support.summary}
              </p>
            </div>

            {/* Criterion 4 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-violet-50 border border-violet-200 flex items-center justify-center text-violet-700 font-bold text-xs">
                    C4
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-slate-900">Governance, Leadership &amp; Transparency</h3>
                    <p className="text-[10px] text-slate-500">Criterion 4</p>
                  </div>
                </div>
                <span className="font-serif font-bold text-sm text-violet-700">
                  {report.criteria_4_governance_practices.score} / 4.00
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] text-slate-500">Institutional Hierarchy Depth</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {report.criteria_4_governance_practices.rbac_institutional_hierarchy_depth} Tiers
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] text-slate-500">Immutable Audit Trail</p>
                  <p className="font-bold text-emerald-700 text-sm mt-0.5">
                    100% Active
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed bg-violet-50/50 p-2.5 rounded-xl border border-violet-100">
                {report.criteria_4_governance_practices.summary}
              </p>
            </div>
          </div>

          {/* Verification Hash & Signature Stamp */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5 text-center md:text-left">
              <p className="font-bold text-slate-800">
                Generated by ASTRA Decision Intelligence Subsystem
              </p>
              <p className="text-[11px] text-slate-500">
                Timestamp: {new Date(report.generated_at).toLocaleString('en-IN')} &middot; Tenant: {report.tenant_id}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-[11px] flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Validated for NAAC SSR Data Upload
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
