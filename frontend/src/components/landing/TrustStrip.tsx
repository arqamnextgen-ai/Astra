'use client';

import React from 'react';
import { ShieldCheck, Building2, Lock, ArrowUpRight } from 'lucide-react';

interface TrustStripProps {
  onSelectTenantDemo?: (tenantId: string) => void;
}

export const TrustStrip: React.FC<TrustStripProps> = ({ onSelectTenantDemo }) => {
  const tenants = [
    {
      id: 'ACAD-01',
      name: 'Academic Affairs & Faculty Desk',
      short: 'Dean & HOD Office',
      badge: 'Primary Academic Layer',
      color: 'border-sky-500/30 text-sky-400',
      activeUsers: 'Synchronized',
    },
    {
      id: 'STUD-01',
      name: 'Student Lifecycle Intelligence',
      short: 'Enrolled Cohorts',
      badge: 'Personalized Delivery',
      color: 'border-rose-500/30 text-rose-400',
      activeUsers: 'Active Feeds',
    },
    {
      id: 'EXAM-01',
      name: 'Examination & Registrar Hub',
      short: 'Authenticated Records',
      badge: 'Role-Gated Records',
      color: 'border-amber-500/30 text-amber-400',
      activeUsers: 'Cryptographic RLS',
    },
    {
      id: 'COMM-01',
      name: 'SmartBroadcast Automation',
      short: 'Omnichannel Dispatch',
      badge: 'Email, WhatsApp & CMS',
      color: 'border-emerald-500/30 text-emerald-400',
      activeUsers: 'Human-Approved',
    },
  ];

  return (
    <div className="border-y border-slate-200 bg-white/90 py-10 shadow-sm">
      <div className="container-custom">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span className="text-xs font-semibold text-slate-600 font-sans tracking-wide">
                Institutional Campus Architecture
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-700 font-medium">
              Unified campus intelligence with cryptographic PostgreSQL Row-Level Security (RLS)
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-600 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200">
            <Lock className="h-3.5 w-3.5 text-slate-500" />
            <span>Cross-Role Data Leakage: <strong className="text-emerald-700 font-bold">0% Impossible</strong></span>
          </div>
        </div>

        {/* Tenant Cards */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {tenants.map((tenant) => (
            <div
              key={tenant.id}
              className="bg-slate-50/80 border border-slate-200 p-4 rounded-xl flex flex-col justify-between hover:border-slate-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-mono text-slate-400 font-medium">ID: {tenant.id}</span>
                  <h4 className="mt-1 text-sm font-semibold text-slate-900 font-display">{tenant.name}</h4>
                </div>
                <div className={`h-2.5 w-2.5 rounded-full mt-1.5 ${tenant.id === 'ACAD-01' ? 'bg-sky-500 ring-2 ring-sky-100' : 'bg-emerald-500 ring-2 ring-emerald-100'}`} />
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-500 font-medium">{tenant.badge}</span>
                <span className="font-mono text-[10px] text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
                  {tenant.activeUsers}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
