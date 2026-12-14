'use client';

import React from 'react';
import { ShieldCheck, Database, Lock, Server, CheckCircle2, ArrowRight } from 'lucide-react';

export const MultiTenantSection: React.FC = () => {
  return (
    <section id="multi-tenant" className="section-padding bg-[#fafbfc] border-b border-slate-200/80">
      <div className="container-custom">
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="text-xs font-semibold text-emerald-700 font-sans tracking-wide">
            Cryptographic Data Isolation &amp; Governance
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2]">
            One University Platform. Strict Cryptographic Domain Isolation.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
            ASTRA operates with institutional enterprise security. A single campus deployment enforces automated role and department separation, PostgreSQL Row-Level Security (RLS), and zero unauthorized data leakage.
          </p>
        </div>

        {/* Visual Multi-Tenant Isolation Diagram */}
        <div className="mt-14 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900 font-display">PostgreSQL 16 + pgvector RLS Architecture</h4>
                <p className="text-xs text-slate-500">Row-Level Security enforced at the database connection pool</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 font-semibold">RLS Policies Enforced Active</span>
            </div>
          </div>

          {/* 3 University Domain Isolation Blocks */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Domain 1: Academic & Faculty */}
            <div className="p-5 rounded-xl border border-sky-200 bg-sky-50/40 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-sky-800 font-bold">DOMAIN ACAD-01</span>
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                </div>
                <h5 className="mt-3 text-base font-bold text-slate-900 font-display">Academic &amp; Faculty Desk</h5>
                <p className="mt-1 text-xs text-slate-500">Teaching &amp; Curriculum Operations</p>

                <div className="mt-5 space-y-2 text-xs font-mono text-slate-700">
                  <div className="p-2.5 rounded-lg bg-white border border-sky-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold">DOMAIN CONTEXT:</span>
                    <span className="font-semibold text-slate-900">faculty.curriculum</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-sky-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold">DATA ACCESS:</span>
                    <span className="text-sky-800 font-semibold">Verified Faculty &amp; Chairs</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-sky-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold">VECTOR INDEX:</span>
                    <span className="text-slate-600">faculty_syllabi_hnsw</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-sky-200 text-[11px] font-mono text-sky-800 font-semibold flex items-center justify-between">
                <span>Faculty Data → Authorized Faculty</span>
                <Lock className="h-3 w-3" />
              </div>
            </div>

            {/* Domain 2: Student Life */}
            <div className="p-5 rounded-xl border border-rose-200 bg-rose-50/40 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-rose-800 font-bold">DOMAIN STUD-01</span>
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                </div>
                <h5 className="mt-3 text-base font-bold text-slate-900 font-display">Student Life &amp; Enrolment</h5>
                <p className="mt-1 text-xs text-slate-500">Undergraduate &amp; Postgrad Cohorts</p>

                <div className="mt-5 space-y-2 text-xs font-mono text-slate-700">
                  <div className="p-2.5 rounded-lg bg-white border border-rose-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold">DOMAIN CONTEXT:</span>
                    <span className="font-semibold text-slate-900">student.records</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-rose-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold">DATA ACCESS:</span>
                    <span className="text-rose-800 font-semibold">Enrolled Students Only</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-rose-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold">VECTOR INDEX:</span>
                    <span className="text-slate-600">student_notices_hnsw</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-rose-200 text-[11px] font-mono text-rose-800 font-semibold flex items-center justify-between">
                <span>Student Records → Enrolled Cohorts</span>
                <Lock className="h-3 w-3" />
              </div>
            </div>

            {/* Domain 3: Governance & Administration */}
            <div className="p-5 rounded-xl border border-amber-200 bg-amber-50/40 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-amber-800 font-bold">DOMAIN GOV-01</span>
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                </div>
                <h5 className="mt-3 text-base font-bold text-slate-900 font-display">Governance &amp; Executive</h5>
                <p className="mt-1 text-xs text-slate-500">Campus Administration &amp; Deans</p>

                <div className="mt-5 space-y-2 text-xs font-mono text-slate-700">
                  <div className="p-2.5 rounded-lg bg-white border border-amber-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold">DOMAIN CONTEXT:</span>
                    <span className="font-semibold text-slate-900">admin.governance</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-amber-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold">DATA ACCESS:</span>
                    <span className="text-amber-800 font-semibold">Deans, Proctors &amp; Execs</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-amber-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold">VECTOR INDEX:</span>
                    <span className="text-slate-600">governance_policy_hnsw</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-amber-200 text-[11px] font-mono text-amber-800 font-semibold flex items-center justify-between">
                <span>Policy Data → Executive Staff</span>
                <Lock className="h-3 w-3" />
              </div>
            </div>
          </div>

          {/* Role Isolation Guarantee Banner */}
          <div className="mt-8 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-700">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0" />
              <span>
                <strong className="text-slate-900">Cryptographic Domain Boundary Guarantee:</strong> Even when an enrolled student executes an arbitrary RAG query, the database query executes under strict RBAC and tenant connection filters. Accessing restricted faculty or administrative records is mathematically prohibited.
              </span>
            </div>
            <div className="text-emerald-800 font-mono text-xs whitespace-nowrap font-bold bg-white px-2.5 py-1 rounded-md border border-emerald-200">
              RLS Policy 100% Tested
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
