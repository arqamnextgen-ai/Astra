'use client';

import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  description?: string;
  icon?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  badge?: string | { label: string; color?: 'sky' | 'emerald' | 'amber' | 'rose' | 'purple' | 'bronze' };
  statusIndicator?: React.ReactNode;
  className?: string;
}

const badgeColors = {
  sky: 'bg-sky-50 text-sky-700 border-sky-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
  bronze: 'bg-[#f9f7f2] text-[#7c5b2e] border-[#c5a880]/40',
};

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  description,
  icon,
  breadcrumbs,
  actions,
  badge,
  statusIndicator,
  className = '',
}) => {
  const displaySubtitle = subtitle || description;
  const badgeObj = typeof badge === 'string' ? { label: badge, color: 'bronze' as const } : badge;
  return (
    <div className={`mb-6 ${className}`}>
      {/* Breadcrumb Trail */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1.5 mb-3" aria-label="Breadcrumb">
          <button className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-slate-700 transition-colors">
            <Home className="h-3 w-3" />
          </button>
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={index}>
              <ChevronRight className="h-3 w-3 text-slate-300 shrink-0" />
              {crumb.onClick ? (
                <button
                  onClick={crumb.onClick}
                  className="text-[11px] font-mono text-slate-500 hover:text-slate-800 transition-colors"
                >
                  {crumb.label}
                </button>
              ) : (
                <span className="text-[11px] font-mono text-slate-700 font-medium">
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      {/* Main Header Row */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Icon container */}
          {icon && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0a1128] border border-[#c5a880]/30 shadow-sm">
              <div className="text-[#c5a880]">{icon}</div>
            </div>
          )}

          {/* Title & subtitle */}
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-didot text-xl font-bold text-slate-950 tracking-tight leading-tight truncate">
                {title}
              </h1>
              {badgeObj && (
                <span
                  className={`shrink-0 inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-mono font-semibold border tracking-wide uppercase ${
                    badgeColors[badgeObj.color ?? 'bronze']
                  }`}
                >
                  {badgeObj.label}
                </span>
              )}
            </div>
            {displaySubtitle && (
              <p className="mt-0.5 text-xs text-slate-500 font-sans leading-snug max-w-xl">
                {displaySubtitle}
              </p>
            )}
            {statusIndicator && (
              <div className="mt-1.5">{statusIndicator}</div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {actions && (
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {actions}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="mt-4 h-px bg-gradient-to-r from-[#c5a880]/20 via-slate-200 to-transparent" />
    </div>
  );
};

/* ── Compact Section Subheader ── */
interface SectionSubheaderProps {
  title: string;
  count?: number;
  action?: React.ReactNode;
  className?: string;
}

export const SectionSubheader: React.FC<SectionSubheaderProps> = ({
  title,
  count,
  action,
  className = '',
}) => {
  return (
    <div className={`flex items-center justify-between mb-3 ${className}`}>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#9a7b4f]">
          {title}
        </span>
        {count !== undefined && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-500 border border-slate-200">
            {count}
          </span>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};
