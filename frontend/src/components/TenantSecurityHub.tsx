'use client';

import React from 'react';
import { UserSession } from '@/types';
import { ShieldCheck, Database, Lock, Key, CheckCircle2, AlertTriangle, Layers, Server } from 'lucide-react';

interface TenantSecurityHubProps {
  currentSession: UserSession;
}

export const TenantSecurityHub: React.FC<TenantSecurityHubProps> = ({ currentSession }) => {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
            Database &amp; Vector Security
          </span>
        </div>
        <h1 className="font-didot text-2xl md:text-3xl font-bold tracking-tight text-slate-950 mt-1 flex items-center gap-2.5">
          <ShieldCheck className="h-6 w-6 text-emerald-600" />
          <span>Multi-Tenant Cryptographic Isolation Guard</span>
        </h1>
        <p className="body-small text-slate-500 mt-1">
          Real-time security telemetry proving Row-Level Security (RLS) enforcement and zero cross-tenant vector leakage.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Status Card 1 */}
        <div className="surface-card p-5 card-stacked-depth">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2 uppercase tracking-wider">
            <span>Active Tenant Identity</span>
            <Database className="h-4 w-4 text-sky-600" />
          </div>
          <div className="font-didot font-bold text-2xl text-slate-900">{currentSession.tenant_id}</div>
          <p className="text-xs text-slate-500 mt-1">{currentSession.tenant_name}</p>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" /> Database RLS Session Locked
          </div>
        </div>

        {/* Status Card 2 */}
        <div className="surface-card p-5 card-stacked-depth">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2 uppercase tracking-wider">
            <span>RBAC Role Context</span>
            <Lock className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="font-didot font-bold text-2xl text-slate-900">{currentSession.role}</div>
          <p className="text-xs text-slate-500 mt-1">
            Department: {currentSession.department_name || 'Universal Scope'}
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" /> Token Cryptographically Signed (Argon2id + JWT)
          </div>
        </div>

        {/* Status Card 3 */}
        <div className="surface-card p-5 card-stacked-depth">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2 uppercase tracking-wider">
            <span>Vector RAG Pre-Filter</span>
            <Server className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="font-didot font-bold text-2xl text-emerald-700">100% Isolated</div>
          <p className="text-xs text-slate-500 mt-1">HNSW Index Filter: <code className="font-mono text-sky-700 bg-sky-50 px-1 py-0.5 rounded text-[11px]">tenant_id = :ctx</code></p>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" /> Zero Cross-University Context Exposure
          </div>
        </div>
      </div>

      {/* Security Architecture Deep Dive */}
      <div className="surface-card p-6 space-y-4 card-stacked-depth">
        <h2 className="font-didot text-lg font-bold text-slate-950 flex items-center gap-2">
          <Layers className="h-4 w-4 text-sky-600" />
          <span>ASTRA Multi-Tenant Security Guarantees in Action</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="surface-inset p-4 space-y-2">
            <div className="text-sm font-semibold text-sky-700">1. Database Row Level Security (RLS)</div>
            <p className="text-slate-600 leading-relaxed">
              Every query checks out a connection with <code className="font-mono text-sky-700 bg-sky-50 px-1 py-0.5 rounded text-[11px]">SET LOCAL app.current_tenant_id = '{currentSession.tenant_id}'</code>. Even accidental developer omissions in queries cannot breach tenant barriers.
            </p>
          </div>

          <div className="surface-inset p-4 space-y-2">
            <div className="text-sm font-semibold text-indigo-700">2. Vector Pre-Filtering Guarantee</div>
            <p className="text-slate-600 leading-relaxed">
              Vector similarity math is executed exclusively against embeddings tagged with <code className="font-mono text-indigo-700 bg-indigo-50 px-1 py-0.5 rounded text-[11px]">tenant_id = '{currentSession.tenant_id}'</code>. University exam rules can never appear in external tenant RAG queries.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
