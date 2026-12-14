'use client';

import React from 'react';
import { UserSession } from '@/types';
import {
  Building2,
  Globe,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  User,
  GraduationCap,
  Briefcase,
  Layers,
  Activity,
  Database,
  Cpu,
  Zap,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { LivePulseDot } from '@/components/dashboard/DashboardVisuals';

interface RightSidebarProps {
  currentSession: UserSession;
  onSwitchPersona: (email: string, tenantId: string) => void;
  onReturnToWebsite?: () => void;
  onOpenPersonaModal?: () => void;
  expanded: boolean;
  setExpanded: React.Dispatch<React.SetStateAction<boolean>>;
}

const personas = [
  {
    email: 'chancellor@example.edu',
    tenant: 'IU001',
    name: 'Chancellor H.E. Khan',
    role: 'CHANCELLOR',
    department: 'University Board (CH-01)',
    icon: Building2,
    initials: 'CH',
  },
  {
    email: 'vc@example.edu',
    tenant: 'IU001',
    name: 'Prof. S. R. Naqvi',
    role: 'VICE_CHANCELLOR',
    department: 'Office of VC (VC-01)',
    icon: Building2,
    initials: 'VC',
  },
  {
    email: 'registrar@example.edu',
    tenant: 'IU001',
    name: 'Prof. Syed Aqeel Ahmad',
    role: 'REGISTRAR',
    department: 'Office of Registrar (REG-01)',
    icon: Building2,
    initials: 'RG',
  },
  {
    email: 'deputy_registrar@example.edu',
    tenant: 'IU001',
    name: 'Dr. Tariq Mahmood',
    role: 'DEPUTY_REGISTRAR',
    department: 'Academic Admin (DREG-01)',
    icon: Building2,
    initials: 'DR',
  },
  {
    email: 'coe@example.edu',
    tenant: 'IU001',
    name: 'Dr. M. K. Rizvi',
    role: 'COE',
    department: 'Exam Confidential (COE-01)',
    icon: Briefcase,
    initials: 'CE',
  },
  {
    email: 'dsw@example.edu',
    tenant: 'IU001',
    name: 'Prof. Rehana Begum',
    role: 'DSW',
    department: 'Student Welfare (DSW-01)',
    icon: GraduationCap,
    initials: 'DS',
  },
  {
    email: 'proctor@example.edu',
    tenant: 'IU001',
    name: 'Col. Farhan Qureshi',
    role: 'PROCTOR',
    department: 'Campus Discipline (PROC-01)',
    icon: ShieldCheck,
    initials: 'PR',
  },
  {
    email: 'dean@example.edu',
    tenant: 'IU001',
    name: 'Dr. K. Verma',
    role: 'DEAN',
    department: 'Faculty of Engg (DEAN-ENG-01)',
    icon: Building2,
    initials: 'KV',
  },
  {
    email: 'hod@example.edu',
    tenant: 'IU001',
    name: 'Dr. A. Sharma',
    role: 'HOD',
    department: 'Dept of CSE (HOD-CSE-01)',
    icon: Layers,
    initials: 'AS',
  },
  {
    email: 'faculty@example.edu',
    tenant: 'IU001',
    name: 'Dr. P. Mehta',
    role: 'FACULTY',
    department: 'CSE Dept (F-CSE-101)',
    icon: Briefcase,
    initials: 'PM',
  },
  {
    email: 'student@example.edu',
    tenant: 'IU001',
    name: 'Alex Mercer',
    role: 'STUDENT',
    department: 'Enr: 2022001042',
    icon: GraduationCap,
    initials: 'AM',
  },
  {
    email: 'admin@example.edu',
    tenant: 'IU001',
    name: 'Enterprise Admin',
    role: 'SUPER_ADMIN',
    department: 'Central IT (ADMIN-01)',
    icon: Cpu,
    initials: 'EA',
  },
];

const systemStats = [
  { label: 'AI Agents', value: '4 Active', icon: Cpu, status: 'emerald' as const },
  { label: 'DB Latency', value: '12ms', icon: Database, status: 'emerald' as const },
  { label: 'Email Queue', value: '0 pending', icon: Activity, status: 'emerald' as const },
  { label: 'RLS Policies', value: '847 active', icon: ShieldCheck, status: 'emerald' as const },
];

export const RightSidebar: React.FC<RightSidebarProps> = ({
  currentSession,
  onSwitchPersona,
  onReturnToWebsite,
  onOpenPersonaModal,
  expanded,
  setExpanded,
}) => {
  const currentTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <aside
      className="relative flex flex-col shrink-0 border-l border-slate-200/90 bg-[#fdfcfb] overflow-visible transition-all duration-300 ease-in-out select-none shadow-[-1px_0_3px_rgba(15,23,42,0.02)] z-20"
      style={{ width: expanded ? '272px' : '52px', minWidth: expanded ? '272px' : '52px' }}
      aria-label="Institutional Desk & Profile Sidebar"
    >
      {/* Scrollable Panel Content */}
      <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden py-3 px-2">
        {/* Expanded View */}
        {expanded ? (
          <div className="space-y-4">
            {/* 1. User Profile Card */}
            <div className="rounded-xl border border-slate-200/90 bg-white p-3 shadow-2xs overflow-hidden relative">
              {/* Decorative top accent */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#c5a880]/50 via-[#0a1128]/20 to-transparent" />

              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#0a1128] text-[#c5a880] font-didot font-bold text-sm shadow-xs shrink-0 border border-[#c5a880]/30">
                  {currentSession.full_name.charAt(0)}
                  {/* Online dot */}
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900 truncate font-sans">
                    {currentSession.full_name}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-mono font-semibold text-slate-700 border border-slate-200 uppercase">
                      {currentSession.role}
                    </span>
                    {currentSession.department_name && (
                      <span className="text-[10px] text-slate-500 truncate">
                        {currentSession.department_name}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Email row */}
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center gap-1.5">
                <User className="h-3 w-3 text-slate-400 shrink-0" />
                <span className="text-[10px] text-slate-500 font-mono truncate">{currentSession.email}</span>
              </div>
            </div>

            {/* 2. Tenant Badge */}
            <div className="rounded-xl border border-[#c5a880]/30 bg-[#f9f7f2] p-3 shadow-2xs">
              <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 mb-2 border-b border-slate-200/80 pb-1.5">
                <span className="flex items-center gap-1.5 text-[#7c5b2e] font-semibold">
                  <LivePulseDot color={currentSession.tenant_id === 'IU001' ? 'emerald' : 'amber'} />
                  ONLINE · ACCREDITED
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock className="h-2.5 w-2.5" />
                  {currentTime}
                </span>
              </div>
              <div className="mt-1">
                <div className="text-xs font-didot font-bold text-slate-900">
                  {currentSession.tenant_name}
                </div>
                <div className="text-[9px] text-slate-500 font-mono mt-0.5">
                  TENANT · {currentSession.tenant_id}
                </div>
              </div>
            </div>

            {/* 3. System Health Stats */}
            <div>
              <div className="px-1 mb-2 flex items-center justify-between">
                <span className="text-[9.5px] font-mono uppercase tracking-widest text-[#9a7b4f] font-semibold">
                  System Health
                </span>
                <span className="flex items-center gap-1 text-[9px] font-mono text-emerald-600 font-semibold">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                  </span>
                  All Nominal
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {systemStats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-lg border border-slate-200/90 bg-white px-2.5 py-2 shadow-2xs"
                    >
                      <div className="flex items-center gap-1 mb-1">
                        <Icon className="h-2.5 w-2.5 text-[#9a7b4f]" />
                        <span className="text-[8.5px] font-mono text-slate-400 uppercase tracking-wide truncate">
                          {stat.label}
                        </span>
                      </div>
                      <span className="text-[10.5px] font-mono font-semibold text-emerald-700">
                        {stat.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. Persona Switcher */}
            <div>
              <div className="px-1 mb-2 flex items-center justify-between">
                <span className="text-[9.5px] font-mono uppercase tracking-widest text-[#9a7b4f] font-semibold">
                  Academic Desk Switch
                </span>
                <span className="text-[9px] font-mono text-slate-400">RBAC</span>
              </div>

              <div className="space-y-1">
                {personas.map((p) => {
                  const isActive = currentSession.email === p.email;
                  const Icon = p.icon;

                  return (
                    <button
                      key={p.email}
                      onClick={() => onSwitchPersona(p.email, p.tenant)}
                      className={`group relative flex w-full items-center gap-2.5 rounded-lg p-2.5 text-left transition-all duration-150 cursor-pointer ${
                        isActive
                          ? 'bg-[#0a1128] text-[#fcfbf9] font-medium shadow-xs border border-[#c5a880]/40'
                          : 'bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-950 border border-slate-200/80'
                      }`}
                      id={`persona-btn-${p.email.split('@')[0]}`}
                    >
                      {/* Avatar */}
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-lg shrink-0 transition-colors text-[10px] font-mono font-bold ${
                          isActive
                            ? 'bg-[#18233f] text-[#c5a880] border border-[#c5a880]/30'
                            : 'bg-slate-100 text-slate-600 group-hover:text-slate-800'
                        }`}
                      >
                        {p.initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className={`text-[11px] font-semibold truncate ${isActive ? 'text-[#fcfbf9]' : 'text-slate-900'}`}>
                            {p.name}
                          </span>
                          {isActive && (
                            <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-[#c5a880]/20 text-[#c5a880] border border-[#c5a880]/30 font-semibold">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-[9px] mt-0.5">
                          <span className={`font-mono font-medium ${isActive ? 'text-[#c5a880]' : 'text-slate-500'}`}>
                            {p.role}
                          </span>
                          <span className={isActive ? 'text-slate-500' : 'text-slate-400'}>·</span>
                          <span className={`truncate ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                            {p.department}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Quick Actions */}
            <div className="space-y-1.5 pt-2 border-t border-slate-200/80">
              {onReturnToWebsite && (
                <button
                  onClick={onReturnToWebsite}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200/90 bg-white hover:bg-[#f6f4ee] text-[11px] font-medium text-slate-700 shadow-2xs transition-colors cursor-pointer"
                  id="return-to-portal-btn"
                >
                  <Globe className="h-3.5 w-3.5 text-[#9a7b4f]" />
                  <span>Return to Public Portal</span>
                </button>
              )}

              {onOpenPersonaModal && (
                <button
                  onClick={onOpenPersonaModal}
                  className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 text-[11px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                  id="all-personas-modal-btn"
                >
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  <span>All Campus Personas</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Collapsed View - Compact Icon Rail */
          <div className="flex flex-col items-center space-y-3 pt-1">
            {/* User Avatar */}
            <div className="relative group/avatar">
              <button
                onClick={() => setExpanded(true)}
                className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#0a1128] text-[#c5a880] font-didot font-bold text-xs shadow-xs border border-[#c5a880]/30 cursor-pointer hover:scale-105 transition-transform"
                title={currentSession.full_name}
              >
                {currentSession.full_name.charAt(0)}
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
              </button>
              {/* Tooltip */}
              <div className="pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-3 z-50 opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-150">
                <div className="relative bg-[#0a1128] text-[#fcfbf9] border border-[#c5a880]/30 text-xs font-medium px-3 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
                  <div>{currentSession.full_name}</div>
                  <div className="text-[9px] text-[#c5a880] font-mono">{currentSession.role}</div>
                  <span className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-[#0a1128]" />
                </div>
              </div>
            </div>

            {/* Tenant button */}
            <div className="relative group/tenant">
              <button
                onClick={() => setExpanded(true)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f9f7f2] border border-[#c5a880]/30 text-[#9a7b4f] cursor-pointer hover:bg-[#f2ece0] transition-colors"
                title={currentSession.tenant_name}
              >
                <Building2 className="h-4 w-4" />
              </button>
              <div className="pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-3 z-50 opacity-0 group-hover/tenant:opacity-100 transition-opacity duration-150">
                <div className="relative bg-[#0a1128] text-[#fcfbf9] border border-[#c5a880]/30 text-xs font-medium px-3 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
                  <div>{currentSession.tenant_name}</div>
                  <div className="text-[9px] text-[#c5a880] font-mono">{currentSession.tenant_id}</div>
                  <span className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-[#0a1128]" />
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="w-6 h-px bg-slate-200" />

            {/* Persona icon stack */}
            <div className="space-y-2 flex flex-col items-center">
              {personas.map((p) => {
                const isActive = currentSession.email === p.email;
                return (
                  <div key={p.email} className="relative group/p">
                    <button
                      onClick={() => onSwitchPersona(p.email, p.tenant)}
                      className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all cursor-pointer text-[9px] font-mono font-bold ${
                        isActive
                          ? 'bg-[#0a1128] text-[#c5a880] border border-[#c5a880]/40 shadow-xs'
                          : 'bg-slate-100 text-slate-500 hover:text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {p.initials}
                    </button>
                    <div className="pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-3 z-50 opacity-0 group-hover/p:opacity-100 transition-opacity duration-150">
                      <div className="relative bg-[#0a1128] text-[#fcfbf9] border border-[#c5a880]/30 text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
                        <span>{p.name}</span>
                        <span className="ml-1.5 text-[#c5a880] font-mono text-[9px]">({p.role})</span>
                        <span className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-[#0a1128]" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Return to Portal */}
            {onReturnToWebsite && (
              <div className="pt-2 border-t border-slate-200/80 w-full flex justify-center">
                <div className="relative group/portal">
                  <button
                    onClick={onReturnToWebsite}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-[#9a7b4f] hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <Globe className="h-3.5 w-3.5" />
                  </button>
                  <div className="pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-3 z-50 opacity-0 group-hover/portal:opacity-100 transition-opacity duration-150">
                    <div className="relative bg-[#0a1128] text-[#fcfbf9] border border-[#c5a880]/30 text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
                      <span>Public Portal</span>
                      <span className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-[#0a1128]" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Toggle Chevron Pill */}
      <button
        onClick={() => setExpanded((v) => !v)}
        aria-label={expanded ? 'Collapse right panel' : 'Expand right panel'}
        id="right-sidebar-toggle-btn"
        className="absolute -left-3 top-1/2 -translate-y-1/2 z-30 flex h-5 w-5 items-center justify-center rounded-full bg-white border border-slate-300 shadow-xs hover:border-[#c5a880] hover:text-[#0a1128] transition-all duration-150 text-slate-500 cursor-pointer"
        title={expanded ? 'Collapse panel' : 'Expand panel'}
      >
        {expanded ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>

      {/* Rail Line */}
      <div className="absolute left-0 top-0 h-full w-[1px] bg-slate-200/80 pointer-events-none" />
    </aside>
  );
};
