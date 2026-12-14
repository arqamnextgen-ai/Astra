'use client';

import React, { useState, useEffect } from 'react';
import { UserSession, Notice } from '@/types';
import { Navbar } from '@/components/Navbar';
import { Sidebar, TabType } from '@/components/Sidebar';
import { RightSidebar } from '@/components/RightSidebar';
import { NoticeFeed } from '@/components/NoticeFeed';
import { SmartBroadcastStudio } from '@/components/SmartBroadcastStudio';
import { RagAssistant } from '@/components/RagAssistant';
import { DocumentIngestionStudio } from '@/components/DocumentIngestionStudio';
import { ComplaintsDesk } from '@/components/ComplaintsDesk';
import { TenantSecurityHub } from '@/components/TenantSecurityHub';
import { CampusEventsCalendar } from '@/components/CampusEventsCalendar';
import { CampusKnowledgeGraph } from '@/components/CampusKnowledgeGraph';
import { InstitutionalAnalytics } from '@/components/InstitutionalAnalytics';
import EnterpriseHub from '@/components/EnterpriseHub';
import { CampusDigitalTwin } from '@/components/CampusDigitalTwin';
import { PlacementHub } from '@/components/PlacementHub';
import { VoiceAIAssistant } from '@/components/VoiceAIAssistant';
import { ComplianceCopilot } from '@/components/ComplianceCopilot';
import { ParentPortal } from '@/components/ParentPortal';
import { MacroGovernanceCockpit } from '@/components/MacroGovernanceCockpit';
import { ExamVaultStudio } from '@/components/ExamVaultStudio';
import { WhistleblowerPortal } from '@/components/WhistleblowerPortal';
import { RegistrarBulkDesk } from '@/components/RegistrarBulkDesk';
import { LandingPage } from '@/components/landing/LandingPage';
import { PersonaLoginModal } from '@/components/landing/PersonaLoginModal';
import { fetchWithAuth, setApiToken } from '@/lib/api';
import { Loader2, Bot, Sparkles, X, ChevronUp } from 'lucide-react';

