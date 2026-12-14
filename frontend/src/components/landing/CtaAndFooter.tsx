'use client';

import React from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Mail, Building2, CheckCircle2 } from 'lucide-react';

interface CtaAndFooterProps {
  onLaunchPlatform: () => void;
  onRequestDemo: () => void;
  onOpenPersonaModal: () => void;
}

export const CtaAndFooter: React.FC<CtaAndFooterProps> = ({
  onLaunchPlatform,
  onRequestDemo,
  onOpenPersonaModal,
}) => {
  return (
    <>
      {/* High-Trust Editorial CTA Banner */}
      <section className="section-padding bg-slate-50 border-t border-slate-200 relative overflow-hidden">
        <div className="container-custom">
          <div className="p-8 sm:p-14 rounded-3xl border border-sky-200 bg-gradient-to-b from-white to-sky-50/50 relative overflow-hidden shadow-sm">
            {/* Ambient Background Accent */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-3xl relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-300 bg-sky-100 px-3.5 py-1 text-xs font-mono text-sky-800 font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                <span>Institutional Deployment Ready</span>
              </div>

              <h2 className="mt-5 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 leading-[1.15]">
                Bring intelligent clarity to your university campus.
              </h2>

              <p className="mt-5 text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
                Connect your academic notices, faculty workflows, and student communications into a single, high-trust intelligence layer with zero data leakage.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  onClick={onLaunchPlatform}
                  className="btn-pill-primary text-sm shadow-sm"
                >
                  <span>Launch Live Platform</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  onClick={onRequestDemo}
                  className="btn-pill-secondary text-sm shadow-2xs"
                >
                  <span>Request Institutional Demo</span>
                </button>

                <button
                  onClick={onOpenPersonaModal}
                  className="btn-pill-outline text-sm"
                >
                  <span>Test Live Personas</span>
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-6 text-xs text-slate-600 font-sans">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Enterprise Campus Deployment
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> PostgreSQL 16 Row-Level Security
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Cryptographic RBAC Enforcement
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Structured Enterprise Footer */}
      <footer className="border-t border-slate-200 bg-white py-14">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-8 pb-12 border-b border-slate-200">
            {/* Column 1 & 2: Brand Info */}
            <div className="col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 border border-slate-200 text-sky-600 shadow-2xs">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <span className="font-display text-lg font-bold tracking-tight text-slate-900">ASTRA</span>
                  <p className="text-[11px] text-slate-500">University Intelligence Platform</p>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed font-sans max-w-sm">
                “One University. One Intelligent Layer.” Engineered to centralize academic communication, eliminate administrative friction, and provide role-personalized intelligence.
              </p>

              <div className="pt-2 text-xs text-slate-500 font-mono">
                System Status: <span className="text-emerald-700 font-semibold">All Services Operational</span>
              </div>
            </div>

            {/* Column 3: Platform */}
            <div className="space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-display">Platform</h5>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><a href="#platform-overview" className="hover:text-slate-900 transition-colors">Architecture</a></li>
                <li><a href="#intelligence-loop" className="hover:text-slate-900 transition-colors">Intelligence Loop</a></li>
                <li><a href="#smart-broadcast" className="hover:text-slate-900 transition-colors">SmartBroadcast Studio</a></li>
                <li><a href="#features-showcase" className="hover:text-slate-900 transition-colors">Knowledge Graph</a></li>
                <li><a href="#ai-agents" className="hover:text-slate-900 transition-colors">Specialized AI Agents</a></li>
              </ul>
            </div>

            {/* Column 4: Solutions */}
            <div className="space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-display">Solutions</h5>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><span className="text-slate-700 font-medium">University Deans</span></li>
                <li><span className="text-slate-700 font-medium">Department HODs</span></li>
                <li><span className="text-slate-700 font-medium">Faculty Members</span></li>
                <li><span className="text-slate-700 font-medium">Enrolled Students</span></li>
                <li><span className="text-slate-700 font-medium">Proctors & Facilities</span></li>
              </ul>
            </div>

            {/* Column 5: Security */}
            <div className="space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-display">Security</h5>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><a href="#security" className="hover:text-slate-900 transition-colors">Row-Level Security (RLS)</a></li>
                <li><a href="#security" className="hover:text-slate-900 transition-colors">RBAC Enforcement</a></li>
                <li><a href="#security" className="hover:text-slate-900 transition-colors">Multi-Tenant Isolation</a></li>
                <li><a href="#security" className="hover:text-slate-900 transition-colors">Audit Logging</a></li>
                <li><a href="#security" className="hover:text-slate-900 transition-colors">Human Approvals</a></li>
              </ul>
            </div>

            {/* Column 6: Deployment */}
            <div className="space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-display">Deployment</h5>
              <ul className="space-y-2 text-xs font-mono">
                <li><span className="text-sky-800 font-medium">Central Campus Node</span></li>
                <li><span className="text-slate-700 font-medium">PostgreSQL 16 Engine</span></li>
                <li><span className="text-indigo-800 font-medium">pgvector Store</span></li>
                <li><span className="text-emerald-800 font-medium">Human-in-the-Loop Gateway</span></li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright & Institutional Credit */}
          <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              © 2026 ASTRA Platform. All rights reserved. Enterprise University Intelligence & Communication.
            </div>

            <div className="flex items-center gap-1.5 font-sans">
              <span className="text-slate-600">Engineered for institutional academic excellence and verified campus communication.</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
