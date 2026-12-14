'use client';

import React, { useState } from 'react';
import { X, Building2, CheckCircle2, Send, ShieldCheck } from 'lucide-react';

interface DemoRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoRequestModal: React.FC<DemoRequestModalProps> = ({ isOpen, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    university: '',
    role: 'Dean / Administrator',
    studentCount: '5,000 – 15,000 Students',
    notes: '',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="text-center py-8 space-y-4">
            <div className="h-12 w-12 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-700 mx-auto flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 font-display">Institutional Demo Requested</h3>
            <p className="text-sm text-slate-600 font-sans leading-relaxed max-w-sm mx-auto">
              Thank you, {formData.name || 'Dean / Administrator'}. Our university technology team will prepare a customized sandbox instance for <strong>{formData.university || 'your university'}</strong> within 24 hours.
            </p>
            <div className="pt-4">
              <button
                onClick={() => {
                  setSubmitted(false);
                  onClose();
                }}
                className="btn-secondary"
              >
                Close Window
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-sky-100 text-sky-700 border border-sky-200">
                <Building2 className="h-4 w-4" />
              </span>
              <span className="text-xs font-mono tracking-wide text-sky-800 font-semibold">
                Campus Pilot Inquiry
              </span>
            </div>

            <h3 className="mt-2 text-xl font-bold text-slate-900 font-display">
              Request an Institutional ASTRA Demo
            </h3>
            <p className="mt-1 text-xs text-slate-500 font-sans">
              Deploy a dedicated sandbox for your university with automated RLS isolation.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Your Full Name & Designation</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Sarah Jenkins, Dean of Academic Affairs"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Official Institutional Email</label>
                  <input
                    type="email"
                    required
                    placeholder="dean@university.ac.in"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">University / Institute Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Integral University"
                    value={formData.university}
                    onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Primary Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
                  >
                    <option>Vice Chancellor / Registrar</option>
                    <option>Dean / Higher Authority</option>
                    <option>Head of Department (HOD)</option>
                    <option>Faculty / Professor</option>
                    <option>Director of Campus IT / ERP</option>
                    <option>Student Representative</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Student Population</label>
                  <select
                    value={formData.studentCount}
                    onChange={(e) => setFormData({ ...formData, studentCount: e.target.value })}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
                  >
                    <option>Under 2,500 Students</option>
                    <option>2,500 – 10,000 Students</option>
                    <option>10,000 – 30,000 Students</option>
                    <option>30,000+ Students (Affiliated)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Specific Workflow or Channel Needs (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. WhatsApp integration for exam schedules, RLS multi-campus isolation..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  NDA & Tenant Isolation Guaranteed
                </span>
                <button type="submit" className="btn-primary text-xs shadow-sm">
                  <span>Submit Demo Request</span>
                  <Send className="h-3.5 w-3.5 ml-1" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
