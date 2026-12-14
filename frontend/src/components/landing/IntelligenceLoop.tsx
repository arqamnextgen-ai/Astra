'use client';

import React, { useState } from 'react';
import { Eye, Brain, Filter, Send, Zap, Bookmark, ArrowRight, Check } from 'lucide-react';

export const IntelligenceLoop: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  const loopSteps = [
    {
      step: '01',
      title: 'UNDERSTAND',
      subtitle: 'Multimodal Ingestion & Extraction',
      icon: Eye,
      description: 'ASTRA ingests raw university notices, PDFs, scanned circulars, ERP updates, and emails. Multimodal OCR and vector embeddings parse dates, venues, deadlines, and urgency levels into structured entities.',
      exampleInput: 'Notice: "Faculty of Engineering — End-Semester Examination Schedule for B.Tech CSE IIIrd Year starting May 12, Hall A."',
      extractedOutput: 'Entity: Examination | Dept: CSE | Year: 3 | Start: May 12 | Venue: Hall A | Urgency: HIGH',
    },
    {
      step: '02',
      title: 'REASON',
      subtitle: 'Knowledge Graph & Conflict Check',
      icon: Brain,
      description: 'The intelligence engine crosses references against existing calendar events, venue bookings, and prerequisite graphs to verify timeline validity and detect venue clashes or duplicates before propagation.',
      exampleInput: 'Cross-checking Venue "Hall A" and Date "May 12, 10:00 AM" against 42 active campus reservations.',
      extractedOutput: 'Verification: No venue clash detected. Prerequisite course check passed. Status: Cleared for routing.',
    },
    {
      step: '03',
      title: 'PERSONALIZE',
      subtitle: 'Cohort & Role-Based Targeting',
      icon: Filter,
      description: 'Rather than blasting entire campuses, ASTRA dynamically maps announcements to specific institutional audiences based on department, program, semester, and role-based permissions.',
      exampleInput: 'Notice Audience: CSE Batch 2023–27, Semester 6.',
      extractedOutput: 'Targeted: 240 Students in B.Tech CSE Section A & B, plus 12 Departmental Faculty. 0 Irrelevant recipients.',
    },
    {
      step: '04',
      title: 'COMMUNICATE',
      subtitle: 'SmartBroadcast Multi-Channel Delivery',
      icon: Send,
      description: 'Announcements are automatically formatted and scheduled across institutional email templates, verified WhatsApp Business API messages, and portal push alerts with human approval checkpoints.',
      exampleInput: 'Approval granted by Dr. A. Sharma (HOD CSE). Dispatch scheduled for 09:30 AM.',
      extractedOutput: 'Channels: Email (HTML formatted) + WhatsApp API (interactive buttons) + Student Dashboard Feed.',
    },
    {
      step: '05',
      title: 'ACT',
      subtitle: 'Calendar Sync & Workflow Execution',
      icon: Zap,
      description: 'ASTRA translates announcements into tangible campus actions: adds examination dates to personal student calendars, schedules academic checkpoints, and flags submission deadlines.',
      exampleInput: 'Enrolled student views the announcement on their dashboard.',
      extractedOutput: 'Action: Added to Google/Campus Calendar. Countdown timer activated. Automated reminder set for T-24h.',
    },
    {
      step: '06',
      title: 'REMEMBER',
      subtitle: 'Institutional Memory & Continuous RAG',
      icon: Bookmark,
      description: 'Every notice, resolution, and event becomes a permanent, searchable node in the university’s private vector store and knowledge graph, available for future queries and compliance audits.',
      exampleInput: 'Student asks RAG Assistant: "When is my CSE 3rd year exam and where?"',
      extractedOutput: 'Answer retrieved with exact citation from Dean Circular #IU-ENG-2026-44.',
    },
  ];

  return (
    <section id="intelligence-loop" className="section-padding bg-white border-b border-slate-200/80">
      <div className="container-custom">
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="text-xs font-semibold text-sky-700 font-sans tracking-wide">
            Campus Intelligence Loop
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2]">
            How raw campus information transforms into verified, personalized action.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
            ASTRA is not a static notice board. It is an active institutional loop that ingests, reasons, targets, delivers, triggers workflows, and builds permanent campus memory.
          </p>
        </div>

        {/* 6-Step Loop Diagrammatic Grid */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {loopSteps.map((step, idx) => {
            const Icon = step.icon;
            const isSelected = activeStep === idx;
            return (
              <button
                key={step.step}
                onClick={() => setActiveStep(idx)}
                className={`p-4 rounded-xl text-left transition-all border ${
                  isSelected
                    ? 'bg-sky-50 border-sky-500 shadow-sm ring-1 ring-sky-500/20'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300 hover:bg-slate-100/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-display text-xl sm:text-2xl font-bold tracking-tight ${isSelected ? 'text-sky-700' : 'text-slate-400'}`}>
                    {step.step}
                  </span>
                  <Icon className={`h-4 w-4 ${isSelected ? 'text-sky-600' : 'text-slate-400'}`} />
                </div>
                <h4 className="mt-3 text-sm font-bold text-slate-900 font-display tracking-tight">
                  {step.title}
                </h4>
                <p className="mt-1 text-[11px] text-slate-500 truncate">
                  {step.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Deep Dive Panel for Active Step */}
        <div className="mt-6 bg-slate-50/70 p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Description */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-md bg-sky-100 px-2.5 py-1 text-xs font-mono text-sky-800 border border-sky-200 font-semibold">
                <span>PHASE {loopSteps[activeStep].step}</span>
                <span>•</span>
                <span>{loopSteps[activeStep].subtitle}</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold text-slate-900">
                {loopSteps[activeStep].title}
              </h3>
              <p className="mt-3 text-base text-slate-600 leading-relaxed font-sans">
                {loopSteps[activeStep].description}
              </p>

              <div className="mt-6 flex items-center gap-4">
                <button
                  onClick={() => setActiveStep((activeStep + 1) % loopSteps.length)}
                  className="btn-secondary text-xs"
                >
                  <span>Next Loop Phase</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs text-slate-500 font-mono">
                  Step {activeStep + 1} of {loopSteps.length}
                </span>
              </div>
            </div>

            {/* Right Concrete Simulation Block */}
            <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-mono uppercase text-slate-500 font-semibold tracking-wider">
                LIVE INSTITUTIONAL SCENARIO
              </span>

              <div className="mt-3 space-y-3">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-slate-500 font-mono text-[10px] block mb-1 font-semibold">INPUT EVENT:</span>
                  <p className="text-slate-700 font-sans italic">
                    "{loopSteps[activeStep].exampleInput}"
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-sky-50/80 border border-sky-200 text-xs">
                  <span className="text-sky-800 font-mono text-[10px] block mb-1 font-semibold">ASTRA PROCESSING RESULT:</span>
                  <p className="text-sky-900 font-mono font-medium">
                    {loopSteps[activeStep].extractedOutput}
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
