'use client';

import React, { useState } from 'react';
import { User, GraduationCap, Briefcase, ShieldAlert, CheckCircle2, Bell, Calendar, Sparkles } from 'lucide-react';

export const PersonalizationSection: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<'STUDENT' | 'HOD' | 'DEAN'>('STUDENT');

  const roleProfiles = {
    STUDENT: {
      title: 'Alex Mercer',
      role: 'Student (3rd Year, B.Tech CSE)',
      tenant: 'University Campus (IU001)',
      feedFocus: 'Cohort-Tailored Feed: Zero irrelevant noise, only my academic deliverables.',
      items: [
        {
          tag: 'EXAMINATION',
          title: 'CSE Semester VI Practical Exam Schedule',
          date: 'May 15, 2026',
          status: 'Hall B • Turing Lab',
          urgency: 'HIGH',
        },
        {
          tag: 'PLACEMENT DRIVE',
          title: 'Campus Internship Recruitment Shortlist',
          date: 'Application closes May 20',
          status: 'Eligible: CSE Batch 2026',
          urgency: 'CRITICAL',
        },
        {
          tag: 'SUBMISSION',
          title: 'AI & Machine Learning Lab Journal Submission',
          date: 'Deadline: May 10',
          status: 'Submit to Dr. A. Sharma',
          urgency: 'MEDIUM',
        },
        {
          tag: 'CAMPUS EVENT',
          title: 'Annual Tech Symposium: HackCampus 2026',
          date: 'Auditorium • May 22',
          status: 'QR Pass Generated',
          urgency: 'LOW',
        },
      ],
      assistantPrompt: '"What are my pending assignments before May 15?"',
      assistantResponse: 'You have 1 pending lab journal for CSE 601 due on May 10. Hall ticket collection starts May 12.',
    },
    HOD: {
      title: 'Dr. A. Sharma',
      role: 'Head of Department (CSE)',
      tenant: 'University Campus (IU001)',
      feedFocus: 'Departmental Operations: Faculty workloads, conflict alerts, and broadcast dispatch.',
      items: [
        {
          tag: 'FACULTY WORKLOAD',
          title: 'Faculty Invigilation Duty Allocation for May 15 Exams',
          date: '14 Faculty Members Assigned',
          status: 'Pending HOD Approval',
          urgency: 'CRITICAL',
        },
        {
          tag: 'CONFLICT ALERT',
          title: 'Venue Conflict Detected: Turing Lab A double booked',
          date: 'May 16, 02:00 PM',
          status: 'Resolution Suggested: Reassign to Lab C',
          urgency: 'HIGH',
        },
        {
          tag: 'BROADCAST DISPATCH',
          title: 'SmartBroadcast Draft: Guest Lecture on Distributed Systems',
          date: 'Target: 240 Students',
          status: 'Ready for Dispatch',
          urgency: 'MEDIUM',
        },
        {
          tag: 'DEPARTMENT AUDIT',
          title: 'SLA Report: 94% Student Grievances Resolved',
          date: 'Weekly Department Metrics',
          status: 'SLA Compliant',
          urgency: 'LOW',
        },
      ],
      assistantPrompt: '"Are there any unresolved schedule conflicts in CSE this week?"',
      assistantResponse: '1 active conflict: Turing Lab A was requested by both IoT Lab and Database Lab on May 16 at 2 PM. Suggested fix ready.',
    },
    DEAN: {
      title: 'Dr. K. Verma',
      role: 'Dean (Faculty of Engineering)',
      tenant: 'University Campus (IU001)',
      feedFocus: 'Faculty-Wide Governance: Cross-departmental metrics, university circulars, and institutional audits.',
      items: [
        {
          tag: 'INSTITUTIONAL NOTICE',
          title: 'Faculty-Wide End-Semester Examination Master Circular',
          date: 'Affects 4,200 Engineering Students',
          status: 'Signed & Published',
          urgency: 'CRITICAL',
        },
        {
          tag: 'CROSS-DEPT ANALYTICS',
          title: 'Institutional Delivery Metric: 99.4% Delivery across 8 Departments',
          date: 'All Engineering Streams',
          status: 'Audited & Verified',
          urgency: 'MEDIUM',
        },
        {
          tag: 'SSO & COMPLIANCE',
          title: 'LDAP & Active Directory Synchronization Audit',
          date: '0 Access Violations',
          status: 'Tenant Security Guard OK',
          urgency: 'LOW',
        },
        {
          tag: 'GRIEVANCE ESCALATION',
          title: 'Hostel Wi-Fi Resolution SLA Compliance: 91.2%',
          date: 'Escalated to Chief Proctor',
          status: 'Resolved within 24h SLA',
          urgency: 'MEDIUM',
        },
      ],
      assistantPrompt: '"Summarize engineering faculty attendance and broadcast reach for May."',
      assistantResponse: 'All 8 departments published examination schedules. Average broadcast open rate is 92.1% across WhatsApp and Email.',
    },
  };

  const active = roleProfiles[selectedRole];

  return (
    <section className="section-padding bg-white border-b border-slate-200/80">
      <div className="container-custom">
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="text-xs font-semibold text-sky-700 font-sans tracking-wide">
            Role-Based Intelligence &amp; Delivery
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2]">
            Personalized campus intelligence. Never send everything to everyone.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
            Different university stakeholders require completely different context. See how ASTRA filters the institutional firehose into high-value, role-targeted intelligence.
          </p>
        </div>

        {/* Interactive Persona Selector Tabs */}
        <div className="mt-10 flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedRole('STUDENT')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all ${
              selectedRole === 'STUDENT'
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            <span>Student View (Alex Mercer — CSE 3rd Year)</span>
          </button>

          <button
            onClick={() => setSelectedRole('HOD')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all ${
              selectedRole === 'HOD'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            <span>Department HOD View (Dr. A. Sharma — CSE)</span>
          </button>

          <button
            onClick={() => setSelectedRole('DEAN')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all ${
              selectedRole === 'DEAN'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
            }`}
          >
            <ShieldAlert className="h-4 w-4" />
            <span>Faculty Dean View (Dr. K. Verma — Engineering)</span>
          </button>
        </div>

        {/* Live Role Simulation Window */}
        <div className="mt-6 bg-slate-50/70 p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-display text-lg font-bold text-slate-900">{active.title}</span>
                <span className="text-xs px-2.5 py-0.5 rounded-md bg-white text-slate-700 font-mono border border-slate-200 font-medium shadow-2xs">
                  {active.role}
                </span>
              </div>
              <p className="mt-1 text-xs text-sky-800 font-medium font-sans">{active.feedFocus}</p>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-[11px] font-mono text-slate-500 block font-semibold">TENANT AFFILIATION</span>
              <span className="text-xs font-mono text-emerald-700 font-semibold">{active.tenant}</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 4 Filtered Feed Items */}
            <div className="lg:col-span-7 space-y-3">
              <span className="text-[11px] font-mono text-slate-500 block mb-2 font-semibold">
                Personalized Notices &amp; Action Items ({active.items.length})
              </span>

              {active.items.map((item, idx) => (
                <div key={idx} className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-start justify-between gap-3 shadow-2xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                        item.urgency === 'CRITICAL' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                        item.urgency === 'HIGH' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {item.tag}
                      </span>
                      <span className="text-[11px] text-slate-500 font-mono">{item.date}</span>
                    </div>
                    <h5 className="text-xs font-semibold text-slate-900 font-sans">{item.title}</h5>
                    <p className="text-[11px] text-slate-500 font-mono">{item.status}</p>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                </div>
              ))}
            </div>

            {/* Right RAG Assistant Context for this persona */}
            <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-sky-200 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-mono text-sky-800 pb-3 border-b border-sky-100 font-semibold">
                <Sparkles className="h-4 w-4" />
                <span>ROLE-AWARE AI ASSISTANT CONTEXT</span>
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div>
                  <span className="text-[10px] font-mono text-slate-500 block mb-1 font-semibold">USER QUERY:</span>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 italic font-sans">
                    {active.assistantPrompt}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-sky-800 block mb-1 font-semibold">ASTRA RBAC-FILTERED ANSWER:</span>
                  <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-200 text-sky-950 leading-relaxed font-sans font-medium">
                    {active.assistantResponse}
                  </div>
                </div>

                <div className="pt-2 text-[10px] font-mono text-slate-500 flex items-center justify-between">
                  <span>Zero cross-department leak</span>
                  <span className="text-emerald-700 font-bold">RBAC Verified ✓</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
