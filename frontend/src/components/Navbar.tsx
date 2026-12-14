'use client';

import React, { useState, useEffect, useRef } from 'react';
import { UserSession } from '@/types';
import {
  PanelRightClose,
  PanelRightOpen,
  Search,
  Bell,
  Command,
  X,
  Shield,
  Activity,
  Radio,
  Bot,
  Files,
  BarChart3,
  Bell as BellIcon,
  Briefcase,
  Calendar,
  Network,
  Compass,
  AlertCircle,
  Building2,
  ShieldCheck,
  Award,
  Mic,
  Users,
} from 'lucide-react';

interface NavbarProps {
  currentSession: UserSession;
  onSwitchPersona?: (email: string, tenantId: string) => void;
  isLoading?: boolean;
  onReturnToWebsite?: () => void;
  onOpenPersonaModal?: () => void;
  rightSidebarExpanded?: boolean;
  onToggleRightSidebar?: () => void;
  onNavigate?: (tab: string) => void;
}

interface CommandItem {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  tab: string;
  shortcut?: string;
}

const ALL_COMMANDS: CommandItem[] = [
  { id: 'notices', label: 'Campus Notice Feed', description: 'View live institutional notices', icon: <BellIcon className="h-4 w-4" />, tab: 'notices', shortcut: 'N' },
  { id: 'broadcast', label: 'SmartBroadcast Studio', description: 'AI-powered email broadcast engine', icon: <Radio className="h-4 w-4" />, tab: 'broadcast', shortcut: 'B' },
  { id: 'assistant', label: 'AI Campus Intelligence', description: 'RAG-powered campus assistant', icon: <Bot className="h-4 w-4" />, tab: 'assistant', shortcut: 'A' },
  { id: 'documents', label: 'Knowledge Ingestion', description: 'Multimodal document processing', icon: <Files className="h-4 w-4" />, tab: 'documents' },
  { id: 'graph', label: 'Campus Knowledge Graph', description: 'Entity & relationship graph', icon: <Network className="h-4 w-4" />, tab: 'graph' },
  { id: 'campus-twin', label: '3D Campus Digital Twin', description: 'Interactive spatial campus model', icon: <Compass className="h-4 w-4" />, tab: 'campus-twin' },
  { id: 'events', label: 'Campus Events & Calendar', description: 'Manage events and schedules', icon: <Calendar className="h-4 w-4" />, tab: 'events' },
  { id: 'complaints', label: 'Grievances & Tickets', description: 'Student grievance management', icon: <AlertCircle className="h-4 w-4" />, tab: 'complaints' },
  { id: 'placement', label: 'Corporate Connect & ATS', description: 'Placement tracking system', icon: <Briefcase className="h-4 w-4" />, tab: 'placement' },
  { id: 'parent-portal', label: 'Parent Outreach & PWA', description: 'WhatsApp & parent communication', icon: <Users className="h-4 w-4" />, tab: 'parent-portal' },
  { id: 'compliance', label: 'Accreditation Copilot', description: 'NAAC A++ compliance assistant', icon: <Award className="h-4 w-4" />, tab: 'compliance' },
  { id: 'analytics', label: 'Conflict & Analytics', description: 'Institutional intelligence reports', icon: <BarChart3 className="h-4 w-4" />, tab: 'analytics' },
  { id: 'security', label: 'Tenant Isolation Guard', description: 'Multi-tenant security controls', icon: <ShieldCheck className="h-4 w-4" />, tab: 'security' },
  { id: 'enterprise', label: 'Enterprise Hub', description: 'SSO, SIS & ERP integration', icon: <Building2 className="h-4 w-4" />, tab: 'enterprise' },
  { id: 'voice-ai', label: 'Voice AI & Exam Studio', description: 'Multimodal voice interaction', icon: <Mic className="h-4 w-4" />, tab: 'voice-ai' },
];

