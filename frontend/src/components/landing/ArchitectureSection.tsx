'use client';

import React from 'react';
import { Server, Database, Network, Cpu, Layout, Lock, CheckCircle2, ArrowRight } from 'lucide-react';

export const ArchitectureSection: React.FC = () => {
  const stackItems = [
    {
      category: 'BACKEND CORE',
      name: 'FastAPI & Python 3.11',
      desc: 'Asynchronous micro-framework delivering sub-50ms API response latency and strict Pydantic schemas.',
      icon: Server,
    },
    {
      category: 'DATABASE & VECTOR',
      name: 'PostgreSQL 16 + pgvector',
      desc: 'ACID transactional integrity coupled with HNSW vector indexing for millisecond similarity search.',
      icon: Database,
    },
    {
      category: 'GRAPH INTELLIGENCE',
      name: 'In-Memory Relational Graph Engine',
      desc: 'Bi-directional traversal mapping student prerequisites, venues, faculty, and academic dependencies.',
      icon: Network,
    },
    {
      category: 'FRONTEND PLATFORM',
      name: 'Next.js 14 App Router + Tailwind',
      desc: 'Server and client components with design system tokens, responsive grids, and zero layout shift.',
      icon: Layout,
    },
  ];

  const roadmapStages = [
    {
      phase: 'STAGE 01',
      title: 'Tenant Provisioning & SSO',
      desc: 'Configure institutional domain, configure Active Directory / SAML, and establish RBAC roles.',
      timeframe: 'Day 1–3',
    },
    {
      phase: 'STAGE 02',
      title: 'Knowledge Ingestion & Graph Indexing',
      desc: 'Ingest historical circulars, campus handbook, curriculum graphs, and departmental directory.',
      timeframe: 'Day 4–7',
    },
    {
      phase: 'STAGE 03',
      title: 'Multi-Channel Channel Pairing',
      desc: 'Connect Meta WhatsApp Business API webhook, SMTP relay, and university portal embed.',
      timeframe: 'Day 8–10',
    },
    {
      phase: 'STAGE 04',
      title: 'Full Campus Rollout',
      desc: 'Onboard Deans, HODs, faculty, and deploy student mobile dashboard access with 100% SLA.',
      timeframe: 'Day 11–14',
    },
  ];

  return (
    <section id="architecture" className="section-padding bg-white border-b border-slate-200/80">
      <div className="container-custom">
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="text-xs font-semibold text-sky-700 font-sans tracking-wide">
            Architecture &amp; Implementation
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2]">
            Enterprise technology built for zero downtime and rapid deployment.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
            Designed from day one to operate securely alongside existing university ERPs and legacy infrastructure without requiring disruptive replacements.
          </p>
        </div>

        {/* Tech Stack 4-Column Grid */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stackItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.name} className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <span className="text-[10px] font-mono text-slate-500 tracking-wider font-semibold">
                      {item.category}
                    </span>
                    <Icon className="h-4 w-4 text-sky-600" />
                  </div>
                  <h4 className="mt-3 text-base font-bold text-slate-900 font-display">
                    {item.name}
                  </h4>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed font-sans">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-4 pt-2 text-[10px] font-mono text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Production Certified</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 4-Stage Deployment Roadmap */}
        <div className="mt-14 bg-slate-50/70 p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="max-w-xl">
            <span className="text-xs font-mono text-sky-800 font-semibold tracking-wide">
              Institutional Rollout Timeline
            </span>
            <h3 className="mt-1 text-xl font-bold text-slate-900 font-display">
              From Sandbox to 10,000+ Students in Under 14 Days
            </h3>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {roadmapStages.map((stage) => (
              <div key={stage.phase} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-sky-800">{stage.phase}</span>
                    <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 font-medium">
                      {stage.timeframe}
                    </span>
                  </div>
                  <h5 className="mt-3 text-sm font-bold text-slate-900 font-display">
                    {stage.title}
                  </h5>
                  <p className="mt-2 text-xs text-slate-600 font-sans leading-relaxed">
                    {stage.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
