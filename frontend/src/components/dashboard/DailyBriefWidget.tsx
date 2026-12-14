'use client';

import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  MapPin,
  User,
  GraduationCap,
  BookOpen,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { DailyBriefData } from '@/types';
import { fetchWithAuth } from '@/lib/api';

interface DailyBriefWidgetProps {
  currentSession: {
    access_token?: string;
    role: string;
    full_name?: string;
    tenant_name?: string;
  };
}

export const DailyBriefWidget: React.FC<DailyBriefWidgetProps> = ({ currentSession }) => {
  const [brief, setBrief] = useState<DailyBriefData | null>(null);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'schedule' | 'deadlines' | 'ai'>('schedule');

  const fetchBrief = async () => {
    setLoading(true);
    try {
      const data = await fetchWithAuth<DailyBriefData>(
        '/analytics/daily-brief',
        {},
        currentSession.access_token
      );
      setBrief(data);
    } catch (err) {
      console.error('Failed to fetch daily brief', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrief();
  }, [currentSession.access_token]);

  if (loading && !brief) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs mb-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-4 w-48 bg-slate-200 rounded-md" />
            <div className="h-3 w-32 bg-slate-100 rounded-md" />
          </div>
          <div className="h-10 w-24 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!brief) return null;

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-br from-white via-[#fcfdfe] to-sky-50/30 p-5 md:p-6 shadow-xs mb-6 transition-all duration-300">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-start gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 text-white flex items-center justify-center shadow-sm flex-shrink-0">
            <Sun className="h-6 w-6 text-white animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
                {brief.greeting}, {brief.user_name}
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200 uppercase tracking-wider">
                {brief.role}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
              <span>{brief.date}</span>
              <span>&bull;</span>
              <span className="text-slate-600 font-medium">{brief.cohort_info}</span>
            </p>
          </div>
        </div>

        {/* Attendance KPI meter & Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-emerald-50/80 border border-emerald-200">
            <div className="h-8 w-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold text-xs">
              {Math.round(brief.attendance_percentage)}%
            </div>
            <div className="text-left">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                Attendance Standing
              </div>
              <div className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Above 75% Threshold
              </div>
            </div>
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
            title={collapsed ? 'Expand Daily Brief' : 'Collapse Daily Brief'}
          >
            {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Content */}
      {!collapsed && (
        <div className="pt-4 space-y-4 animate-fade-in">
          {/* Sub Navigation */}
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <button
              onClick={() => setActiveTab('schedule')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'schedule'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              Today&apos;s Lectures ({brief.schedule_items.length})
            </button>
            <button
              onClick={() => setActiveTab('deadlines')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'deadlines'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              Deadlines &amp; Tasks ({brief.upcoming_deadlines.length})
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'ai'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Daily Advisory
            </button>
          </div>

          {/* Schedule View */}
          {activeTab === 'schedule' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {brief.schedule_items.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    item.status === 'IN_PROGRESS'
                      ? 'bg-sky-50/70 border-sky-300 ring-2 ring-sky-200/50'
                      : item.status === 'COMPLETED'
                      ? 'bg-slate-50/80 border-slate-200 opacity-75'
                      : 'bg-white border-slate-200 hover:border-sky-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-mono font-semibold text-slate-500 flex items-center gap-1">
                      <Clock className="h-3 w-3 text-slate-400" />
                      {item.time}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        item.status === 'IN_PROGRESS'
                          ? 'bg-sky-600 text-white animate-pulse'
                          : item.status === 'COMPLETED'
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="font-bold text-xs text-slate-900 truncate">
                    <span className="font-mono text-sky-700 mr-1.5">{item.course_code}</span>
                    {item.course_name}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1 truncate">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      {item.venue}
                    </span>
                    <span className="truncate max-w-[120px] text-right text-slate-600 font-medium">
                      {item.faculty_name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Deadlines View */}
          {activeTab === 'deadlines' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {brief.upcoming_deadlines.map((dl, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-white border border-slate-200 flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center flex-shrink-0 text-rose-600">
                    <AlertCircle className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-100 text-rose-800">
                        {dl.urgency} URGENCY
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">{dl.due_date}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-900 leading-snug">{dl.title}</p>
                    <p className="text-[11px] text-slate-500 mt-1">{dl.course_or_category}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* AI Advisory View */}
          {activeTab === 'ai' && (
            <div className="rounded-2xl bg-gradient-to-r from-violet-500/10 via-sky-500/10 to-amber-500/10 border border-violet-200/80 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-violet-900 uppercase tracking-wider mb-1">
                <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                ASTRA Academic Copilot &middot; Proactive Daily Guidance
              </div>
              <ul className="space-y-2 text-xs text-slate-700">
                {brief.ai_action_items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-violet-600 mt-1.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
