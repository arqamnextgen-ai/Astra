'use client';

import React from 'react';
import { ShieldCheck, Lock, UserCheck, KeyRound, FileCheck2, Database, EyeOff, CheckCircle2 } from 'lucide-react';

export const SecuritySection: React.FC = () => {
  const securityPillars = [
    {
      icon: Database,
      title: 'PostgreSQL Row-Level Security (RLS)',
      description: 'Tenants are separated mathematically at the database connection layer. Query execution paths inject tenant_id checks at the engine level.',
    },
    {
      icon: UserCheck,
      title: 'Role-Based Access Control (RBAC)',
      description: 'Fine-grained permissions for Super Admin, Dean, HOD, Faculty, Staff, and Students. Endpoints strictly enforce JWT role payloads.',
    },
    {
      icon: KeyRound,
      title: 'Enterprise SSO & SAML / OAuth2',
      description: 'Direct institutional integration with Microsoft 365, Google Workspace for Education, Active Directory, and Shibboleth/CAS.',
    },
    {
      icon: FileCheck2,
      title: 'Immutable Audit Logging',
      description: 'Every notice dispatch, document ingestion, AI tool invocation, and role modification is permanently recorded in compliance logs.',
    },
    {
      icon: Lock,
      title: 'AES-256 & TLS 1.3 Encryption',
      description: 'Zero plaintext data in transit or at rest. Vector embeddings and document storage are protected with tenant-keyed encryption.',
    },
    {
      icon: EyeOff,
      title: 'Human-in-the-Loop Approval Gates',
      description: 'Campus-wide announcements and sensitive broadcast dispatches cannot be fired by AI autonomously without verified administrative approval.',
    },
  ];

  return (
    <section id="security" className="section-padding bg-[#fafbfc] border-b border-slate-200/80">
      <div className="container-custom">
        {/* Section Header */}
        <div className="max-w-3xl">
          <span className="text-xs font-semibold text-emerald-700 font-sans tracking-wide">
            Enterprise Governance &amp; Security
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2]">
            Built for universities with strict institutional compliance.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 font-sans leading-relaxed">
            ASTRA is engineered to satisfy the rigorous security and data governance standards of university boards, higher education regulators, and IT administrations.
          </p>
        </div>

        {/* 6 Security Pillars Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {securityPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between shadow-2xs"
              >
                <div>
                  <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 text-base font-bold text-slate-900 font-display">
                    {pillar.title}
                  </h4>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-mono text-emerald-700 font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Verified Standard</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
