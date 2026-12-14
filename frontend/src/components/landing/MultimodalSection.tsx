'use client';

import React from 'react';
import { FileUp, Cpu, CheckCircle, ArrowRight, Layers, FileText, Image as ImageIcon, Mic, Video } from 'lucide-react';

export const MultimodalSection: React.FC = () => {
  return (
    <section className="section-padding bg-[#f8fafc] border-b border-slate-200/80">
      <div className="container-custom">
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="text-xs font-semibold text-sky-700 font-sans tracking-wide">
            Multimodal Ingestion &amp; Verification
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2]">
            From unstructured university circulars to structured institutional actions.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
            Campuses run on paper notices, scanned stamps, and noisy memos. ASTRA’s multimodal engine ingests PDFs, images, OCR scans, audio recordings, and text, instantly extracting actionable metadata.
          </p>
        </div>

        {/* 3-Step Transformation Horizontal Flow */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
          {/* Step 1: RAW INFORMATION */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-mono font-bold text-slate-500">INPUT 01</span>
                <span className="text-[11px] font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md font-medium">Unstructured</span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">Raw Campus Document</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed font-sans">
                Physical or digital documents submitted via ingestion studio or email hook.
              </p>

              {/* Supported Media Types */}
              <div className="mt-5 grid grid-cols-2 gap-2 text-xs text-slate-700 font-mono">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-rose-500" /> PDF Circulars
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-sky-600" /> Scanned Images
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
                  <Mic className="h-4 w-4 text-amber-600" /> Audio Ingestion
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
                  <Video className="h-4 w-4 text-indigo-600" /> Seminar Video
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-500 font-mono">
              OCR Engine: Tesseract / Vision AI
            </div>
          </div>

          {/* Step 2: ASTRA UNDERSTANDING */}
          <div className="bg-sky-50/50 p-6 rounded-2xl border border-sky-300 flex flex-col justify-between relative shadow-sm ring-1 ring-sky-500/20">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-sky-200/80">
                <span className="text-xs font-mono font-bold text-sky-800">STAGE 02</span>
                <span className="text-[11px] font-mono text-sky-800 bg-sky-100 px-2 py-0.5 rounded-md border border-sky-200 font-semibold">
                  Semantic Extraction
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">ASTRA Intelligence Layer</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed font-sans">
                Entity recognition, temporal anchoring, prerequisite mapping, and conflict checking.
              </p>

              {/* Engine Processing Indicators */}
              <div className="mt-5 space-y-2 text-xs font-mono">
                <div className="p-2 rounded-lg bg-white border border-sky-200 flex items-center justify-between text-slate-800 font-medium">
                  <span>Named Entity Recognition</span>
                  <CheckCircle className="h-3.5 w-3.5 text-sky-600" />
                </div>
                <div className="p-2 rounded-lg bg-white border border-sky-200 flex items-center justify-between text-slate-800 font-medium">
                  <span>Temporal Extraction (Dates/Times)</span>
                  <CheckCircle className="h-3.5 w-3.5 text-sky-600" />
                </div>
                <div className="p-2 rounded-lg bg-white border border-sky-200 flex items-center justify-between text-slate-800 font-medium">
                  <span>Department & Cohort Mapping</span>
                  <CheckCircle className="h-3.5 w-3.5 text-sky-600" />
                </div>
                <div className="p-2 rounded-lg bg-white border border-sky-200 flex items-center justify-between text-slate-800 font-medium">
                  <span>Venue Double-Booking Scan</span>
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-sky-200 text-[11px] text-sky-800 font-mono font-medium">
              Knowledge Graph & pgvector Synchronized
            </div>
          </div>

          {/* Step 3: STRUCTURED ACTION */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-mono font-bold text-emerald-700">OUTPUT 03</span>
                <span className="text-[11px] font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200 font-semibold">
                  Action Ready
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">Actionable Campus Record</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed font-sans">
                Zero manual data entry. Ready for smart broadcast, calendar sync, and student feeds.
              </p>

              {/* Output Meta Fields */}
              <div className="mt-5 space-y-1.5 text-xs font-mono">
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                  <span className="text-slate-500">EVENT:</span>
                  <span className="text-slate-900 font-semibold">End-Sem Exams</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                  <span className="text-slate-500">DATE & TIME:</span>
                  <span className="text-emerald-700 font-semibold">15 May 2026, 10:00 AM</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                  <span className="text-slate-500">VENUE:</span>
                  <span className="text-slate-800 font-medium">Hall B & Turing Labs</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                  <span className="text-slate-500">AUDIENCE:</span>
                  <span className="text-sky-800 font-semibold">CSE 3rd Year (Sem 6)</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                  <span className="text-slate-500">ACTION:</span>
                  <span className="text-amber-800 font-semibold">Collect Hall Ticket</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-emerald-700 font-mono font-semibold">
              Status: Broadcast Scheduled
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
