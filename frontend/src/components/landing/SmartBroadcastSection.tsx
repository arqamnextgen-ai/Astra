'use client';

import React, { useState } from 'react';
import { Radio, Mail, MessageSquare, Globe, CheckCircle2, Clock, Users, ArrowRight, ShieldCheck } from 'lucide-react';

interface SmartBroadcastSectionProps {
  onLaunchPlatform: () => void;
}

export const SmartBroadcastSection: React.FC<SmartBroadcastSectionProps> = ({ onLaunchPlatform }) => {
  const [activeChannelPreview, setActiveChannelPreview] = useState<'EMAIL' | 'WHATSAPP' | 'PORTAL'>('WHATSAPP');

  const pipelineSteps = [
    'Create Once',
    'Understand',
    'Select Audience',
    'Select Channels',
    'Preview',
    'Dean Approval',
    'Schedule',
    'Broadcast',
    'Track Metrics'
  ];

  return (
    <section id="smart-broadcast" className="section-padding bg-white border-b border-slate-200/80">
      <div className="container-custom">
        {/* Section Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-mono text-indigo-700 border border-indigo-200 font-semibold">
            <Radio className="h-3.5 w-3.5" />
            <span>Enterprise Broadcast Orchestration</span>
          </div>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            SmartBroadcast: Publish once, dispatch across all institutional channels with precision.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
            Eliminate manual re-typing and haphazard messaging. ASTRA formats, targets, approves, and broadcasts critical university updates with end-to-end receipt tracking.
          </p>
        </div>

        {/* 9-Step Pipeline Stepper Bar */}
        <div className="mt-12 bg-slate-50/80 p-4 rounded-2xl border border-slate-200 overflow-x-auto shadow-2xs">
          <div className="flex items-center min-w-[750px] justify-between">
            {pipelineSteps.map((step, idx) => (
              <React.Fragment key={step}>
                <div className="flex items-center gap-2">
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                    idx < 6
                      ? 'bg-sky-600 text-white shadow-2xs'
                      : 'bg-slate-200 text-slate-500'
                  }`}>
                    {idx + 1}
                  </div>
                  <span className={`text-xs whitespace-nowrap ${
                    idx < 6 ? 'text-slate-900 font-semibold' : 'text-slate-500'
                  }`}>
                    {step}
                  </span>
                </div>
                {idx < pipelineSteps.length - 1 && (
                  <div className="h-px w-6 bg-slate-200 shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Enterprise Studio Preview Showcase */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Job Meta & Targeting Details */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <span className="text-xs font-mono text-slate-500 font-semibold">DISPATCH MANIFEST #SB-2026-904</span>
                <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md border border-emerald-200">
                  APPROVED
                </span>
              </div>

              <div className="mt-4 space-y-3.5 text-xs">
                <div>
                  <span className="text-slate-500 font-mono block text-[11px] mb-1 font-semibold">ANNOUNCEMENT TITLE:</span>
                  <p className="text-sm font-semibold text-slate-900 font-display">
                    Odd Semester Examination Schedule & Admit Card Distribution
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                  <div>
                    <span className="text-slate-500 font-mono block text-[11px] font-semibold">TARGET AUDIENCE:</span>
                    <span className="text-sky-800 font-medium">B.Tech CSE — 3rd Year</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-mono block text-[11px] font-semibold">RECIPIENT COUNT:</span>
                    <span className="text-slate-900 font-medium">240 Verified Students</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                  <div>
                    <span className="text-slate-500 font-mono block text-[11px] font-semibold">DISPATCH TIME:</span>
                    <span className="text-slate-700 font-mono">Today, 10:00 AM IST</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-mono block text-[11px] font-semibold">HUMAN APPROVAL:</span>
                    <span className="text-emerald-700 font-medium">Prof. Akhtar (Dean)</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <span className="text-slate-500 font-mono block text-[11px] mb-2 font-semibold">ACTIVE DISPATCH CHANNELS:</span>
                  <div className="flex gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-700 flex items-center gap-1.5 font-medium">
                      <Mail className="h-3 w-3 text-sky-600" /> Email
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-700 flex items-center gap-1.5 font-medium">
                      <MessageSquare className="h-3 w-3 text-emerald-600" /> WhatsApp API
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-700 flex items-center gap-1.5 font-medium">
                      <Globe className="h-3 w-3 text-purple-600" /> Portal Banner
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <div>
                  <div className="text-xs font-semibold text-slate-900">Strict Compliance Gate</div>
                  <div className="text-[11px] text-slate-500">Institutional blasts require HOD or Dean signature</div>
                </div>
              </div>
              <button onClick={onLaunchPlatform} className="text-xs text-sky-700 hover:text-sky-800 font-semibold">
                Try Studio →
              </button>
            </div>
          </div>

          {/* Right: Channel Output Preview */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            {/* Channel Switch Tabs */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="text-xs font-mono text-slate-500 font-semibold">Interactive Multi-Channel Preview</span>
              <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  onClick={() => setActiveChannelPreview('WHATSAPP')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    activeChannelPreview === 'WHATSAPP'
                      ? 'bg-emerald-600 text-white shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  WhatsApp API
                </button>
                <button
                  onClick={() => setActiveChannelPreview('EMAIL')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    activeChannelPreview === 'EMAIL'
                      ? 'bg-sky-600 text-white shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Official Email
                </button>
                <button
                  onClick={() => setActiveChannelPreview('PORTAL')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    activeChannelPreview === 'PORTAL'
                      ? 'bg-purple-600 text-white shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Student Portal
                </button>
              </div>
            </div>

            {/* Simulated Channel Render */}
            <div className="mt-4">
              {activeChannelPreview === 'WHATSAPP' && (
                <div className="p-5 rounded-xl border border-emerald-200 bg-[#eef7f2]">
                  <div className="flex items-center gap-2 mb-3 pb-2 border-b border-emerald-200/80">
                    <div className="h-6 w-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                      <MessageSquare className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-xs font-semibold text-emerald-900">University Official WhatsApp Channel</span>
                    <span className="text-[10px] bg-emerald-100 px-1.5 py-0.5 rounded text-emerald-800 font-semibold border border-emerald-200">Verified Meta API</span>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-emerald-100 text-xs space-y-2 text-slate-800 font-sans shadow-2xs">
                    <p className="font-bold text-emerald-950">🏛️ University Communications — Examination Advisory</p>
                    <p>Dear Student (Roll: 2026-CSE-042),</p>
                    <p>The examination schedule for <strong>B.Tech CSE 3rd Year (Odd Semester)</strong> has been published by the Controller of Examinations.</p>
                    <p>• <strong>Start Date:</strong> 15th May 2026<br />• <strong>Venue:</strong> Hall B & Turing Labs<br />• <strong>Admit Card:</strong> Ready for collection at HOD Office</p>
                    <div className="mt-3 pt-3 border-t border-slate-100 flex gap-2">
                      <button className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-center text-[11px] shadow-2xs">
                        Download Admit Card
                      </button>
                      <button className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 font-semibold text-center text-[11px]">
                        Add to Calendar
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeChannelPreview === 'EMAIL' && (
                <div className="p-5 rounded-xl border border-sky-200 bg-sky-50/50">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-sky-100 text-xs">
                    <span className="text-slate-600">From: <strong className="text-slate-900">announcements@campus.edu</strong></span>
                    <span className="text-slate-600">To: <strong className="text-sky-800">cse-3rd-year@campus.edu</strong></span>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-sky-100 text-xs space-y-2 text-slate-800 font-sans shadow-2xs">
                    <h4 className="font-bold text-slate-900 text-sm">Official Schedule: B.Tech CSE Semester VI Examinations</h4>
                    <p className="text-slate-600 text-xs leading-relaxed">
                      All registered students of the Department of Computer Science & Engineering are hereby notified that examinations commence from 15th May 2026. Hall tickets are available online.
                    </p>
                    <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-[11px] text-sky-800 font-medium">
                      Approved by Dr. A. Sharma (HOD, Computer Science & Engineering)
                    </div>
                  </div>
                </div>
              )}

              {activeChannelPreview === 'PORTAL' && (
                <div className="p-5 rounded-xl border border-purple-200 bg-purple-50/50">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-purple-100 text-xs">
                    <span className="text-purple-900 font-semibold">Student Dashboard Top Alert Banner</span>
                    <span className="text-[10px] bg-purple-100 px-2 py-0.5 rounded text-purple-800 font-semibold border border-purple-200">Sticky Top Notification</span>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-purple-200 flex items-center justify-between gap-4 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">Upcoming Examination Schedule Released</div>
                        <div className="text-[11px] text-slate-600">CSE 3rd Year • Commences May 15 • Hall B</div>
                      </div>
                    </div>
                    <button className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold whitespace-nowrap shadow-2xs">
                      View Schedule
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Delivery Analytics KPI */}
            <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-center text-xs">
              <div>
                <span className="text-slate-500 block text-[10px] font-semibold">DELIVERY RATE</span>
                <span className="font-mono font-bold text-emerald-700 text-sm">99.4%</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-semibold">READ RECEIPT</span>
                <span className="font-mono font-bold text-sky-700 text-sm">88.7%</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-semibold">CHANNELS DISPATCHED</span>
                <span className="font-mono font-bold text-slate-900 text-sm">3 / 3</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
