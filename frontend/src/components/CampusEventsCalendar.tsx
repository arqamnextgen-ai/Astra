'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  QrCode,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Plus,
  ChevronDown,
  ChevronRight,
  Filter,
  Zap,
  BookOpen,
  Trophy,
  Cpu,
  GraduationCap,
  Music2,
  Dumbbell,
  Star,
  LayoutList,
  CalendarDays,
  Lock,
  Sparkles,
  Award,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';
import { UserSession, CampusEvent, CalendarItem, EventCertificate } from '@/types';
import { fetchWithAuth } from '@/lib/api';
import { EmptyStateIllustration } from '@/components/dashboard/DashboardVisuals';
import { CertificateModal } from '@/components/events/CertificateModal';
import { CheckInModal } from '@/components/events/CheckInModal';

interface CampusEventsCalendarProps {
  currentSession: UserSession;
}

const CATEGORY_CONFIG: Record<string, { color: string; bg: string; border: string; icon: React.ElementType; label: string }> = {
  WORKSHOP: { color: 'text-sky-700', bg: 'bg-sky-50', border: 'border-sky-200', icon: Cpu, label: 'Workshop' },
  HACKATHON: { color: 'text-violet-700', bg: 'bg-violet-50', border: 'border-violet-200', icon: Zap, label: 'Hackathon' },
  CONVOCATION: { color: 'text-amber-800', bg: 'bg-amber-50', border: 'border-amber-200', icon: GraduationCap, label: 'Convocation' },
  EXAMINATION: { color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200', icon: BookOpen, label: 'Examination' },
  SEMINAR: { color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', icon: Star, label: 'Seminar' },
  CULTURAL: { color: 'text-pink-700', bg: 'bg-pink-50', border: 'border-pink-200', icon: Music2, label: 'Cultural' },
  SPORTS: { color: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', icon: Dumbbell, label: 'Sports' },
  ACADEMIC_CALENDAR: { color: 'text-teal-700', bg: 'bg-teal-50', border: 'border-teal-200', icon: CalendarDays, label: 'Academic' },
  NOTICE_DEADLINE: { color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200', icon: AlertTriangle, label: 'Deadline' },
};

const URGENCY_COLOR: Record<string, string> = {
  CRITICAL: 'text-rose-600',
  HIGH: 'text-amber-600',
  MEDIUM: 'text-sky-600',
  LOW: 'text-slate-500',
  EVENT: 'text-violet-600',
};

function getCategoryConfig(category: string) {
  return CATEGORY_CONFIG[category] || { color: 'text-slate-700', bg: 'bg-slate-100', border: 'border-slate-200', icon: Calendar, label: category };
}

function formatEventDate(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  } catch { return isoDate; }
}

function formatEventTime(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch { return ''; }
}

function getDaysUntil(isoDate: string): number {
  const now = new Date();
  const target = new Date(isoDate);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

interface EventCardProps {
  event: CampusEvent;
  onRegister: (eventId: string) => Promise<void>;
  onCancel: (eventId: string) => Promise<void>;
  onViewCertificate: (eventId: string) => void;
  onOpenCheckIn: (event: CampusEvent) => void;
  canCheckIn: boolean;
  processingId: string | null;
}

const EventCard: React.FC<EventCardProps> = ({
  event,
  onRegister,
  onCancel,
  onViewCertificate,
  onOpenCheckIn,
  canCheckIn,
  processingId,
}) => {
  const [expanded, setExpanded] = useState(false);
  const cfg = getCategoryConfig(event.category);
  const CatIcon = cfg.icon;
  const daysUntil = getDaysUntil(event.start_time);
  const capacityPct = event.max_capacity > 0 ? Math.min((event.registered_count / event.max_capacity) * 100, 100) : 0;
  const isFull = event.registered_count >= event.max_capacity;
  const isProcessing = processingId === event.id;

  const urgencyLabel =
    daysUntil <= 2 ? 'IMMINENT' :
    daysUntil <= 7 ? 'THIS WEEK' :
    daysUntil <= 14 ? 'NEXT WEEK' : null;

  return (
    <div
      className={`group relative rounded-2xl border bg-white transition-all duration-300 hover:shadow-md border-slate-200 ${event.is_user_registered ? 'shadow-sm border-emerald-300 bg-emerald-50/20' : 'hover:border-sky-300'}`}
      style={{ animation: 'fadeSlideIn 0.4s ease-out' }}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className={`mt-0.5 flex-shrink-0 h-10 w-10 rounded-xl ${cfg.bg} border ${cfg.border} flex items-center justify-center`}>
              <CatIcon className={`h-5 w-5 ${cfg.color}`} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
                  <CatIcon className="h-3 w-3" />
                  {cfg.label}
                </span>
                {urgencyLabel && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-50 text-amber-700 border border-amber-200">
                    <Zap className="h-3 w-3" />
                    {urgencyLabel}
                  </span>
                )}
                {event.is_user_registered && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="h-3 w-3" />
                    REGISTERED
                  </span>
                )}
                {isFull && !event.is_user_registered && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    <Lock className="h-3 w-3" />
                    FULL
                  </span>
                )}
              </div>

              <h3 className="font-semibold text-slate-900 leading-snug line-clamp-2">
                {event.title}
              </h3>
            </div>
          </div>

          <div className="flex-shrink-0 text-right">
            <div className={`font-bold text-xl tabular-nums ${daysUntil <= 7 ? 'text-amber-600' : 'text-slate-800'}`}>
              {daysUntil}
            </div>
            <div className="text-[11px] text-slate-500 font-medium">days</div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
            <Clock className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
            <span>{formatEventDate(event.start_time)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
            <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
            <Clock className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
            <span>{formatEventTime(event.start_time)} &ndash; {formatEventTime(event.end_time)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
            <Users className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
            <span>{event.registered_count} / {event.max_capacity} seats</span>
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
            <span>Seat Capacity</span>
            <span className={capacityPct >= 90 ? 'text-rose-600 font-semibold' : capacityPct >= 60 ? 'text-amber-600 font-semibold' : 'text-emerald-600 font-semibold'}>
              {Math.round(capacityPct)}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                capacityPct >= 90 ? 'bg-rose-500' : capacityPct >= 60 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${capacityPct}%` }}
            />
          </div>
        </div>

        {event.is_user_registered && event.user_qr_pass && (
          <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200">
            <QrCode className="h-4 w-4 text-emerald-600 flex-shrink-0" />
            <span className="text-[11px] font-mono text-emerald-800 font-semibold truncate">{event.user_qr_pass}</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0 ml-auto" />
          </div>
        )}

        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 transition-colors"
        >
          {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          {expanded ? 'Hide details' : 'View description'}
        </button>

        {expanded && (
          <p className="mt-2 text-[12px] text-slate-600 leading-relaxed border-t border-slate-100 pt-2">
            {event.description}
          </p>
        )}

        {event.is_registration_open && (
          <div className="mt-4 flex gap-2">
            {!event.is_user_registered ? (
              <button
                id={`rsvp-btn-${event.id}`}
                onClick={() => onRegister(event.id)}
                disabled={isFull || isProcessing}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  isFull
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-sky-600 text-white hover:bg-sky-500 shadow-sm active:scale-[0.98]'
                }`}
              >
                {isProcessing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                {isFull ? 'Event Full' : isProcessing ? 'Registering...' : 'RSVP — Register Now'}
              </button>
            ) : (
              <button
                id={`cancel-rsvp-btn-${event.id}`}
                onClick={() => onCancel(event.id)}
                disabled={isProcessing}
                className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 transition-all duration-200 active:scale-[0.98]"
              >
                {isProcessing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" />
                )}
                {isProcessing ? 'Cancelling...' : 'Cancel Registration'}
              </button>
            )}
          </div>
        )}

        {!event.is_registration_open && (
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500 italic">
            <Lock className="h-3.5 w-3.5" />
            Registration closed &mdash; Institutional delegation event
          </div>
        )}

        {/* E-Certificate Quick Action */}
        {event.is_user_registered && (
          <div className="mt-3 flex items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200">
            <div className="flex items-center gap-1.5 min-w-0">
              <Award className="h-4 w-4 text-amber-600 flex-shrink-0" />
              <span className="text-[11px] font-semibold text-amber-900 truncate">
                Official E-Certificate
              </span>
            </div>
            <button
              type="button"
              onClick={() => onViewCertificate(event.id)}
              className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition-all shadow-xs flex items-center gap-1 flex-shrink-0"
            >
              <Award className="h-3 w-3" />
              View Certificate
            </button>
          </div>
        )}

        {/* Coordinator Gate Check-In Button */}
        {canCheckIn && (
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-mono">Admission Desk</span>
            <button
              type="button"
              onClick={() => onOpenCheckIn(event)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-[11px] font-bold transition-colors"
            >
              <UserCheck className="h-3.5 w-3.5 text-sky-600" />
              Check-In Attendee
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface CreateEventFormProps {
  session: UserSession;
  onCreated: () => void;
  onClose: () => void;
}

const CreateEventForm: React.FC<CreateEventFormProps> = ({ session, onCreated, onClose }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'WORKSHOP',
    venue: '',
    start_time: '',
    end_time: '',
    max_capacity: 100,
    is_registration_open: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await fetchWithAuth('/events', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          max_capacity: Number(form.max_capacity),
        }),
      }, session.access_token);
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create event.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center">
              <Plus className="h-4 w-4 text-sky-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Publish Campus Event</h3>
              <p className="text-xs text-slate-500">Institutional Event Management</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors">
            <XCircle className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Event Title</label>
              <input
                required
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="e.g. IEEE Workshop: Agentic AI Systems"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Detailed event description for students and faculty..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
              >
                {Object.entries(CATEGORY_CONFIG).filter(([k]) => k !== 'NOTICE_DEADLINE').map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Venue</label>
              <input
                required
                value={form.venue}
                onChange={e => setForm(f => ({ ...f, venue: e.target.value }))}
                placeholder="CSE Seminar Hall 1"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Start Date & Time</label>
              <input
                required
                type="datetime-local"
                value={form.start_time}
                onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">End Date & Time</label>
              <input
                required
                type="datetime-local"
                value={form.end_time}
                onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Max Capacity</label>
              <input
                required
                type="number"
                min="1"
                value={form.max_capacity}
                onChange={e => setForm(f => ({ ...f, max_capacity: parseInt(e.target.value) || 1 }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
              />
            </div>

            <div className="flex items-end pb-2.5">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <div
                  onClick={() => setForm(f => ({ ...f, is_registration_open: !f.is_registration_open }))}
                  className={`relative w-10 h-5 rounded-full transition-colors duration-200 cursor-pointer ${form.is_registration_open ? 'bg-emerald-500' : 'bg-slate-300'}`}
                >
                  <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${form.is_registration_open ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
                <span className="text-xs text-slate-700 font-medium">Registration Open</span>
              </label>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              id="submit-create-event"
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-sky-600 text-sm font-semibold text-white hover:bg-sky-500 shadow-sm transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loading ? 'Publishing...' : 'Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const CampusEventsCalendar: React.FC<CampusEventsCalendarProps> = ({ currentSession }) => {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [calendarItems, setCalendarItems] = useState<CalendarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'events' | 'calendar'>('events');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedCert, setSelectedCert] = useState<EventCertificate | null>(null);
  const [checkInEvent, setCheckInEvent] = useState<CampusEvent | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const canCreate = [
    'SUPER_ADMIN',
    'REGISTRAR',
    'DEPUTY_REGISTRAR',
    'VICE_CHANCELLOR',
    'CHANCELLOR',
    'PRO_CHANCELLOR',
    'DEAN',
    'HOD',
    'FACULTY',
  ].includes(currentSession.role);

  const fetchData = useCallback(async () => {
    try {
      const [eventsData, calData] = await Promise.all([
        fetchWithAuth('/events', {}, currentSession.access_token),
        fetchWithAuth('/events/calendar', {}, currentSession.access_token),
      ]);
      setEvents(eventsData);
      setCalendarItems(calData);
    } catch (err) {
      console.error('Failed to fetch events', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentSession.access_token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const showNotification = (type: 'success' | 'error', msg: string) => {
    setNotification({ type, msg });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
  };

  const handleViewCertificate = async (eventId: string) => {
    try {
      const cert = await fetchWithAuth<EventCertificate>(
        `/events/${eventId}/certificate`,
        {},
        currentSession.access_token
      );
      setSelectedCert(cert);
    } catch (err: any) {
      showNotification('error', err?.message || 'Certificate not yet issued. Please ensure attendance check-in is complete.');
    }
  };

  const handleRegister = async (eventId: string) => {
    setProcessingId(eventId);
    try {
      await fetchWithAuth(`/events/${eventId}/register`, { method: 'POST', body: JSON.stringify({}) }, currentSession.access_token);
      await fetchData();
      showNotification('success', 'Successfully registered! Your QR pass has been generated.');
    } catch (err: any) {
      showNotification('error', err.message || 'Registration failed. Please try again.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleCancel = async (eventId: string) => {
    setProcessingId(eventId);
    try {
      await fetchWithAuth(`/events/${eventId}/cancel`, { method: 'POST' }, currentSession.access_token);
      await fetchData();
      showNotification('success', 'Registration cancelled successfully.');
    } catch (err: any) {
      showNotification('error', err.message || 'Cancellation failed.');
    } finally {
      setProcessingId(null);
    }
  };

  const categories = ['ALL', ...Array.from(new Set(events.map(e => e.category)))];
  const filteredEvents = categoryFilter === 'ALL' ? events : events.filter(e => e.category === categoryFilter);
  const registeredCount = events.filter(e => e.is_user_registered).length;

  return (
    <div className="space-y-6">
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {notification && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium transition-all ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
          style={{ animation: 'fadeSlideIn 0.3s ease-out' }}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-600" />
          ) : (
            <AlertTriangle className="h-4 w-4 flex-shrink-0 text-rose-600" />
          )}
          {notification.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="h-8 w-8 rounded-lg bg-[#0a1128] border border-[#c5a880]/40 shadow-xs flex items-center justify-center">
              <Calendar className="h-4 w-4 text-[#c5a880]" />
            </div>
            <h1 className="font-didot text-2xl md:text-3xl font-bold tracking-tight text-slate-950">Campus Events &amp; Academic Calendar</h1>
          </div>
          <p className="body-small text-slate-500 pl-11">
            {currentSession.tenant_name} &middot; Institutional RSVP Ledger &amp; QR Pass Generation
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {registeredCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-700 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {registeredCount} event{registeredCount > 1 ? 's' : ''} registered
            </div>
          )}

          <button
            id="refresh-events-btn"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-[11px] text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          {canCreate && (
            <button
              id="create-event-btn"
              onClick={() => setShowCreateForm(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-600 text-[11px] text-white font-semibold hover:bg-sky-500 shadow-sm transition-all"
            >
              <Plus className="h-3.5 w-3.5" />
              Publish Event
            </button>
          )}
        </div>
      </div>

      {/* View Toggle + Category Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 w-fit">
          <button
            id="view-events-btn"
            onClick={() => setActiveView('events')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'events'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutList className="h-3.5 w-3.5" />
            Events Grid
          </button>
          <button
            id="view-calendar-btn"
            onClick={() => setActiveView('calendar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'calendar'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Academic Calendar
          </button>
        </div>

        {activeView === 'events' && (
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            {categories.map(cat => {
              const cfg = cat === 'ALL' ? null : getCategoryConfig(cat);
              return (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all ${
                    categoryFilter === cat
                      ? (cfg ? `${cfg.bg} ${cfg.color} border ${cfg.border}` : 'bg-slate-700 text-white border border-slate-700')
                      : 'text-slate-600 hover:text-slate-900 border border-transparent hover:border-slate-200'
                  }`}
                >
                  {cat === 'ALL' ? 'All Events' : (cfg?.label || cat)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="h-8 w-8 text-sky-600 animate-spin" />
          <p className="text-xs text-slate-500 font-mono">Loading campus events from {currentSession.tenant_name}...</p>
        </div>
      )}

      {!loading && activeView === 'events' && (
        <>
          {filteredEvents.length === 0 ? (
            <EmptyStateIllustration
              type="events"
              title="No Campus Events Scheduled"
              description="There are currently no active events or workshops in the calendar for this category. New symposiums and academic deadlines will appear here."
              actionButton={
                canCreate ? (
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 text-xs text-white font-semibold hover:bg-sky-500 transition-all shadow-sm mx-auto"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Publish your first event
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredEvents.map(event => (
                <EventCard
                  key={event.id}
                  event={event}
                  onRegister={handleRegister}
                  onCancel={handleCancel}
                  onViewCertificate={handleViewCertificate}
                  onOpenCheckIn={(evt) => setCheckInEvent(evt)}
                  canCheckIn={canCreate}
                  processingId={processingId}
                />
              ))}
            </div>
          )}
        </>
      )}

      {!loading && activeView === 'calendar' && (
        <div className="space-y-2">
          {calendarItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 rounded-2xl border border-slate-200 bg-white">
              <CalendarDays className="h-8 w-8 text-slate-400" />
              <p className="text-sm text-slate-500">No calendar items found</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="h-4 w-4 text-amber-600" />
                <span className="text-xs font-semibold text-slate-600">
                  {calendarItems.length} upcoming milestones for {currentSession.tenant_name}
                </span>
              </div>
              {calendarItems.map((item, idx) => {
                const cfg = getCategoryConfig(item.category);
                const CatIcon = cfg.icon;
                const urgColor = URGENCY_COLOR[item.urgency_or_priority] || 'text-slate-600';
                return (
                  <div
                    key={String(item.id)}
                    className={`flex items-start gap-4 p-4 rounded-xl border border-slate-200 bg-white hover:border-sky-300 hover:shadow-sm transition-all duration-200`}
                    style={{ animation: `fadeSlideIn ${0.2 + idx * 0.05}s ease-out` }}
                  >
                    <div className="flex flex-col items-center gap-1 flex-shrink-0">
                      <div className={`h-8 w-8 rounded-xl ${cfg.bg} border ${cfg.border} flex items-center justify-center`}>
                        <CatIcon className={`h-4 w-4 ${cfg.color}`} />
                      </div>
                      {idx < calendarItems.length - 1 && (
                        <div className="w-px flex-1 min-h-[12px] bg-slate-200" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-0.5">
                            <span className={`text-[10px] font-bold uppercase ${cfg.color} tracking-wider`}>
                              {cfg.label}
                            </span>
                            <span className={`text-[10px] font-semibold uppercase ${urgColor}`}>
                              {item.urgency_or_priority}
                            </span>
                          </div>
                          <h4 className="font-semibold text-slate-900 leading-snug">
                            {item.title}
                          </h4>
                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            <span className="flex items-center gap-1 text-xs text-slate-500">
                              <Clock className="h-3 w-3 text-slate-400" />
                              {item.date}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-slate-500">
                              <MapPin className="h-3 w-3 text-slate-400" />
                              {item.venue}
                            </span>
                          </div>
                        </div>
                        <span className={`flex-shrink-0 px-2.5 py-1 rounded-lg text-[10px] font-semibold ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
                          {item.status}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}

      {showCreateForm && (
        <CreateEventForm
          session={currentSession}
          onCreated={fetchData}
          onClose={() => setShowCreateForm(false)}
        />
      )}

      {selectedCert && (
        <CertificateModal
          certificate={selectedCert}
          onClose={() => setSelectedCert(null)}
        />
      )}

      {checkInEvent && (
        <CheckInModal
          event={checkInEvent}
          onClose={() => setCheckInEvent(null)}
          onCheckInSuccess={() => {
            fetchData();
          }}
        />
      )}
    </div>
  );
};
