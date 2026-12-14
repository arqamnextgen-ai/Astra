'use client';

import React, { useState } from 'react';
import { LandingNav } from './LandingNav';
import { LandingHero } from './LandingHero';
import { TrustStrip } from './TrustStrip';
import { ProblemSection } from './ProblemSection';
import { IntelligenceLoop } from './IntelligenceLoop';
import { FeatureShowcase } from './FeatureShowcase';
import { SmartBroadcastSection } from './SmartBroadcastSection';
import { MultimodalSection } from './MultimodalSection';
import { PersonalizationSection } from './PersonalizationSection';
import { MultiTenantSection } from './MultiTenantSection';
import { AiAgentsSection } from './AiAgentsSection';
import { SecuritySection } from './SecuritySection';
import { ArchitectureSection } from './ArchitectureSection';
import { ProductPreviewSection } from './ProductPreviewSection';
import { CtaAndFooter } from './CtaAndFooter';
import { DemoRequestModal } from './DemoRequestModal';
import { PersonaLoginModal } from './PersonaLoginModal';
import { AstraNetworkBackground } from './AstraNetworkBackground';

interface LandingPageProps {
  onEnterDashboard: (targetTab?: string) => void;
  onSwitchPersona: (email: string, tenantId: string) => void;
  currentEmail?: string;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterDashboard,
  onSwitchPersona,
  currentEmail,
}) => {
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [personaModalOpen, setPersonaModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#fafbfc] text-slate-900 flex flex-col font-sans selection:bg-sky-500/20 selection:text-sky-900 relative">
      {/* 0. 3D Neural Constellation Network Background (Pointer-Events Disabled) */}
      <AstraNetworkBackground />

      {/* 1. Sticky Navigation */}
      <LandingNav
        onLaunchPlatform={() => onEnterDashboard()}
        onRequestDemo={() => setDemoModalOpen(true)}
        onOpenPersonaModal={() => setPersonaModalOpen(true)}
      />

      {/* Main Landing Page Flow (Video animation visible throughout until before footer) */}
      <div className="landing-content-flow relative z-10 flex flex-col">
        {/* 2. Hero Section & Product Architecture Pipeline */}
        <div id="platform-overview">
          <LandingHero
            onLaunchPlatform={() => onEnterDashboard()}
            onRequestDemo={() => setDemoModalOpen(true)}
          />
        </div>

        {/* 3. Multi-Tenant Trust Strip */}
        <TrustStrip onSelectTenantDemo={() => setPersonaModalOpen(true)} />

        {/* 4. Problem & Fragmented Reality Section */}
        <ProblemSection />

        {/* 5. ASTRA Core 6-Step Intelligence Loop */}
        <IntelligenceLoop />

        {/* 6. Feature Showcase */}
        <FeatureShowcase onLaunchPlatform={() => onEnterDashboard()} />

        {/* 7. SmartBroadcast Deep-Dive Studio */}
        <SmartBroadcastSection onLaunchPlatform={() => onEnterDashboard('broadcast')} />

        {/* 8. Multimodal OCR & Document Extraction */}
        <MultimodalSection />

        {/* 9. Personalized Campus Intelligence & Role Experience */}
        <PersonalizationSection />

        {/* 10. Multi-University SaaS & Strict Isolation */}
        <MultiTenantSection />

        {/* 11. Multi-Agent AI System & Tool Permission Gates */}
        <AiAgentsSection />

        {/* 12. Enterprise Security & Governance */}
        <SecuritySection />

        {/* 13. System Architecture & 14-Day Implementation Roadmap */}
        <ArchitectureSection />

        {/* 14. Product Dashboard Workbench Preview */}
        <ProductPreviewSection
          onLaunchPlatformTab={(tab) => onEnterDashboard(tab)}
        />
      </div>

      {/* 15. CTA Banner & Structured Footer (Footer closes page cleanly) */}
      <div className="relative z-20 bg-[#f8fafc]">
        <CtaAndFooter
          onLaunchPlatform={() => onEnterDashboard()}
          onRequestDemo={() => setDemoModalOpen(true)}
          onOpenPersonaModal={() => setPersonaModalOpen(true)}
        />
      </div>

      {/* Modals */}
      <DemoRequestModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
      />

      <PersonaLoginModal
        isOpen={personaModalOpen}
        onClose={() => setPersonaModalOpen(false)}
        onSelectPersona={(email, tenantId) => {
          onSwitchPersona(email, tenantId);
          onEnterDashboard();
        }}
        activeEmail={currentEmail}
      />
    </div>
  );
};