export default function DashboardPage() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('notices');
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'website' | 'dashboard'>('website');
  const [personaModalOpen, setPersonaModalOpen] = useState(false);
  const [rightSidebarExpanded, setRightSidebarExpanded] = useState(true);
  const [floatingAiOpen, setFloatingAiOpen] = useState(false);

  const loginAs = async (email: string, tenantId: string) => {
    setLoading(true);
    try {
      const data = await fetchWithAuth('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: 'Astra@2026', tenant_id: tenantId }),
      });
      setSession(data);
      setApiToken(data.access_token);
      // Fetch notices for new session
      const noticeData = await fetchWithAuth('/notices', {}, data.access_token);
      setNotices(noticeData);
    } catch (err) {
      console.error('Login error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Default initial session login as demo student (Alex Mercer)
    loginAs('student@example.edu', 'IU001');

    // Check if query params or hash indicate direct dashboard entry
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'dashboard') {
        setViewMode('dashboard');
      }
      const tabParam = params.get('tab');
      if (tabParam) {
        setActiveTab(tabParam as TabType);
      }
    }
  }, []);

  const refreshNotices = async () => {
    if (!session) return;
    try {
      const noticeData = await fetchWithAuth('/notices', {}, session.access_token);
      setNotices(noticeData);
    } catch (err) {
      console.error('Failed to refresh notices', err);
    }
  };

  // 1. Public Editorial Landing Page Mode (Renders immediately without blocking)
  if (viewMode === 'website') {
    return (
      <LandingPage
        onEnterDashboard={(targetTab) => {
          if (targetTab) setActiveTab(targetTab as TabType);
          setViewMode('dashboard');
          if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onSwitchPersona={(email, tenantId) => {
          loginAs(email, tenantId);
        }}
        currentEmail={session?.email}
      />
    );
  }

  // 2. Enterprise Dashboard Loading State
  if (loading && !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafbfc] text-slate-900">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 text-sky-600 animate-spin" />
          <p className="text-xs font-mono text-slate-600">Loading ASTRA Enterprise Platform...</p>
        </div>
      </div>
    );
  }

  // 3. Authenticated Enterprise Dashboard Mode
  if (!session) return null;

  return (
    <div className="min-h-screen flex flex-col bg-[#fbfbfd] bg-institutional-canvas text-slate-900">
      <Navbar
        currentSession={session}
        rightSidebarExpanded={rightSidebarExpanded}
        onToggleRightSidebar={() => setRightSidebarExpanded((prev) => !prev)}
        onNavigate={(tab) => setActiveTab(tab as TabType)}
      />

      <div className="flex flex-1 overflow-x-clip overflow-y-hidden">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          userRole={session.role}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
          <div key={activeTab} className="max-w-6xl mx-auto animate-dashboard-tab-in">
            {activeTab === 'notices' && (
              <NoticeFeed
                notices={notices}
                currentSession={session}
                onRefresh={refreshNotices}
              />
            )}

            {activeTab === 'broadcast' && (
              <SmartBroadcastStudio
                notices={notices}
                currentSession={session}
              />
            )}

            {activeTab === 'assistant' && (
              <RagAssistant currentSession={session} />
            )}

            {activeTab === 'documents' && (
              <DocumentIngestionStudio currentSession={session} />
            )}

            {activeTab === 'complaints' && (
              <ComplaintsDesk currentSession={session} />
            )}

            {activeTab === 'events' && (
              <CampusEventsCalendar currentSession={session} />
            )}

            {activeTab === 'graph' && (
              <CampusKnowledgeGraph
                userRole={session.role}
                tenantId={session.tenant_id}
              />
            )}

            {activeTab === 'analytics' && (
              <InstitutionalAnalytics
                userRole={session.role}
                tenantId={session.tenant_id}
              />
            )}

            {activeTab === 'security' && (
              <TenantSecurityHub currentSession={session} />
            )}

            {activeTab === 'enterprise' && (
              <EnterpriseHub />
            )}

            {activeTab === 'campus-twin' && (
              <CampusDigitalTwin
                currentSession={session}
                tenantId={session.tenant_id}
              />
            )}

            {activeTab === 'placement' && (
              <PlacementHub
                currentSession={session}
                tenantId={session.tenant_id}
              />
            )}

            {activeTab === 'voice-ai' && (
              <VoiceAIAssistant
                currentSession={session}
                tenantId={session.tenant_id}
              />
            )}

            {activeTab === 'compliance' && (
              <ComplianceCopilot
                currentSession={session}
                tenantId={session.tenant_id}
              />
            )}

            {activeTab === 'parent-portal' && (
              <ParentPortal
                currentSession={session}
                tenantId={session.tenant_id}
              />
            )}

            {activeTab === 'macro-governance' && (
              <MacroGovernanceCockpit
                currentSession={session}
                onNavigate={(tab) => setActiveTab(tab as TabType)}
              />
            )}

            {activeTab === 'exam-vault' && (
              <ExamVaultStudio currentSession={session} />
            )}

            {activeTab === 'whistleblower' && (
              <WhistleblowerPortal currentSession={session} />
            )}

            {activeTab === 'registrar-desk' && (
              <RegistrarBulkDesk currentSession={session} />
            )}
          </div>
        </main>

        <RightSidebar
          currentSession={session}
          onSwitchPersona={(email, tenantId) => loginAs(email, tenantId)}
          onReturnToWebsite={() => {
            setViewMode('website');
            if (typeof window !== 'undefined') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onOpenPersonaModal={() => setPersonaModalOpen(true)}
          expanded={rightSidebarExpanded}
          setExpanded={setRightSidebarExpanded}
        />
      </div>

      {/* Universal Floating AI Copilot Trigger (Available on Every Role & Dashboard View) */}
      <div className="fixed bottom-6 right-8 z-40">
        <button
          onClick={() => setFloatingAiOpen((prev) => !prev)}
          className="group relative flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#0a1128] via-[#16213e] to-[#0a1128] text-white px-4 py-3 shadow-xl hover:shadow-2xl border border-[#c5a880]/50 hover:border-[#c5a880] transition-all duration-300 hover:scale-105 cursor-pointer"
          aria-label="Universal Multi-Model AI Copilot"
        >
          <div className="relative flex h-7 w-7 items-center justify-center rounded-full bg-[#c5a880]/20 text-[#c5a880] border border-[#c5a880]/40">
            <Bot className="h-4 w-4" />
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-[#0a1128]" />
          </div>
          <div className="text-left pr-1">
            <div className="text-xs font-bold tracking-wide flex items-center gap-1.5 text-white font-sans">
              <span>Campus AI Copilot</span>
              <Sparkles className="h-3 w-3 text-[#c5a880] animate-pulse" />
            </div>
            <div className="text-[10px] font-mono text-[#c5a880]/90">
              Claude · Gemini · GPT-4o
            </div>
          </div>
        </button>
      </div>

      {/* Floating AI Copilot Modal Window */}
      {floatingAiOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-3 sm:p-6 animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl h-[86vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#0a1128] text-white border-b border-[#c5a880]/30 shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c5a880]/20 border border-[#c5a880]/40 text-[#c5a880]">
                  <Bot className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-didot text-white flex items-center gap-2">
                    Universal Multi-Model AI Copilot
                    <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-[#c5a880]/20 text-[#c5a880] border border-[#c5a880]/30 uppercase">
                      {session.role} CONTEXT ACTIVE
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-300 font-sans">
                    Switch seamlessly between Claude 3.5 Sonnet, Gemini 1.5 Flash, and GPT-4o
                  </p>
                </div>
              </div>
              <button
                onClick={() => setFloatingAiOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close Assistant"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 bg-[#fbfbfd]">
              <RagAssistant currentSession={session} />
            </div>
          </div>
        </div>
      )}

      {/* Global Persona Switcher Modal */}
      <PersonaLoginModal
        isOpen={personaModalOpen}
        onClose={() => setPersonaModalOpen(false)}
        onSelectPersona={(email, tenantId) => loginAs(email, tenantId)}
        activeEmail={session.email}
      />
    </div>
  );
}

