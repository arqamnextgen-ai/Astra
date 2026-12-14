'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';

/* ── 1. 3D CSS Celestial Academic Gyroscope (Prestige Armillary Core) ── */
interface AIOrb3DProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  pulsing?: boolean;
}

export const AIOrb3D: React.FC<AIOrb3DProps> = ({ size = 'md', className = '', pulsing = true }) => {
  const sizeMap = {
    sm: { box: 'w-7 h-7', core: 'w-2.5 h-2.5', ring: 'inset-0' },
    md: { box: 'w-10 h-10', core: 'w-4 h-4', ring: 'inset-0' },
    lg: { box: 'w-16 h-16', core: 'w-6 h-6', ring: 'inset-0' },
  };

  const { box, core } = sizeMap[size];

  return (
    <div
      className={`relative ${box} flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ perspective: '400px' }}
      aria-label="ASTRA Academic Gyroscope"
    >
      {/* Subtle warm amber/bronze ambient sheen */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#c5a880]/20 via-[#0a1128]/15 to-transparent blur-md pointer-events-none" />

      {/* Armillary Ring 1 - Antique Bronze */}
      <div
        className="absolute inset-0 rounded-full border border-[#c5a880]/70 animate-orb-ring-1 pointer-events-none"
        style={{ transformStyle: 'preserve-3d' }}
      />

      {/* Armillary Ring 2 - Oxford Brass */}
      <div
        className="absolute inset-0 rounded-full border border-[#9a7b4f]/60 animate-orb-ring-2 pointer-events-none"
        style={{ transformStyle: 'preserve-3d' }}
      />

      {/* Armillary Ring 3 - Deep Obsidian Hairline */}
      <div
        className="absolute inset-0 rounded-full border border-[#0a1128]/40 animate-orb-ring-3 pointer-events-none"
        style={{ transformStyle: 'preserve-3d' }}
      />

      {/* Central Obsidian Core with Golden Monogram Spark */}
      <div
        className={`relative ${core} rounded-full bg-[#0a1128] border border-[#c5a880]/50 shadow-xs flex items-center justify-center ${
          pulsing ? 'animate-pulse' : ''
        }`}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-[#c5a880] shadow-xs" />
      </div>
    </div>
  );
};

export const AcademicGyroscope3D = AIOrb3D;

/* ── 2. Academic Cadence Reasoning Wave ── */
interface ThinkingWaveProps {
  label?: string;
}

export const ThinkingWave: React.FC<ThinkingWaveProps> = ({
  label = 'ASTRA Multi-Agent Orchestrator reasoning...',
}) => {
  return (
    <div className="flex items-center gap-3 py-1 px-2.5 rounded-md bg-[#fdfcf9] border border-[#c5a880]/25">
      <div className="flex items-center gap-1 h-5">
        <span className="w-1 rounded-full bg-[#0a1128] animate-neural-wave-1" />
        <span className="w-1 rounded-full bg-[#9a7b4f] animate-neural-wave-2" />
        <span className="w-1 rounded-full bg-[#c5a880] animate-neural-wave-3" />
        <span className="w-1 rounded-full bg-[#0a1128] animate-neural-wave-4" />
        <span className="w-1 rounded-full bg-[#9a7b4f] animate-neural-wave-5" />
      </div>
      <span className="text-xs font-mono text-[#0a1128] font-medium tracking-tight animate-pulse">
        {label}
      </span>
    </div>
  );
};

/* ── 3. Live Status Breathing Pulse Dot ── */
interface LivePulseDotProps {
  color?: 'emerald' | 'amber' | 'rose' | 'sky';
  label?: string;
  className?: string;
}

export const LivePulseDot: React.FC<LivePulseDotProps> = ({
  color = 'emerald',
  label,
  className = '',
}) => {
  const colorMap = {
    emerald: { ping: 'bg-emerald-400', dot: 'bg-emerald-600', text: 'text-emerald-800' },
    amber: { ping: 'bg-amber-400', dot: 'bg-[#b08d5b]', text: 'text-[#8c5912]' },
    rose: { ping: 'bg-rose-400', dot: 'bg-rose-600', text: 'text-rose-800' },
    sky: { ping: 'bg-slate-400', dot: 'bg-[#0a1128]', text: 'text-[#0a1128]' },
  };

  const c = colorMap[color];

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="relative flex h-2 w-2">
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${c.ping} opacity-75`} />
        <span className={`relative inline-flex rounded-full h-2 w-2 ${c.dot}`} />
      </span>
      {label && <span className={`text-[11px] font-mono font-medium ${c.text}`}>{label}</span>}
    </span>
  );
};

/* ── 4. Architectural Empty State Illustration ── */
interface EmptyStateIllustrationProps {
  type: 'notices' | 'tickets' | 'events' | 'analytics' | 'general';
  title: string;
  description: string;
  actionButton?: React.ReactNode;
}

