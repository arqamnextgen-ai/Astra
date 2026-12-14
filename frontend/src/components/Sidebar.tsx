'use client';

import React, { useState } from 'react';
import {
  Bell,
  Radio,
  Bot,
  AlertCircle,
  ShieldCheck,
  Calendar,
  BarChart3,
  Layers,
  Files,
  Network,
  Building2,
  ChevronRight,
  ChevronLeft,
  Briefcase,
  Award,
  Mic,
  Compass,
  Users,
  Cpu,
  TrendingUp,
  ShieldAlert,
  FileKey,
  Crown,
  FileSpreadsheet,
} from 'lucide-react';
import { LivePulseDot } from '@/components/dashboard/DashboardVisuals';

export type TabType =
  | 'notices'
  | 'broadcast'
  | 'assistant'
  | 'documents'
  | 'complaints'
  | 'whistleblower'
  | 'exam-vault'
  | 'registrar-desk'
  | 'macro-governance'
  | 'events'
  | 'graph'
  | 'analytics'
  | 'security'
  | 'enterprise'
  | 'campus-twin'
  | 'placement'
  | 'voice-ai'
  | 'compliance'
  | 'parent-portal';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  userRole: string;
}

const ALL_ROLES = [
  'CHANCELLOR',
  'PRO_CHANCELLOR',
  'VICE_CHANCELLOR',
  'REGISTRAR',
  'DEPUTY_REGISTRAR',
  'DEAN',
  'COE',
  'DSW',
  'PROCTOR',
  'HOD',
  'FACULTY',
  'STAFF',
  'STUDENT',
  'SUPER_ADMIN',
];