const MOCK_NOTIFICATIONS = [
  { id: 1, title: 'Mid-Sem Exam Timetable Published', time: '2m ago', type: 'notice', unread: true },
  { id: 2, title: 'SmartBroadcast: Email sent to 847 students', time: '18m ago', type: 'broadcast', unread: true },
  { id: 3, title: 'New Grievance Ticket #GR-2041 filed', time: '1h ago', type: 'ticket', unread: true },
  { id: 4, title: 'Knowledge Graph updated — 12 new nodes', time: '3h ago', type: 'graph', unread: false },
  { id: 5, title: 'RLS Policy verification passed', time: '5h ago', type: 'security', unread: false },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentSession,
  rightSidebarExpanded = true,
  onToggleRightSidebar,
  onNavigate,
}) => {
  const [commandOpen, setCommandOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const inputRef = useRef<HTMLInputElement>(null);
  const commandRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const filtered = query.trim()
    ? ALL_COMMANDS.filter(
        (c) =>
          c.label.toLowerCase().includes(query.toLowerCase()) ||
          c.description.toLowerCase().includes(query.toLowerCase())
      )
    : ALL_COMMANDS.slice(0, 8);

  // Keyboard shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
        setNotifOpen(false);
      }
      if (e.key === 'Escape') {
        setCommandOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Focus input when palette opens
  useEffect(() => {
    if (commandOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIdx(0);
    } else {
      setQuery('');
    }
  }, [commandOpen]);

  // Arrow key navigation within command palette
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && filtered[selectedIdx]) {
      handleNavigate(filtered[selectedIdx].tab);
    }
  };

  const handleNavigate = (tab: string) => {
    onNavigate?.(tab);
    setCommandOpen(false);
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (commandRef.current && !commandRef.current.contains(e.target as Node)) {
        setCommandOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const notifTypeColors: Record<string, string> = {
    notice: 'bg-sky-100 text-sky-600',
    broadcast: 'bg-emerald-100 text-emerald-600',
    ticket: 'bg-rose-100 text-rose-600',
    graph: 'bg-purple-100 text-purple-600',
    security: 'bg-amber-100 text-amber-600',
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/90 bg-[#fdfcfb]/95 backdrop-blur-md shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="flex h-14 items-center justify-between px-4 sm:px-5 gap-3">
          {/* Left: Brand */}
          <div className="flex items-center gap-3 group cursor-default shrink-0">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[#0a1128] border border-[#c5a880]/40 shadow-sm transition-transform duration-300 group-hover:scale-105">
              <span className="font-didot text-sm font-bold text-[#fcfbf9] tracking-wider select-none">A</span>
              <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#c5a880] border-2 border-white flex items-center justify-center">
                <span className="h-1 w-1 rounded-full bg-[#0a1128]" />
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="font-didot text-base font-bold tracking-wider text-slate-950">ASTRA</span>
                <span className="rounded px-1.5 py-0.5 text-[9px] font-sans font-semibold tracking-wider uppercase text-[#9a7b4f] bg-[#f8f5ee] border border-[#c5a880]/30">
                  Institutional OS
                </span>
              </div>
            </div>
          </div>

          {/* Center: Command Search Bar */}
          <div className="flex-1 max-w-md mx-3" ref={commandRef}>
            <button
              onClick={() => { setCommandOpen(true); setNotifOpen(false); }}
              className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50/80 hover:bg-white hover:border-slate-300 text-left transition-all duration-150 group shadow-2xs"
              aria-label="Open command palette"
              id="navbar-search-btn"
            >
              <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="flex-1 text-xs text-slate-400 font-sans">Search modules, actions...</span>
              <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[9px] font-mono text-slate-400 shadow-2xs">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            {/* Command Palette Dropdown */}
            {commandOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-14 w-full max-w-lg z-[60] mt-1 rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
                style={{ minWidth: '380px' }}
              >
                {/* Search Input */}
                <div className="flex items-center gap-2.5 px-3.5 py-3 border-b border-slate-100">
                  <Search className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setSelectedIdx(0); }}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a module or action..."
                    className="flex-1 text-sm text-slate-900 bg-transparent outline-none placeholder:text-slate-400 font-sans"
                    aria-label="Command palette search"
                    id="command-palette-input"
                  />
                  {query && (
                    <button onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-700 transition-colors">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Results */}
                <div className="py-1.5 max-h-72 overflow-y-auto">
                  {filtered.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-slate-400 font-sans">
                      No results found for &ldquo;{query}&rdquo;
                    </div>
                  ) : (
                    filtered.map((item, idx) => (
                      <button
                        key={item.id}
                        onClick={() => handleNavigate(item.tab)}
                        onMouseEnter={() => setSelectedIdx(idx)}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors ${
                          selectedIdx === idx ? 'bg-slate-50' : 'hover:bg-slate-50'
                        }`}
                        id={`cmd-item-${item.id}`}
                      >
                        <div className={`flex h-7 w-7 items-center justify-center rounded-lg shrink-0 transition-colors ${
                          selectedIdx === idx ? 'bg-[#0a1128] text-[#c5a880]' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {item.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-slate-900 truncate">{item.label}</div>
                          <div className="text-[10px] text-slate-400 truncate">{item.description}</div>
                        </div>
                        {item.shortcut && (
                          <kbd className="shrink-0 px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[9px] font-mono text-slate-400">
                            {item.shortcut}
                          </kbd>
                        )}
                      </button>
                    ))
                  )}
                </div>

                {/* Footer */}
                <div className="px-3.5 py-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400">
                    ↑↓ navigate · ↵ open · esc close
                  </span>
                  <span className="text-[10px] font-mono text-[#9a7b4f]">ASTRA OS</span>
                </div>
              </div>
            )}
          </div>

          {/* Right: Notifications + User */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setNotifOpen((v) => !v); setCommandOpen(false); }}
                className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all shadow-2xs cursor-pointer"
                aria-label={`${unreadCount} unread notifications`}
                id="notification-bell-btn"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white border border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Panel */}
              {notifOpen && (
                <div className="absolute right-0 top-10 z-[60] w-80 rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
                  {/* Header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-900 font-sans">Notifications</span>
                      {unreadCount > 0 && (
                        <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[9px] font-mono font-bold text-rose-600">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <button
                      onClick={markAllRead}
                      className="text-[10px] text-slate-400 hover:text-slate-700 font-mono transition-colors cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>

                  {/* Notification List */}
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors ${
                          n.unread ? 'bg-sky-50/40' : ''
                        }`}
                        onClick={() => setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, unread: false } : x))}
                      >
                        <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg mt-0.5 text-sm ${notifTypeColors[n.type] ?? 'bg-slate-100 text-slate-500'}`}>
                          <Bell className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={`text-xs leading-snug truncate ${n.unread ? 'font-semibold text-slate-900' : 'text-slate-600'}`}>
                            {n.title}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{n.time}</p>
                        </div>
                        {n.unread && (
                          <span className="shrink-0 mt-1.5 h-2 w-2 rounded-full bg-sky-500" />
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="px-4 py-2.5 border-t border-slate-100 text-center">
                    <button className="text-[10px] font-mono text-[#9a7b4f] hover:text-[#7c5b2e] transition-colors">
                      View all activity →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="h-6 w-px bg-slate-200 hidden sm:block" />

            {/* User Button */}
            {onToggleRightSidebar && (
              <button
                onClick={onToggleRightSidebar}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200/90 bg-white hover:bg-[#f6f4ee] text-xs transition-colors shadow-2xs cursor-pointer group"
                title={rightSidebarExpanded ? 'Collapse Right Panel' : 'Expand Right Panel'}
                id="navbar-user-panel-btn"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0a1128] text-[#c5a880] font-didot font-bold text-xs shadow-2xs">
                  {currentSession.full_name.charAt(0)}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-[11px] font-semibold text-slate-900 leading-tight">
                    {currentSession.full_name}
                  </div>
                  <div className="text-[9px] font-mono text-[#9a7b4f] leading-tight">
                    {currentSession.role}
                  </div>
                </div>
                <div className="text-slate-400 group-hover:text-slate-800 transition-colors">
                  {rightSidebarExpanded ? (
                    <PanelRightClose className="h-3.5 w-3.5" />
                  ) : (
                    <PanelRightOpen className="h-3.5 w-3.5" />
                  )}
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Bottom micro-status bar */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#0a1128]/5 via-[#c5a880]/20 to-[#0a1128]/5" />
      </header>
    </>
  );
};
