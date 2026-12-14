'use client';

import React from 'react';
import { XCircle, CheckCircle2, FileText, Mail, MessageSquare, AlertTriangle, ArrowRight, Sparkles, Database } from 'lucide-react';

export const ProblemSection: React.FC = () => {
  return (
    <section id="problem-overview" className="section-padding bg-[#f8fafc] border-b border-slate-200/80">
      <div className="container-custom">
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="text-xs font-semibold text-rose-600 font-sans tracking-wide">
            Campus Information Fragmentation
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2]">
            Universities are drowning in scattered documents, missed notices, and disconnected channels.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
            In modern institutions, critical announcements are fragmented across scanned circulars, WhatsApp groups, cluttered inboxes, and siloed ERP portals. Students miss deadlines, and administrators repeat manual labor.
          </p>
        </div>

        {/* Sophisticated Before vs After Comparison Grid */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* BEFORE: The Status Quo */}
          <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-6 sm:p-8 relative shadow-2xs">
            <div className="flex items-center justify-between pb-6 border-b border-rose-200">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-100 border border-rose-200 text-rose-600">
                  <XCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-display">The Traditional University</h3>
                  <span className="text-xs text-rose-700 font-semibold">Siloed, Manual &amp; Fragmented</span>
                </div>
              </div>
              <span className="text-[11px] font-mono text-rose-700 bg-rose-100 px-2.5 py-1 rounded-md border border-rose-200 font-semibold">
                Traditional Operations
              </span>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-rose-100 shadow-2xs">
                <FileText className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Unstructured Circulars & PDF Notice Boards</h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Important academic updates are trapped in scanned PDFs. Students must manually read pages to find dates relevant to their batch.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-rose-100 shadow-2xs">
                <MessageSquare className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Informal & Unverified WhatsApp Groups</h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Crucial schedules get distorted across informal chat groups without verification, leading to panic and misinformation.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-rose-100 shadow-2xs">
                <Mail className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Broadcast Fatigue & Ignored Inboxes</h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Administrators send generic mass blasts. Civil engineering students receive pharmacy notices, causing all emails to be ignored.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-rose-100 shadow-2xs">
                <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Venue Clashes & Schedule Collisions</h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Two departments book the main auditorium for the same date because campus events lack unified conflict detection.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* AFTER: The ASTRA Unified Solution */}
          <div className="rounded-2xl border border-sky-200 bg-sky-50/40 p-6 sm:p-8 relative shadow-sm">
            <div className="flex items-center justify-between pb-6 border-b border-sky-200">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-100 border border-sky-200 text-sky-700">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-display">The ASTRA Platform</h3>
                  <span className="text-xs text-sky-700 font-semibold">Unified, Intelligent & Role-Targeted</span>
                </div>
              </div>
              <span className="text-[11px] font-mono text-sky-700 bg-sky-100 px-2.5 py-1 rounded-md border border-sky-200 font-semibold">
                AFTER ASTRA
              </span>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-sky-100 shadow-2xs">
                <Database className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Multimodal Parsing & Semantic Entity Extraction</h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Upload any PDF, image circular, or document. ASTRA instantly extracts events, dates, target roles, deadlines, and action points.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-sky-100 shadow-2xs">
                <Sparkles className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Precision Role & Cohort Personalization</h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    A CSE 3rd-year student sees only their relevant exams, lab dates, and placement drives. Zero noise, 100% relevant context.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-sky-100 shadow-2xs">
                <ArrowRight className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">SmartBroadcast Multi-Channel Orchestration</h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Publish once, dispatch intelligently across Email, official WhatsApp Business API, and student portals with full delivery tracking.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-sky-100 shadow-2xs">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Automated Conflict Detection & Campus Memory</h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Detects overlapping schedules, duplicate circulars, and venue clashes before publishing, preserving institutional integrity.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
