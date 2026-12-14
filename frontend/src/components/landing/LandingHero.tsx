'use client';

import React from 'react';
import { ArrowRight, Sparkles, Building2, Layers, ChevronRight, Cpu, Radio } from 'lucide-react';
import { AnimatedHeadline } from './AnimatedHeadline';
import { AnimatedCounter, FadeInView } from './ScrollAnimations';
import { MagneticButton, TiltCard3D } from './TiltCard3D';
import { Globe3D, DataFlowLines, ParallaxLayer } from './VisualEffects';

interface LandingHeroProps {
  onLaunchPlatform: () => void;
  onRequestDemo: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onLaunchPlatform,
  onRequestDemo,
}) => {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 bg-transparent">
      {/* Ambient lighting gradient: harmonizes hero headline readability with luminous silk and synaptic nodes */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden select-none">
        <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-transparent" />
      </div>

      <div className="container-custom">

        {/* ── Top Eyebrow Badge (fade in) ── */}
        <FadeInView direction="up" delay={0} className="flex justify-center">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 shadow-2xs">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-slate-700 font-sans">
              Enterprise University Intelligence &amp; Communication
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-xs text-sky-700 font-medium">Unified Campus System</span>
          </div>
        </FadeInView>

        {/* ── Two-column layout: Headline left, Globe right ── */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Left: Headline + CTAs + Stats */}
          <div>
            {/* 3D Staggered Headline */}
            <AnimatedHeadline
              line1="One University."
              line2="One Intelligent Layer."
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.14]"
              line2ClassName="text-slate-400"
            />

            <FadeInView direction="up" delay={500}>
              <p className="mt-5 text-base sm:text-lg text-slate-600 font-sans font-normal leading-relaxed max-w-xl">
                The AI-powered intelligence and communication OS engineered for modern universities.
                Understand scattered notices, personalize delivery, and automate campus workflows.
              </p>
            </FadeInView>

            {/* Magnetic CTA Buttons */}
            <FadeInView direction="up" delay={700}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <MagneticButton
                  className="btn-pill-primary"
                  onClick={onLaunchPlatform}
                  strength={0.3}
                >
                  <span>Launch Live Platform</span>
                  <ArrowRight className="h-4 w-4 ml-1" />
                </MagneticButton>

                <MagneticButton
                  className="btn-pill-secondary"
                  onClick={onRequestDemo}
                  strength={0.25}
                >
                  <span>Request University Demo</span>
                </MagneticButton>

                <MagneticButton
                  as="a"
                  className="btn-pill-outline"
                  strength={0.2}
                >
                  <span>Explore Architecture</span>
                </MagneticButton>
              </div>
            </FadeInView>

            {/* Animated Stats */}
            <FadeInView direction="up" delay={900}>
              <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-5 text-left">
                <div>
                  <div className="font-sans text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    <AnimatedCounter target={99.4} suffix="%" decimals={1} duration={1600} />
                  </div>
                  <div className="text-[13px] text-slate-500 font-sans font-medium mt-1">Delivery SLA</div>
                </div>
                <div>
                  <div className="font-sans text-2xl sm:text-3xl font-bold text-emerald-600 tracking-tight">
                    <AnimatedCounter target={0} suffix="%" duration={800} />
                  </div>
                  <div className="text-[13px] text-slate-500 font-sans font-medium mt-1">Data Leakage</div>
                </div>
                <div>
                  <div className="font-sans text-2xl sm:text-3xl font-bold text-sky-600 tracking-tight">
                    <AnimatedCounter target={8} suffix="" duration={1200} />
                  </div>
                  <div className="text-[13px] text-slate-500 font-sans font-medium mt-1">Campus AI Agents</div>
                </div>
                <div>
                  <div className="font-sans text-2xl sm:text-3xl font-bold text-indigo-600 tracking-tight">
                    <AnimatedCounter target={14} suffix=" Days" duration={1400} />
                  </div>
                  <div className="text-[13px] text-slate-500 font-sans font-medium mt-1">Institutional Rollout</div>
                </div>
              </div>
            </FadeInView>
          </div>

          {/* Right: 3D Globe (parallax) */}
          <FadeInView direction="right" delay={300} className="hidden lg:flex justify-center items-center">
            <ParallaxLayer speed={-0.08}>
              <Globe3D className="w-full max-w-sm mx-auto" />
            </ParallaxLayer>
          </FadeInView>
        </div>

        {/* ── 4-Stage Pipeline Architecture Card (with 3D tilt + data flow) ── */}
        <FadeInView direction="up" delay={200} className="mt-16 max-w-5xl mx-auto">
          <TiltCard3D intensity={5} scale={1.01} glare={true}>
            <div className="surface-card p-6 sm:p-8 relative overflow-hidden border border-slate-200 shadow-lg bg-white">
              {/* Window chrome */}
              <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-slate-200" />
                    <div className="h-3 w-3 rounded-full bg-slate-200" />
                    <div className="h-3 w-3 rounded-full bg-slate-200" />
                  </div>
                  <span className="text-xs font-mono text-slate-500">
                    ASTRA Institutional Pipeline · Ingestion → Orchestration → Personalized Delivery
                  </span>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-mono text-slate-600">Live Simulation</span>
                </div>
              </div>

              {/* 4-Stage Grid */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-3">
                {/* Stage 1 */}
                <TiltCard3D intensity={8} scale={1.04} glare={true}>
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono text-sky-600 font-semibold tracking-wider">STAGE 01</span>
                        <Layers className="h-4 w-4 text-slate-400" />
                      </div>
                      <h4 className="mt-2 text-sm font-semibold text-slate-900 font-display">University Ingestion</h4>
                      <p className="mt-1 text-xs text-slate-500">Heterogeneous campus inputs</p>
                    </div>
                    <div className="mt-4 space-y-1.5 text-xs text-slate-700">
                      <div className="bg-white px-2.5 py-1.5 rounded border border-slate-200">PDF Circulars &amp; Notices</div>
                      <div className="bg-white px-2.5 py-1.5 rounded border border-slate-200">Scanned Exam Schedules</div>
                      <div className="bg-white px-2.5 py-1.5 rounded border border-slate-200">ERP &amp; Student Info</div>
                    </div>
                  </div>
                </TiltCard3D>

                {/* Stage 2 */}
                <TiltCard3D intensity={8} scale={1.04} glare={true}>
                  <div className="bg-sky-50 border border-sky-200 p-4 rounded-lg flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono text-sky-600 font-semibold tracking-wider">STAGE 02</span>
                        <Cpu className="h-4 w-4 text-sky-500" />
                      </div>
                      <h4 className="mt-2 text-sm font-semibold text-slate-900 font-display">ASTRA Engine</h4>
                      <p className="mt-1 text-xs text-slate-500">Semantic parsing &amp; Graph RAG</p>
                    </div>
                    <div className="mt-4 space-y-1.5 text-xs">
                      <div className="bg-white px-2.5 py-1.5 rounded border border-sky-200 text-sky-700">Multimodal OCR &amp; Entities</div>
                      <div className="bg-white px-2.5 py-1.5 rounded border border-sky-200 text-sky-700">Knowledge Graph Links</div>
                      <div className="bg-white px-2.5 py-1.5 rounded border border-sky-200 text-sky-700">Conflict Pre-Detection</div>
                    </div>
                  </div>
                </TiltCard3D>

                {/* Stage 3 */}
                <TiltCard3D intensity={8} scale={1.04} glare={true}>
                  <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-lg flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono text-indigo-600 font-semibold tracking-wider">STAGE 03</span>
                        <Building2 className="h-4 w-4 text-indigo-500" />
                      </div>
                      <h4 className="mt-2 text-sm font-semibold text-slate-900 font-display">Role RBAC Filtering</h4>
                      <p className="mt-1 text-xs text-slate-500">Strict tenant isolation</p>
                    </div>
                    <div className="mt-4 space-y-1.5 text-xs text-slate-700">
                      <div className="bg-white px-2.5 py-1.5 rounded border border-indigo-200 flex justify-between">
                        <span>Dean / Higher Admin</span>
                        <span className="text-emerald-600 font-mono text-[10px]">ALL</span>
                      </div>
                      <div className="bg-white px-2.5 py-1.5 rounded border border-indigo-200 flex justify-between">
                        <span>HoD / Department</span>
                        <span className="text-sky-600 font-mono text-[10px]">DEPT</span>
                      </div>
                      <div className="bg-white px-2.5 py-1.5 rounded border border-indigo-200 flex justify-between">
                        <span>Students &amp; Faculty</span>
                        <span className="text-slate-500 font-mono text-[10px]">COHORT</span>
                      </div>
                    </div>
                  </div>
                </TiltCard3D>

                {/* Stage 4 */}
                <TiltCard3D intensity={8} scale={1.04} glare={true}>
                  <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono text-emerald-600 font-semibold tracking-wider">STAGE 04</span>
                        <Radio className="h-4 w-4 text-emerald-500" />
                      </div>
                      <h4 className="mt-2 text-sm font-semibold text-slate-900 font-display">Automated Action</h4>
                      <p className="mt-1 text-xs text-slate-500">Multi-channel broadcast</p>
                    </div>
                    <div className="mt-4 space-y-1.5 text-xs">
                      <div className="bg-white px-2.5 py-1.5 rounded border border-emerald-200 text-emerald-700">Email &amp; WhatsApp API</div>
                      <div className="bg-white px-2.5 py-1.5 rounded border border-emerald-200 text-emerald-700">Campus Events &amp; Calendar</div>
                      <div className="bg-white px-2.5 py-1.5 rounded border border-emerald-200 text-emerald-700">Analytics &amp; SLA Tracking</div>
                    </div>
                  </div>
                </TiltCard3D>
              </div>

              {/* Animated Data Flow between stages */}
              <div className="mt-4 hidden md:block">
                <DataFlowLines stages={4} className="px-2" />
              </div>

              {/* Bottom strip */}
              <div className="mt-5 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700">Live Active Demonstrator:</span>
                  <span>Institutional Campus Environment (Deployment Node 01)</span>
                </div>
                <button
                  onClick={onLaunchPlatform}
                  className="text-sky-600 hover:text-sky-700 font-medium inline-flex items-center gap-1 transition-colors"
                >
                  Launch interactive workbench <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </TiltCard3D>
        </FadeInView>
      </div>
    </section>
  );
};
