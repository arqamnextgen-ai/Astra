'use client';

import React, { useState, useEffect } from 'react';
import { Complaint, UserSession } from '@/types';
import { AlertCircle, Plus, MapPin, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';
import { EmptyStateIllustration, LivePulseDot } from '@/components/dashboard/DashboardVisuals';

interface ComplaintsDeskProps {
  currentSession: UserSession;
}

export const ComplaintsDesk: React.FC<ComplaintsDeskProps> = ({ currentSession }) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'INFRASTRUCTURE',
    location: '',
    description: '',
    priority: 'MEDIUM',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const data = await fetchWithAuth('/complaints', {}, currentSession.access_token);
      setComplaints(data);
    } catch (err) {
      console.error('Failed to load complaints', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, [currentSession]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetchWithAuth(
        '/complaints',
        {
          method: 'POST',
          body: JSON.stringify({
            ...formData,
            department_id: currentSession.department_id,
          }),
        },
        currentSession.access_token
      );
      setFormData({ title: '', category: 'INFRASTRUCTURE', location: '', description: '', priority: 'MEDIUM' });
      setShowForm(false);
      loadComplaints();
    } catch (err: any) {
      alert(err.message || 'Failed to submit grievance');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-didot text-2xl md:text-3xl font-bold tracking-tight text-slate-950 flex items-center gap-2.5">
            <AlertCircle className="h-6 w-6 text-sky-600" />
            <span>Campus Grievances & Service Desk</span>
          </h1>
          <p className="body-small text-slate-500 mt-1">
            Intent-driven issue routing with departmental SLA tracking for <span className="text-sky-600 font-medium">{currentSession.tenant_name}</span>.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-500 transition-all shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? 'Close Ticket Form' : 'Log New Campus Issue'}</span>
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-didot text-base font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-600" />
            <span>Automated Issue Categorization & Routing</span>
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Issue Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Lab 204 AC Compressor tripping"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none transition-colors focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Campus Location / Room</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Lab 204, CSE Building"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none transition-colors focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:outline-none transition-colors"
                >
                  <option value="INFRASTRUCTURE">Infrastructure / Maintenance</option>
                  <option value="ACADEMIC">Academic / Coursework</option>
                  <option value="HOSTEL">Hostel & Sanitation</option>
                  <option value="EXAMINATION">Examination / Grade Discrepancy</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:outline-none transition-colors"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High (Urgent Attention)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Description of the Problem</label>
              <textarea
                required
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Explain the issue in detail..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none transition-colors focus:bg-white"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-all disabled:opacity-50"
              >
                {submitting ? 'Submitting & Routing...' : 'Submit Ticket'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tickets List */}
      <div className="space-y-3">
        {complaints.map((ticket) => (
          <div
            key={ticket.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:shadow-md hover:border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 border border-slate-200">
                  {ticket.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${
                    ticket.status === 'RESOLVED'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : ticket.status === 'IN_PROGRESS'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  <LivePulseDot
                    color={
                      ticket.status === 'RESOLVED'
                        ? 'emerald'
                        : ticket.status === 'IN_PROGRESS'
                        ? 'amber'
                        : 'rose'
                    }
                  />
                  <span>{ticket.status}</span>
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  #{ticket.id.substring(0, 8)}
                </span>
              </div>

              <h3 className="font-didot font-semibold text-slate-800 text-base">{ticket.title}</h3>
              <p className="text-sm text-slate-500 line-clamp-1">{ticket.description}</p>

              <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
                <span className="flex items-center gap-1 text-slate-600">
                  <MapPin className="h-3 w-3 text-sky-500" /> {ticket.location}
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <Clock className="h-3 w-3" /> {new Date(ticket.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Automated Routing:</span>
              <span className="rounded-lg bg-sky-50 px-2.5 py-1 text-xs text-sky-700 border border-sky-200 font-mono">
                {currentSession.department_name || 'Estate Maintenance'}
              </span>
            </div>
          </div>
        ))}

        {complaints.length === 0 && !loading && (
          <EmptyStateIllustration
            type="tickets"
            title="No Grievance Tickets Recorded"
            description="All campus maintenance and departmental issues have been addressed with full SLA compliance. No active tickets pending."
          />
        )}
      </div>
    </div>
  );
};
