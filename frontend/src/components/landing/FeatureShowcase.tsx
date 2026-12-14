'use client';

import React from 'react';
import {
  Radio,
  FileSearch,
  Users,
  Network,
  Bot,
  Calendar,
  AlertCircle,
  BarChart3,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Layers
} from 'lucide-react';
import { FadeInView } from './ScrollAnimations';
import { TiltCard3D } from './TiltCard3D';

interface FeatureShowcaseProps {
  onLaunchPlatform: () => void;
}

export const FeatureShowcase: React.FC<FeatureShowcaseProps> = ({ onLaunchPlatform }) => {
  return (
    <section id="features-showcase" className="section-padding bg-[#fafbfc] border-b border-slate-200/80">
      <div className="container-custom">
        {/* Section Header */}
        <FadeInView direction="up" delay={0}>
          <div className="max-w-3xl">
            <span className="text-xs font-semibold text-sky-700 font-sans tracking-wide">
              Platform Capabilities
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2]">
              Comprehensive institutional intelligence across the entire academic lifecycle.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
              ASTRA is engineered as a unified campus operating system, replacing fragmented tools with an interconnected intelligence and automation network.
            </p>
          </div>
        </FadeInView>

        {/* Feature 1: Large Split Layout for Multimodal Knowledge & Notice Ingestion */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <FadeInView direction="left" delay={100} className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-md bg-sky-100 px-2.5 py-1 text-xs font-mono text-sky-800 border border-sky-200 font-semibold">
              <FileSearch className="h-3.5 w-3.5" />
              <span>Multimodal Ingestion Studio</span>
            </div>
            <h3 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-[1.25]">
              Turn scanned PDFs into actionable structured data in seconds.
            </h3>
            <p className="mt-4 text-base text-slate-600 leading-relaxed font-sans">
              Administrators and faculty can upload official circulars, exam schedules, and grievance documents in PDF, image, audio, or text. ASTRA applies OCR, parses institutional entities, extracts deadlines, and verifies venue reservations instantly.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-700 font-sans">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" />
                <span>Automatic extraction of dates, venues, deadlines, and urgency</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" />
                <span>Vector embeddings generated for pgvector semantic search</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" />
                <span>Automatic duplicate circular & date mismatch detection</span>
              </li>
            </ul>

            <div className="mt-8">
              <button onClick={onLaunchPlatform} className="btn-secondary text-xs">
                <span>Test Document Ingestion</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </FadeInView>

          <FadeInView direction="right" delay={200} className="lg:col-span-7">
          <TiltCard3D intensity={6} glare={true}>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="text-xs font-mono text-slate-500 font-semibold">Ingestion Sample • Dean Circular #2026-ENG-89</span>
              <span className="text-xs font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200 font-semibold">
                100% Parsed
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <span className="text-[11px] font-mono text-slate-500 font-semibold block mb-1">Raw Document Text</span>
                <p className="text-xs text-slate-700 font-mono leading-relaxed line-clamp-6">
                  "Notice is hereby given that the Odd Semester Practical Examinations for B.Tech Computer Science and Engineering (3rd Year, Semester VI) will commence on 15th May 2026 at Turing Computer Labs A & B. Students must carry valid hall tickets and submit lab journals by 10th May 2026."
                </p>
              </div>

              <div className="bg-sky-50/60 p-4 rounded-xl border border-sky-200">
                <span className="text-[11px] font-mono text-sky-800 font-semibold block mb-1">Extracted Metadata Entities</span>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between border-b border-sky-100 pb-1">
                    <span className="text-slate-500">Category:</span>
                    <span className="text-slate-900 font-semibold">Examinations</span>
                  </div>
                  <div className="flex justify-between border-b border-sky-100 pb-1">
                    <span className="text-slate-500">Target Cohort:</span>
                    <span className="text-sky-800 font-semibold">CSE 3rd Year (Sem 6)</span>
                  </div>
                  <div className="flex justify-between border-b border-sky-100 pb-1">
                    <span className="text-slate-500">Event Date:</span>
                    <span className="text-emerald-700 font-semibold">15 May 2026</span>
                  </div>
                  <div className="flex justify-between border-b border-sky-100 pb-1">
                    <span className="text-slate-500">Deadline:</span>
                    <span className="text-rose-700 font-semibold">10 May 2026 (Journals)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Venue:</span>
                    <span className="text-slate-900 font-semibold">Turing Labs A & B</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </TiltCard3D>
          </FadeInView>
        </div>

        {/* Feature 2: Asymmetric 3-Column Grid for Core Modules */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Campus Knowledge Graph */}
          <FadeInView direction="up" delay={0}>
          <TiltCard3D intensity={10} scale={1.03} glare={true} className="h-full">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col justify-between hover:border-purple-200 transition-all h-full">
            <div>
              <div className="h-10 w-10 rounded-xl bg-purple-100 border border-purple-200 flex items-center justify-center text-purple-700">
                <Network className="h-5 w-5" />
              </div>
              <h4 className="mt-4 text-lg font-bold text-slate-900 font-display">Campus Knowledge Graph</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed font-sans">
                Interconnects courses, professors, prerequisites, lab venues, departments, and academic rules into an interactive relational graph for deep relational queries.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-mono text-purple-700 font-semibold flex items-center gap-1.5">
              <span>Graph RAG & Cypher Traversal</span>
            </div>
          </div>
          </TiltCard3D>
          </FadeInView>

          {/* Card 2: Conflict Detection & Analytics */}
          <FadeInView direction="up" delay={120}>
          <TiltCard3D intensity={10} scale={1.03} glare={true} className="h-full">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col justify-between hover:border-amber-200 transition-all h-full">
            <div>
              <div className="h-10 w-10 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h4 className="mt-4 text-lg font-bold text-slate-900 font-display">Conflict Detection & SLA</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed font-sans">
                Real-time scanning prevents auditorium double-bookings, timeline clashes, and exam overlap while tracking institutional grievance resolution SLAs.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-mono text-amber-700 font-semibold flex items-center gap-1.5">
              <span>Automated Schedule Auditing</span>
            </div>
          </div>
          </TiltCard3D>
          </FadeInView>

          {/* Card 3: Campus Events & Calendar */}
          <FadeInView direction="up" delay={240}>
          <TiltCard3D intensity={10} scale={1.03} glare={true} className="h-full">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col justify-between hover:border-emerald-200 transition-all h-full">
            <div>
              <div className="h-10 w-10 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <Calendar className="h-5 w-5" />
              </div>
              <h4 className="mt-4 text-lg font-bold text-slate-900 font-display">Events & Digital QR Passes</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed font-sans">
                Centralized campus event registration with automatic capacity management, personalized RSVPs, and cryptographically verified digital QR admission passes.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-mono text-emerald-700 font-semibold flex items-center gap-1.5">
              <span>Capacity & QR Verification</span>
            </div>
          </div>
          </TiltCard3D>
          </FadeInView>
        </div>
      </div>
    </section>
  );
};
