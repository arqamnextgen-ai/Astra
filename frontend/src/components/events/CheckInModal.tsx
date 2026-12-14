'use client';

import React, { useState } from 'react';
import {
  X,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Loader2,
  UserCheck,
  Award,
  Sparkles,
  Search,
} from 'lucide-react';
import { CampusEvent } from '@/types';
import { fetchWithAuth } from '@/lib/api';

interface CheckInModalProps {
  event: CampusEvent;
  onClose: () => void;
  onCheckInSuccess: () => void;
}

interface CheckInResult {
  status: string;
  event_id: string;
  event_title: string;
  attendee_name: string;
  attendee_email: string;
  attendee_institutional_id?: string;
  checked_in_at: string;
  certificate_id: string;
  certificate_url: string;
}

export const CheckInModal: React.FC<CheckInModalProps> = ({ event, onClose, onCheckInSuccess }) => {
  const [qrCode, setQrCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<CheckInResult | null>(null);

  const handleCheckIn = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!qrCode.trim()) {
      setError('Please enter or scan a valid QR Pass Code.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetchWithAuth<CheckInResult>(`/api/v1/events/${event.id}/check-in`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qr_pass_code: qrCode.trim(),
          notes: 'Scanned at admission desk by coordinator',
        }),
      });

      setSuccessResult(res);
      onCheckInSuccess();
    } catch (err: any) {
      setError(err?.message || 'Failed to verify pass. Ensure pass code is registered and not already used.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateScan = () => {
    // Generate a typical student registration pass format for rapid test/demo
    setQrCode('ASTRA-PASS-DEMO');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-sky-500/10 border border-sky-400/30 flex items-center justify-center">
              <QrCode className="h-4 w-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white">Event Admission Check-In</h2>
              <p className="text-[11px] text-slate-400 truncate max-w-xs">{event.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Status summary */}
          <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-sky-950">Active Venue Gate</p>
              <p className="text-[11px] text-sky-700">{event.venue}</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-200/80 text-sky-900">
              {event.registered_count} / {event.max_capacity} RSVP&apos;d
            </span>
          </div>

          {!successResult ? (
            <form onSubmit={handleCheckIn} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Attendee QR Pass Code
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={qrCode}
                    onChange={(e) => setQrCode(e.target.value)}
                    placeholder="e.g. ASTRA-PASS-2026-X89B or scan ticket"
                    className="w-full px-4 py-2.5 pl-10 rounded-xl border border-slate-300 text-sm focus:outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-100 font-mono uppercase"
                    autoFocus
                  />
                  <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleSimulateScan}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 font-medium transition-colors"
                >
                  Demo Pass Auto-fill
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-sm disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserCheck className="h-4 w-4" />
                  )}
                  {loading ? 'Validating...' : 'Verify & Mark Attended'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-2">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 mb-1">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-emerald-950">Admission Verified!</h3>
                <p className="text-xs text-emerald-800">
                  Attendee marked as <span className="font-bold">ATTENDED</span> and cryptographic certificate issued.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 font-mono">
                <div className="flex justify-between text-slate-700">
                  <span className="text-slate-500 font-sans">Attendee:</span>
                  <span className="font-bold">{successResult.attendee_name}</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span className="text-slate-500 font-sans">Email / ID:</span>
                  <span>{successResult.attendee_email}</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span className="text-slate-500 font-sans">Certificate ID:</span>
                  <span className="text-emerald-700 font-bold">{successResult.certificate_id}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSuccessResult(null);
                    setQrCode('');
                  }}
                  className="flex-1 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Scan Next Ticket
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