const sections = [
  {
    title: 'EXECUTIVE & LEADERSHIP',
    color: 'amber',
    items: [
      {
        id: 'macro-governance' as TabType,
        label: 'Macro Governance Cockpit',
        icon: Crown,
        badge: 'Executive',
        allowedRoles: ['CHANCELLOR', 'PRO_CHANCELLOR', 'VICE_CHANCELLOR', 'REGISTRAR', 'SUPER_ADMIN'],
      },
      {
        id: 'exam-vault' as TabType,
        label: 'COE Exam Vault & Watermark',
        icon: FileKey,
        badge: 'Forensic',
        allowedRoles: ['COE', 'VICE_CHANCELLOR', 'REGISTRAR', 'DEAN', 'SUPER_ADMIN'],
      },
      {
        id: 'whistleblower' as TabType,
        label: 'Anti-Ragging & Whistleblower',
        icon: ShieldAlert,
        badge: 'Confidential',
        allowedRoles: ['STUDENT', 'DSW', 'PROCTOR', 'VICE_CHANCELLOR', 'REGISTRAR', 'SUPER_ADMIN'],
      },
      {
        id: 'registrar-desk' as TabType,
        label: 'Registrar Bulk CSV Desk',
        icon: FileSpreadsheet,
        badge: '15k+ Bulk',
        allowedRoles: ['REGISTRAR', 'DEPUTY_REGISTRAR', 'SUPER_ADMIN', 'DEAN', 'HOD', 'VICE_CHANCELLOR'],
      },
      {
        id: 'broadcast' as TabType,
        label: 'SmartBroadcast Studio',
        icon: Radio,
        badge: 'WhatsApp/Email',
        allowedRoles: ['CHANCELLOR', 'PRO_CHANCELLOR', 'VICE_CHANCELLOR', 'REGISTRAR', 'DEPUTY_REGISTRAR', 'COE', 'DEAN', 'HOD', 'SUPER_ADMIN'],
      },
    ],
  },
  {
    title: 'CAMPUS INTELLIGENCE',
    color: 'sky',
    items: [
      {
        id: 'notices' as TabType,
        label: 'Campus Notice Feed',
        icon: Bell,
        badge: '15k Redis',
        allowedRoles: ALL_ROLES,
      },
      {
        id: 'assistant' as TabType,
        label: 'Multi-Model AI Copilot',
        icon: Bot,
        badge: 'Claude/Gemini/GPT',
        allowedRoles: ALL_ROLES,
      },
      {
        id: 'documents' as TabType,
        label: 'Batch Upload & Knowledge (100 Files)',
        icon: Files,
        badge: 'Batch 100',
        allowedRoles: ['CHANCELLOR', 'PRO_CHANCELLOR', 'VICE_CHANCELLOR', 'REGISTRAR', 'DEPUTY_REGISTRAR', 'COE', 'DEAN', 'DSW', 'PROCTOR', 'HOD', 'FACULTY', 'SUPER_ADMIN'],
      },
      {
        id: 'graph' as TabType,
        label: 'Campus Knowledge Graph',
        icon: Network,
        badge: 'Graph RAG',
        allowedRoles: ['CHANCELLOR', 'VICE_CHANCELLOR', 'REGISTRAR', 'DEPUTY_REGISTRAR', 'DEAN', 'HOD', 'FACULTY', 'STUDENT', 'SUPER_ADMIN'],
      },
      {
        id: 'voice-ai' as TabType,
        label: 'Voice AI & Audio Studio',
        icon: Mic,
        badge: 'Multimodal',
        allowedRoles: ALL_ROLES,
      },
    ],
  },
  {
    title: 'SPATIAL & WELFARE',
    color: 'purple',
    items: [
      {
        id: 'complaints' as TabType,
        label: 'Student Grievance Desk',
        icon: AlertCircle,
        badge: 'SLA Engine',
        allowedRoles: ['STUDENT', 'DSW', 'PROCTOR', 'REGISTRAR', 'DEPUTY_REGISTRAR', 'HOD', 'FACULTY', 'DEAN', 'SUPER_ADMIN'],
      },
      {
        id: 'campus-twin' as TabType,
        label: '3D Campus Digital Twin',
        icon: Compass,
        badge: 'Spatial 3D',
        allowedRoles: ALL_ROLES,
      },
      {
        id: 'events' as TabType,
        label: 'Campus Events & Calendar',
        icon: Calendar,
        badge: 'Events',
        allowedRoles: ALL_ROLES,
      },
    ],
  },
  {
    title: 'CAREER & GOVERNANCE',
    color: 'emerald',
    items: [
      {
        id: 'placement' as TabType,
        label: 'Corporate Connect & ATS',
        icon: Briefcase,
        badge: 'Tier-1',
        allowedRoles: ['STUDENT', 'FACULTY', 'HOD', 'DEAN', 'SUPER_ADMIN'],
      },
      {
        id: 'parent-portal' as TabType,
        label: 'Parent Outreach & WhatsApp',
        icon: Users,
        badge: 'PWA',
        allowedRoles: ALL_ROLES,
      },
      {
        id: 'analytics' as TabType,
        label: 'Institutional KPIs & Health',
        icon: BarChart3,
        badge: 'Telemetry',
        allowedRoles: ['CHANCELLOR', 'PRO_CHANCELLOR', 'VICE_CHANCELLOR', 'REGISTRAR', 'DEPUTY_REGISTRAR', 'COE', 'DEAN', 'HOD', 'SUPER_ADMIN'],
      },
      {
        id: 'compliance' as TabType,
        label: 'Accreditation Copilot (NAAC)',
        icon: Award,
        badge: 'NAAC A++',
        allowedRoles: ['CHANCELLOR', 'VICE_CHANCELLOR', 'REGISTRAR', 'DEPUTY_REGISTRAR', 'DEAN', 'HOD', 'SUPER_ADMIN'],
      },
      {
        id: 'enterprise' as TabType,
        label: 'Enterprise SSO & ERP',
        icon: Building2,
        badge: 'SAML/OIDC',
        allowedRoles: ['CHANCELLOR', 'VICE_CHANCELLOR', 'REGISTRAR', 'DEPUTY_REGISTRAR', 'DEAN', 'HOD', 'SUPER_ADMIN'],
      },
      {
        id: 'security' as TabType,
        label: 'Tenant Security & Isolation',
        icon: ShieldCheck,
        badge: 'Verified',
        allowedRoles: ['CHANCELLOR', 'VICE_CHANCELLOR', 'REGISTRAR', 'DEPUTY_REGISTRAR', 'COE', 'DEAN', 'DSW', 'PROCTOR', 'HOD', 'FACULTY', 'SUPER_ADMIN'],
      },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userRole }) => {
  const [expanded, setExpanded] = useState(true);

  const visibleSections = sections.map((section) => ({
    ...section,
    items: section.items.filter((item) => item.allowedRoles.includes(userRole)),
  })).filter((s) => s.items.length > 0);

  const totalItems = visibleSections.reduce((acc, s) => acc + s.items.length, 0);

  return (
    <div
      className="relative flex flex-col shrink-0 border-r border-slate-200/90 bg-[#fdfcfb] overflow-visible transition-all duration-300 ease-in-out select-none"
      style={{ width: expanded ? '248px' : '52px', minWidth: expanded ? '248px' : '52px' }}
    >
      {/* Scrollable Nav Content */}
      <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden py-3">

        {/* Module count header — only when expanded */}
        {expanded && (
          <div className="px-3.5 mb-3 flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
              {totalItems} Modules
            </span>
            <span className="flex items-center gap-1 text-[10px] font-mono text-[#9a7b4f] font-semibold">
              <LivePulseDot color="emerald" />
              v2.4
            </span>
          </div>
        )}

        <div className="space-y-1.5">
          {visibleSections.map((section, sectionIdx) => (
            <div key={section.title}>
              {/* Section Divider */}
              {sectionIdx > 0 && (
                <div className={`mx-3 my-2 h-px ${expanded ? 'bg-slate-100' : 'bg-slate-100'}`} />
              )}

              {/* Section label */}
              <div
                className="px-3 overflow-hidden transition-all duration-200"
                style={{ opacity: expanded ? 1 : 0, height: expanded ? '22px' : '0px', marginBottom: expanded ? '4px' : '0px' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[9.5px] font-mono uppercase tracking-widest text-[#9a7b4f] font-semibold whitespace-nowrap">
                    {section.title}
                  </span>
                  <span className="text-[9px] font-mono text-slate-300">
                    {section.items.length}
                  </span>
                </div>
              </div>

              {/* Nav Items */}
              <nav className="space-y-0.5 px-2">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <div key={item.id} className="relative group/item">
                      <button
                        onClick={() => setActiveTab(item.id)}
                        className={`relative flex w-full items-center gap-2.5 rounded-lg py-2 text-[12.5px] transition-all duration-150 ${
                          expanded ? 'px-2.5' : 'px-0 justify-center'
                        } ${
                          isActive
                            ? 'bg-[#0a1128] text-[#fcfbf9] font-medium shadow-xs'
                            : 'text-slate-600 font-normal hover:bg-slate-100 hover:text-slate-950'
                        }`}
                        id={`sidebar-tab-${item.id}`}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        {/* Active left accent bar */}
                        {isActive && (
                          <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-[#c5a880]" />
                        )}

                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            isActive ? 'text-[#c5a880]' : 'text-slate-400 group-hover/item:text-slate-700'
                          }`}
                        />

                        {expanded && (
                          <span className="flex flex-1 items-center justify-between overflow-hidden whitespace-nowrap font-sans">
                            <span className="truncate text-[12.5px]">{item.label}</span>
                            {item.badge && (
                              <span
                                className={`ml-2 shrink-0 rounded px-1.5 py-0.5 text-[8.5px] font-mono font-semibold ${
                                  isActive
                                    ? 'bg-[#18233f] text-[#dfcfb8] border border-[#c5a880]/30'
                                    : 'bg-[#f4efe4] text-[#7c5b2e] border border-[#c5a880]/30'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </span>
                        )}
                      </button>

                      {/* Tooltip in collapsed mode */}
                      {!expanded && (
                        <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-4 z-50 opacity-0 group-hover/item:opacity-100 transition-opacity duration-150">
                          <div className="relative bg-[#0a1128] text-[#fcfbf9] border border-[#c5a880]/30 text-xs font-medium px-3 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
                            {item.label}
                            {item.badge && (
                              <span className="ml-1.5 text-[#c5a880] font-mono text-[9px]">· {item.badge}</span>
                            )}
                            <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[#0a1128]" />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Bottom footer card - only when expanded */}
        {expanded && (
          <div className="mx-2.5 mt-6 rounded-xl border border-[#c5a880]/25 bg-gradient-to-b from-[#f9f7f2] to-[#f6f3ec] p-3 shadow-2xs">
            {/* Architecture info */}
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 font-didot mb-1.5">
              <Layers className="h-3.5 w-3.5 text-[#9a7b4f] shrink-0" />
              <span className="whitespace-nowrap">ASTRA Platform</span>
            </div>
            <p className="text-[10.5px] text-slate-500 leading-normal font-sans mb-2.5">
              One University. One Intelligent Layer.
            </p>

            {/* System stats row */}
            <div className="grid grid-cols-2 gap-1.5 mb-2.5">
              <div className="rounded-lg bg-white border border-slate-200/80 px-2 py-1.5">
                <div className="flex items-center gap-1 mb-0.5">
                  <Cpu className="h-2.5 w-2.5 text-[#9a7b4f]" />
                  <span className="text-[9px] font-mono text-slate-400 uppercase">AI Engine</span>
                </div>
                <span className="text-[10px] font-mono font-semibold text-emerald-700">Active</span>
              </div>
              <div className="rounded-lg bg-white border border-slate-200/80 px-2 py-1.5">
                <div className="flex items-center gap-1 mb-0.5">
                  <TrendingUp className="h-2.5 w-2.5 text-[#9a7b4f]" />
                  <span className="text-[9px] font-mono text-slate-400 uppercase">RLS</span>
                </div>
                <span className="text-[10px] font-mono font-semibold text-emerald-700">Verified</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono border-t border-slate-200/80 pt-2">
              <span className="flex items-center gap-1 text-[#7c5b2e] font-semibold">
                <LivePulseDot color="emerald" />
                All Systems Nominal
              </span>
              <span className="text-slate-400">Phase 8</span>
            </div>
          </div>
        )}
      </div>

      {/* Toggle chevron pill on rail */}
      <button
        onClick={() => setExpanded((v) => !v)}
        aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
        id="sidebar-toggle-btn"
        className="absolute -right-3 top-1/2 -translate-y-1/2 z-30 flex h-5 w-5 items-center justify-center rounded-full bg-white border border-slate-300 shadow-xs hover:border-[#c5a880] hover:text-[#0a1128] transition-all duration-150 text-slate-500 cursor-pointer"
      >
        {expanded ? <ChevronLeft className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
      </button>

      {/* Rail line */}
      <div className="absolute right-0 top-0 h-full w-[1px] bg-slate-200/80 pointer-events-none" />
    </div>
  );
};
