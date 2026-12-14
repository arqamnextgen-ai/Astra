'use client';

import React from 'react';
import { Bot, Shield, CheckCircle2, Cpu, ArrowDown, Lock, Terminal, Sparkles } from 'lucide-react';

export const AiAgentsSection: React.FC = () => {
  const agents = [
    {
      name: 'Orchestrator Agent',
      badge: 'Core Router',
      role: 'Classifies intent, validates RBAC permissions, and delegates tasks to specialized sub-agents.',
      color: 'border-sky-500/40 text-sky-400 bg-sky-950/20',
    },
    {
      name: 'Academic Notice Agent',
      badge: 'Notice Specialist',
      role: 'Extracts exam schedules, academic calendars, deadlines, and generates syllabus summaries.',
      color: 'border-indigo-500/40 text-indigo-400 bg-indigo-950/20',
    },
    {
      name: 'SmartBroadcast Agent',
      badge: 'Multi-Channel Dispatch',
      role: 'Drafts audience-targeted messaging across Email, WhatsApp API, and Student Portals.',
      color: 'border-purple-500/40 text-purple-400 bg-purple-950/20',
    },
    {
      name: 'Campus Event Agent',
      badge: 'Calendar & Venues',
      role: 'Handles RSVP registrations, auditorium reservations, and digital QR admission passes.',
      color: 'border-emerald-500/40 text-emerald-400 bg-emerald-950/20',
    },
    {
      name: 'Knowledge Graph Agent',
      badge: 'Graph RAG',
      role: 'Traverses academic course prerequisites, professor relations, and department hierarchies.',
      color: 'border-cyan-500/40 text-cyan-400 bg-cyan-950/20',
    },
    {
      name: 'Conflict & SLA Agent',
      badge: 'Auditor',
      role: 'Scans for venue double-booking, schedule collisions, duplicate notices, and SLA breaches.',
      color: 'border-amber-500/40 text-amber-400 bg-amber-950/20',
    },
    {
      name: 'Support & Grievance Agent',
      badge: 'Student Helpdesk',
      role: 'Routes campus maintenance and academic complaints to proctors and facilities teams.',
      color: 'border-rose-500/40 text-rose-400 bg-rose-950/20',
    },
    {
      name: 'Institutional Analytics Agent',
      badge: 'Governance KPI',
      role: 'Aggregates campus-wide delivery metrics, read receipts, and department compliance scores.',
      color: 'border-blue-500/40 text-blue-400 bg-blue-950/20',
    },
  ];

  return (
    <section id="ai-agents" className="section-padding bg-white border-b border-slate-200/80">
      <div className="container-custom">
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="text-xs font-semibold text-sky-700 font-sans tracking-wide">
            Multi-Agent Architecture
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2]">
            Specialized institutional AI agents with cryptographic permission gates.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
            ASTRA is not a simple chatbot. It is a multi-agent system where a central orchestrator delegates requests to specialized autonomous sub-agents, each bound strictly to authorized tools and RBAC rules.
          </p>
        </div>

        {/* Multi-Agent Permission Gate Pipeline */}
        <div className="mt-12 bg-slate-50/80 p-6 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-mono text-slate-500 font-semibold tracking-wide">
              Agent Execution Pipeline
            </span>
            <h4 className="mt-1 text-base font-bold text-slate-900 font-display">
              Zero Unauthorized Tool Invocation
            </h4>
          </div>

          <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-3 text-xs font-mono">
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs w-full text-center">
              <span className="text-slate-500 block text-[10px] font-semibold">01. INGESTION</span>
              <span className="text-slate-900 font-semibold">User Request / Notice</span>
            </div>
            <span className="text-slate-400 hidden md:inline font-bold">→</span>
            <div className="bg-sky-50 p-3 rounded-xl border border-sky-200 shadow-2xs w-full text-center">
              <span className="text-sky-800 block text-[10px] font-semibold">02. ROUTING</span>
              <span className="text-sky-950 font-semibold">ASTRA Orchestrator</span>
            </div>
            <span className="text-slate-400 hidden md:inline font-bold">→</span>
            <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-200 shadow-2xs w-full text-center">
              <span className="text-indigo-800 block text-[10px] font-semibold">03. DELEGATION</span>
              <span className="text-indigo-950 font-semibold">Specialized Sub-Agent</span>
            </div>
            <span className="text-slate-400 hidden md:inline font-bold">→</span>
            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 shadow-2xs w-full text-center">
              <span className="text-amber-800 block text-[10px] font-semibold">04. RBAC CHECK</span>
              <span className="text-amber-950 font-semibold">Authorized Tool Call</span>
            </div>
            <span className="text-slate-400 hidden md:inline font-bold">→</span>
            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 shadow-2xs w-full text-center">
              <span className="text-emerald-800 block text-[10px] font-semibold">05. AUDIT</span>
              <span className="text-emerald-950 font-semibold">Logged Execution</span>
            </div>
          </div>
        </div>

        {/* 8 Specialized Agent Cards */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              name: 'Orchestrator Agent',
              badge: 'Core Router',
              role: 'Classifies intent, validates RBAC permissions, and delegates tasks to specialized sub-agents.',
              color: 'border-sky-200 text-sky-800 bg-sky-50/50',
            },
            {
              name: 'Academic Notice Agent',
              badge: 'Notice Specialist',
              role: 'Extracts exam schedules, academic calendars, deadlines, and generates syllabus summaries.',
              color: 'border-indigo-200 text-indigo-800 bg-indigo-50/50',
            },
            {
              name: 'SmartBroadcast Agent',
              badge: 'Multi-Channel Dispatch',
              role: 'Drafts audience-targeted messaging across Email, WhatsApp API, and Student Portals.',
              color: 'border-purple-200 text-purple-800 bg-purple-50/50',
            },
            {
              name: 'Campus Event Agent',
              badge: 'Calendar & Venues',
              role: 'Handles RSVP registrations, auditorium reservations, and digital QR admission passes.',
              color: 'border-emerald-200 text-emerald-800 bg-emerald-50/50',
            },
            {
              name: 'Knowledge Graph Agent',
              badge: 'Graph RAG',
              role: 'Traverses academic course prerequisites, professor relations, and department hierarchies.',
              color: 'border-cyan-200 text-cyan-800 bg-cyan-50/50',
            },
            {
              name: 'Conflict & SLA Agent',
              badge: 'Auditor',
              role: 'Scans for venue double-booking, schedule collisions, duplicate notices, and SLA breaches.',
              color: 'border-amber-200 text-amber-800 bg-amber-50/50',
            },
            {
              name: 'Support & Grievance Agent',
              badge: 'Student Helpdesk',
              role: 'Routes campus maintenance and academic complaints to proctors and facilities teams.',
              color: 'border-rose-200 text-rose-800 bg-rose-50/50',
            },
            {
              name: 'Institutional Analytics Agent',
              badge: 'Governance KPI',
              role: 'Aggregates campus-wide delivery metrics, read receipts, and department compliance scores.',
              color: 'border-blue-200 text-blue-800 bg-blue-50/50',
            },
          ].map((agent) => (
            <div
              key={agent.name}
              className={`p-4 rounded-2xl border flex flex-col justify-between shadow-2xs hover:shadow-sm transition-all ${agent.color}`}
            >
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                  <span className="text-[10px] font-mono tracking-wide font-bold">
                    {agent.badge}
                  </span>
                  <Bot className="h-4 w-4" />
                </div>
                <h5 className="mt-3 text-sm font-bold text-slate-900 font-display">
                  {agent.name}
                </h5>
                <p className="mt-2 text-xs text-slate-600 font-sans leading-relaxed">
                  {agent.role}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Permission Gate:</span>
                <span className="text-emerald-700 font-bold">Enforced ✓</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
