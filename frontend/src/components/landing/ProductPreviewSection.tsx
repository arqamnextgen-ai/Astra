'use client';

import React, { useState } from 'react';
import {
  Bell,
  Radio,
  Bot,
  Calendar,
  Network,
  BarChart3,
  Building2,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Sparkles
} from 'lucide-react';

interface ProductPreviewSectionProps {
  onLaunchPlatformTab: (tab: string) => void;
}

export const ProductPreviewSection: React.FC<ProductPreviewSectionProps> = ({
  onLaunchPlatformTab,
}) => {
  const [activeScreen, setActiveScreen] = useState<'notices' | 'broadcast' | 'assistant' | 'events' | 'graph' | 'analytics'>('notices');

  const screens = [
    {
      id: 'notices' as const,
      label: 'Notice Feed',
      icon: Bell,
      title: 'Institutional Notice Feed with OCR Metadata',
      description: 'Role-targeted feed with automated urgency tags, deadline counters, and document attachments.',
      stats: '42 Active Notices • 99.4% Delivery',
      content: (
        <div className="space-y-3">
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/50 flex items-start justify-between shadow-2xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded-md border border-rose-200">CRITICAL</span>
                <span className="text-xs font-mono text-slate-500">Campus Academic Office • Notice #UNI-2026-99</span>
              </div>
              <h5 className="text-sm font-semibold text-slate-900">End-Semester Examinations Schedule Released</h5>
              <p className="text-xs text-slate-600">Audience: CSE 3rd Year • Commences 15 May 2026 • Turing Labs & Hall B</p>
            </div>
            <span className="text-xs font-mono text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Live Active</span>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between shadow-2xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-md border border-amber-200">HIGH</span>
                <span className="text-xs font-mono text-slate-500">Department of CSE • Circular #HOD-CSE-14</span>
              </div>
              <h5 className="text-sm font-semibold text-slate-900">AI Lab Journal Submission & Viva Voce</h5>
              <p className="text-xs text-slate-600">Audience: B.Tech CSE Sections A & B • Deadline: 10 May 2026, 05:00 PM</p>
            </div>
            <span className="text-xs font-mono text-slate-500 font-medium">3 Days Left</span>
          </div>
        </div>
      ),
    },
    {
      id: 'broadcast' as const,
      label: 'SmartBroadcast',
      icon: Radio,
      title: 'Multi-Channel Dispatch Studio with Meta WhatsApp API',
      description: 'Draft once, target specific cohorts, enforce Dean approval gates, and track read receipts in real time.',
      stats: '3 Channels Dispatched • 100% SLA',
      content: (
        <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-indigo-200/80 text-xs">
            <span className="font-mono text-indigo-900 font-semibold">TARGET: CSE 3rd Year (240 Students)</span>
            <span className="font-mono text-emerald-700 font-bold">STATUS: DISPATCH COMPLETE</span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] text-slate-500 font-semibold block">WHATSAPP API</span>
              <span className="font-mono font-bold text-emerald-700">238 / 240 Delivered</span>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] text-slate-500 font-semibold block">OFFICIAL EMAIL</span>
              <span className="font-mono font-bold text-sky-700">240 Sent (0 Bounce)</span>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] text-slate-500 font-semibold block">PORTAL BANNER</span>
              <span className="font-mono font-bold text-purple-700">Active Sticky</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'assistant' as const,
      label: 'RAG Assistant',
      icon: Bot,
      title: 'Institutional RAG Assistant with Exact Document Citations',
      description: 'Answers student and faculty questions strictly grounded in official campus circulars with zero hallucination.',
      stats: '100% Grounded • RLS Enforced',
      content: (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="text-slate-500 font-mono block text-[10px] mb-1 font-semibold">STUDENT QUERY:</span>
            <p className="text-slate-800 italic">"What is the venue and schedule for the Operating Systems lab exam?"</p>
          </div>
          <div className="p-3.5 rounded-xl border border-sky-200 bg-sky-50/60 text-xs space-y-2">
            <span className="text-sky-800 font-mono block text-[10px] font-semibold">VERIFIED GROUNDED ANSWER:</span>
            <p className="text-slate-800 leading-relaxed">
              Operating Systems Lab (CSE-602) examination will take place on <strong>16th May 2026</strong> from <strong>09:30 AM to 12:30 PM</strong> at <strong>Turing Computer Lab B</strong>.
            </p>
            <div className="pt-2 border-t border-sky-200 text-[10px] font-mono text-slate-500 flex items-center justify-between">
              <span>Source: Dean Circular #IU-ENG-2026-44 (Page 2)</span>
              <span className="text-emerald-700 font-bold">Cosine Similarity: 0.94</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'events' as const,
      label: 'Events & Passes',
      icon: Calendar,
      title: 'Campus Events & Digital Cryptographic QR Passes',
      description: 'RSVP management with capacity constraints, automated reminders, and instant digital check-in passes.',
      stats: '350 Capacity • 320 RSVP Registered',
      content: (
        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200 font-semibold">UPCOMING SYMPOSIUM</span>
            <h5 className="text-sm font-semibold text-slate-900">HackIntegral 2026: 24-Hour National Hackathon</h5>
            <p className="text-xs text-slate-600">Venue: University Main Auditorium • May 22, 2026</p>
            <p className="text-[11px] text-slate-500 font-mono">RSVP Status: Registered (Pass #IU-EV-882)</p>
          </div>
          <div className="h-16 w-16 bg-white rounded-xl border border-emerald-200 flex flex-col items-center justify-center text-center p-1 shrink-0 shadow-2xs">
            <div className="h-10 w-10 border border-dashed border-emerald-500 rounded-lg flex items-center justify-center text-[9px] font-mono text-emerald-700 font-bold">
              QR PASS
            </div>
            <span className="text-[8px] font-mono text-slate-500 font-semibold mt-0.5">VERIFIED</span>
          </div>
        </div>
      ),
    },
    {
      id: 'graph' as const,
      label: 'Knowledge Graph',
      icon: Network,
      title: 'Relational Campus Knowledge Graph & Course Prerequisite Engine',
      description: 'Maps relationships between subjects, professors, departments, laboratories, and prerequisite paths.',
      stats: '1,420 Nodes • 3,890 Graph Edges',
      content: (
        <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/40 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-purple-900 font-semibold">GRAPH PATH TRAVERSAL: Data Structures → Machine Learning</span>
            <span className="text-emerald-700 font-bold">Path Length: 3 Hops</span>
          </div>
          <div className="p-3 rounded-lg bg-white border border-purple-100 text-xs font-mono text-slate-700 space-y-1 shadow-2xs">
            <div>[CS201: Data Structures] ──(PREREQUISITE_FOR)──&gt; [CS401: Algorithms]</div>
            <div>[CS401: Algorithms] ──(PREREQUISITE_FOR)──&gt; [CS601: Machine Learning]</div>
            <div className="text-emerald-700 mt-2 font-sans font-semibold">
              Status: Prerequisite requirements fully satisfied for student enrolment.
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'analytics' as const,
      label: 'Conflict & Analytics',
      icon: BarChart3,
      title: 'Campus Schedule Conflict Detection & Institutional SLA KPIs',
      description: 'Continuous audit scans prevent auditorium double-bookings and exam clashes while tracking grievance resolution times.',
      stats: '0 Active Venue Clashes • 94.2% SLA',
      content: (
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 shadow-2xs">
            <span className="text-[10px] font-mono text-emerald-700 font-semibold block mb-1">VENUE CONFLICT SCAN</span>
            <div className="text-sm font-bold text-slate-900">0 Active Collisions</div>
            <p className="text-[11px] text-slate-600 mt-1">42 Auditoriums and Labs scanned across May 2026. Schedule clear.</p>
          </div>
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 shadow-2xs">
            <span className="text-[10px] font-mono text-sky-700 font-semibold block mb-1">GRIEVANCE RESOLUTION SLA</span>
            <div className="text-sm font-bold text-slate-900">94.2% On-Time</div>
            <p className="text-[11px] text-slate-600 mt-1">Average resolution time: 18.4 hours across 8 departments.</p>
          </div>
        </div>
      ),
    },
  ];

  const current = screens.find((s) => s.id === activeScreen) || screens[0];

  return (
    <section className="section-padding bg-[#f8fafc] border-b border-slate-200/80">
      <div className="container-custom">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold text-sky-700 font-sans tracking-wide">
              Product Interaction Workbench
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Explore live enterprise modules.
            </h2>
            <p className="mt-4 text-base text-slate-600 font-sans leading-relaxed">
              Every screen in ASTRA is functional, connected to live backend APIs, multi-tenant databases, and role permissions.
            </p>
          </div>

          <button
            onClick={() => onLaunchPlatformTab(activeScreen)}
            className="btn-pill-primary text-xs shrink-0 px-5 py-2.5 shadow-sm"
          >
            <span>Launch This Module in Platform</span>
            <ExternalLink className="h-3.5 w-3.5 ml-1" />
          </button>
        </div>

        {/* Tab Switcher Pills */}
        <div className="mt-10 flex flex-wrap gap-2.5 pb-4 border-b border-slate-200">
          {screens.map((screen) => {
            const Icon = screen.icon;
            const isSelected = activeScreen === screen.id;
            return (
              <button
                key={screen.id}
                onClick={() => setActiveScreen(screen.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 border transition-all ${
                  isSelected
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                    : 'bg-white text-slate-600 hover:text-slate-900 border-slate-200 hover:border-slate-300 shadow-2xs'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{screen.label}</span>
              </button>
            );
          })}
        </div>

        {/* Realistic Module Preview Frame */}
        <div className="mt-8 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-sky-800 bg-sky-100 px-2 py-0.5 rounded-md border border-sky-200">
                  {current.label.toUpperCase()}
                </span>
                <span className="text-xs font-mono text-slate-500 font-medium">{current.stats}</span>
              </div>
              <h4 className="mt-2 text-lg font-bold text-slate-900 font-display">
                {current.title}
              </h4>
              <p className="mt-1 text-xs text-slate-600 font-sans">
                {current.description}
              </p>
            </div>

            <button
              onClick={() => onLaunchPlatformTab(activeScreen)}
              className="text-xs text-sky-700 hover:text-sky-800 font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <span>Open live interactive tab</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6">
            {current.content}
          </div>
        </div>
      </div>
    </section>
  );
};