export const EmptyStateIllustration: React.FC<EmptyStateIllustrationProps> = ({
  type,
  title,
  description,
  actionButton,
}) => {
  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200/90 bg-[#fdfcf9] p-8 sm:p-12 text-center shadow-xs card-stacked-depth">
      {/* Background blueprint subtle circle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-36 bg-[#c5a880]/5 rounded-full blur-2xl pointer-events-none" />

      {/* SVG Architectural Seal Art */}
      <div className="relative mx-auto w-32 h-32 flex items-center justify-center mb-4">
        {type === 'notices' && (
          <svg className="w-28 h-28 drop-shadow-sm" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="25" y="30" width="110" height="96" rx="8" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="1.5" />
            <rect x="35" y="40" width="90" height="76" rx="4" fill="#FBF9F4" stroke="#E5E7EB" />
            {/* Header Gazette Stamp */}
            <rect x="42" y="48" width="42" height="6" rx="2" fill="#0A1128" />
            <circle cx="114" cy="51" r="3.5" fill="#C5A880" />
            {/* Ruled lines */}
            <rect x="42" y="64" width="76" height="3" rx="1.5" fill="#94A3B8" />
            <rect x="42" y="74" width="62" height="3" rx="1.5" fill="#CBD5E1" />
            <rect x="42" y="84" width="48" height="3" rx="1.5" fill="#E2E8F0" />
            {/* Monogram Seal Top */}
            <circle cx="80" cy="22" r="12" fill="#0A1128" stroke="#C5A880" strokeWidth="1.5" />
            <path d="M76 25L80 17L84 25" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )}

        {type === 'tickets' && (
          <svg className="w-28 h-28 drop-shadow-sm" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M80 20L125 40V82C125 110 80 138 80 138C80 138 35 110 35 82V40L80 20Z"
              fill="#FFFFFF"
              stroke="#D1D5DB"
              strokeWidth="1.5"
            />
            <circle cx="80" cy="78" r="18" fill="#0A1128" stroke="#C5A880" strokeWidth="1.5" />
            <path d="M73 78L78 83L88 73" stroke="#C5A880" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}

        {type === 'events' && (
          <svg className="w-28 h-28 drop-shadow-sm" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="30" y="32" width="100" height="96" rx="8" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="1.5" />
            <rect x="30" y="32" width="100" height="24" rx="8" fill="#0A1128" />
            <rect x="52" y="24" width="6" height="16" rx="3" fill="#C5A880" />
            <rect x="102" y="24" width="6" height="16" rx="3" fill="#C5A880" />
            <circle cx="56" cy="75" r="4" fill="#CBD5E1" />
            <circle cx="80" cy="75" r="4" fill="#CBD5E1" />
            <circle cx="104" cy="75" r="4" fill="#CBD5E1" />
            <circle cx="80" cy="95" r="6" fill="#0A1128" stroke="#C5A880" strokeWidth="1.5" />
          </svg>
        )}

        {(type === 'analytics' || type === 'general') && (
          <svg className="w-28 h-28 drop-shadow-sm" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="80" cy="80" r="48" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="1.5" />
            <circle cx="80" cy="80" r="32" stroke="#C5A880" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="80" cy="80" r="16" fill="#0A1128" />
            <circle cx="80" cy="80" r="4" fill="#C5A880" />
          </svg>
        )}
      </div>

      {/* Typography */}
      <h3 className="text-base font-bold text-slate-950 font-didot">{title}</h3>
      <p className="mt-1.5 text-xs text-slate-500 max-w-md mx-auto leading-relaxed font-sans">{description}</p>

      {/* Optional CTA */}
      {actionButton && <div className="mt-4">{actionButton}</div>}
    </div>
  );
};

/* ── 5. Editorial Shimmer Skeleton ── */
export const ShimmerSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => {
  return (
    <div className="space-y-3 p-4 rounded-xl border border-slate-200/90 bg-white shadow-2xs">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="relative overflow-hidden rounded-lg bg-[#f8f7f4] p-3 h-16">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent animate-shimmer-sweep" />
          <div className="w-1/3 h-3 bg-slate-200 rounded mb-2" />
          <div className="w-2/3 h-2.5 bg-slate-200/60 rounded" />
        </div>
      ))}
    </div>
  );
};

/* ── 6. Stat Card 3D Lift & Prestige Sheen Wrapper ── */
export const StatCardGlow: React.FC<{
  children: React.ReactNode;
  accentColor?: 'sky' | 'emerald' | 'amber' | 'purple' | 'rose';
  className?: string;
}> = ({ children, accentColor = 'sky', className = '' }) => {
  return (
    <div
      className={`group relative rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-[#c5a880]/50 card-stacked-depth ${className}`}
    >
      {/* Subtle top antique bronze hairline accent on hover */}
      <div className="absolute top-0 left-4 right-4 h-[1px] bg-[#c5a880] opacity-0 group-hover:opacity-100 transition-opacity" />
      {children}
    </div>
  );
};
