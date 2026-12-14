'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Menu, X, ArrowRight, ChevronRight } from 'lucide-react';

interface LandingNavProps {
  onLaunchPlatform: () => void;
  onRequestDemo: () => void;
  onOpenPersonaModal?: () => void;
}

export const LandingNav: React.FC<LandingNavProps> = ({
  onLaunchPlatform,
  onRequestDemo,
  onOpenPersonaModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Platform',       href: '#platform-overview' },
    { label: 'Intelligence',   href: '#intelligence-loop' },
    { label: 'Broadcast',      href: '#smart-broadcast' },
    { label: 'AI Agents',      href: '#ai-agents' },
    { label: 'Security',       href: '#security' },
  ];

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      className={`sticky top-0 z-50 w-full transition-all duration-200 ${
        scrolled
          ? 'border-b border-slate-200 bg-white/98 shadow-sm backdrop-blur-xl'
          : 'border-b border-slate-100 bg-white/95 backdrop-blur-lg'
      }`}
    >
      <div className="container-custom flex h-16 items-center justify-between gap-4">

        {/* ── Left: Brand ── */}
        <a href="#" className="flex shrink-0 items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 border border-sky-200 transition-transform duration-200 group-hover:scale-105">
            <Sparkles className="h-4 w-4 text-sky-600" />
          </div>
          <div className="leading-tight">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-[17px] font-bold tracking-tight text-slate-900">ASTRA</span>
              <span className="hidden md:inline text-[10px] font-semibold uppercase tracking-wider text-sky-600/80">
                Platform
              </span>
            </div>
            <p className="hidden sm:block text-[10.5px] text-slate-400 font-sans leading-none mt-0.5">
              University Intelligence Layer
            </p>
          </div>
        </a>

        {/* ── Center: Desktop Nav Links ── */}
        <div className="hidden xl:flex items-center gap-6 flex-1 justify-center">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleScrollTo(e, link.href)}
              className="text-[13.5px] font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* ── Right: Actions ── */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Request Demo — visible lg+ */}
          <button
            onClick={onRequestDemo}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 bg-white transition-all whitespace-nowrap"
          >
            Request Demo
          </button>

          {/* Launch Platform — always visible */}
          <button
            onClick={onLaunchPlatform}
            className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-4 py-2 text-[12px] font-semibold text-white shadow-sm hover:bg-slate-800 transition-all whitespace-nowrap"
          >
            Launch Platform
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 text-slate-600 hover:text-slate-900 rounded-md border border-slate-200 hover:bg-slate-50"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* ── Mobile Drawer ── */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-slate-100 bg-white px-5 py-4 shadow-lg">
          <div className="flex flex-col gap-1 pb-4 border-b border-slate-100">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleScrollTo(e, link.href)}
                className="flex items-center gap-2 text-[13px] font-medium text-slate-700 hover:text-sky-600 py-2 px-2 rounded-lg hover:bg-sky-50 transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2">
            <button
              onClick={() => { setMobileMenuOpen(false); onRequestDemo(); }}
              className="w-full py-2.5 text-[12px] font-semibold text-slate-800 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
            >
              Request Demo
            </button>
            <button
              onClick={() => { setMobileMenuOpen(false); onLaunchPlatform(); }}
              className="w-full py-2.5 text-[12px] font-semibold text-white rounded-lg bg-slate-900 hover:bg-slate-800 transition-colors"
            >
              Launch Platform →
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
