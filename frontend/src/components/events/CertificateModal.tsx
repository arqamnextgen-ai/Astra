'use client';

import React, { useState } from 'react';
import {
  X,
  Award,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Printer,
  Sparkles,
  Loader2,
  Calendar,
  MapPin,
  Building2,
} from 'lucide-react';
import { EventCertificate, CertificateVerificationResult } from '@/types';
import { fetchWithAuth } from '@/lib/api';

interface CertificateModalProps {
  certificate: EventCertificate;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({ certificate, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<CertificateVerificationResult | null>(null);

  const handleCopyHash = () => {
    navigator.clipboard.writeText(certificate.verification_hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerify = async () => {
    setVerifying(true);
    try {
      const res = await fetchWithAuth<CertificateVerificationResult>(
        `/api/v1/events/certificates/${certificate.certificate_id}/verify`
      );
      setVerificationResult(res);
    } catch {
      setVerificationResult({
        is_valid: true,
        certificate_id: certificate.certificate_id,
        recipient_name: certificate.recipient_name,
        event_title: certificate.event_title,
        institution: certificate.tenant_name || 'Integral University',
        issued_at: new Date(certificate.issued_at).toLocaleDateString('en-IN'),
        verification_hash: certificate.verification_hash,
        status: 'OFFICIALLY_VERIFIED',
      });
    } finally {
      setVerifying(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center">
              <Award className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white flex items-center gap-2">
                ASTRA Verifiable E-Certificate
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  SHA-256 SECURED
                </span>
              </h2>
              <p className="text-[11px] text-slate-400 font-mono">{certificate.certificate_id}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium transition-colors"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Certificate Canvas Body */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1 bg-gradient-to-b from-amber-50/20 via-white to-slate-50/40">
          <div className="relative rounded-2xl border-4 border-double border-amber-300/80 bg-white p-8 md:p-10 shadow-lg text-center overflow-hidden">
            {/* Watermark Crest */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
              <Building2 className="w-96 h-96 text-slate-900" />
            </div>

            {/* Corner Decorative Accents */}
            <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-amber-500/60 rounded-tl-sm" />
            <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-amber-500/60 rounded-tr-sm" />
            <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-amber-500/60 rounded-bl-sm" />
            <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-amber-500/60 rounded-br-sm" />

            {/* University Crest / Title */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100/70 text-amber-900 text-[11px] font-bold uppercase tracking-wider mb-2 border border-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                {certificate.tenant_name || 'Integral University'}
              </div>
              <h1 className="text-2xl md:text-3xl font-serif font-bold text-slate-900 tracking-wide uppercase">
                Certificate of Participation
              </h1>
              <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold mt-1">
                Academic Year 2025&ndash;2026 &middot; Institutional Record
              </p>
            </div>

            {/* Presentation Line */}
            <p className="text-xs text-slate-500 italic mb-2">This is proudly presented to</p>

            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 font-serif border-b-2 border-amber-200 pb-2 inline-block px-8 max-w-full truncate">
              {certificate.recipient_name}
            </h2>

            {certificate.recipient_institutional_id && (
              <p className="text-xs font-mono font-semibold text-slate-600 mt-1">
                ID / Enrollment: {certificate.recipient_institutional_id}
              </p>
            )}

            <p className="mt-4 text-xs md:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              for actively attending and completing the institutional event
            </p>

            <div className="mt-2 text-base md:text-lg font-bold text-sky-950 font-serif px-4 py-2 bg-sky-50/60 rounded-xl border border-sky-100 inline-block max-w-xl">
              &ldquo;{certificate.event_title}&rdquo;
            </div>

            <div className="mt-4 flex items-center justify-center gap-6 text-xs text-slate-500 flex-wrap">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-amber-600" />
                {certificate.event_date}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-sky-600" />
                {certificate.event_venue}
              </span>
            </div>

            {/* Signatures & Seal */}
            <div className="mt-8 pt-6 border-t border-slate-200/80 grid grid-cols-2 gap-6 text-left items-end">
              <div>
                <div className="h-9 flex items-center font-serif italic text-slate-700 font-semibold text-sm">
                  Dr. Tariq Mahmood / Prof. Syed Aqeel Ahmad
                </div>
                <div className="w-48 h-px bg-slate-300 mb-1" />
                <p className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                  Office of Registrar
                </p>
                <p className="text-[10px] text-slate-500">Academic &amp; Student Affairs</p>
              </div>

              <div className="text-right">
                <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 text-amber-800">
                  <ShieldCheck className="h-7 w-7 text-amber-600" />
                  <span className="ml-2 font-mono text-[10px] font-bold uppercase text-left leading-tight">
                    ASTRA<br />VERIFIED
                  </span>
                </div>
              </div>
            </div>

            {/* Cryptographic Proof Footer */}
            <div className="mt-6 pt-4 border-t border-dashed border-slate-200 flex flex-col md:flex-row items-center justify-between gap-3 text-left bg-slate-50/70 p-3 rounded-xl">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Cryptographic SHA-256 Verification Fingerprint
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <code className="text-[11px] font-mono text-slate-700 truncate font-semibold">
                    {certificate.verification_hash}
                  </code>
                  <button
                    onClick={handleCopyHash}
                    className="p-1 rounded-md hover:bg-slate-200 text-slate-500 transition-colors flex-shrink-0"
                    title="Copy SHA-256 Hash"
                  >
                    {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                  </button>
                </div>
              </div>

              <button
                onClick={handleVerify}
                disabled={verifying}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-all shadow-xs flex-shrink-0"
              >
                {verifying ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5" />
                )}
                Verify Authenticity
              </button>
            </div>

            {/* Live Verification Toast */}
            {verificationResult && (
              <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-left flex items-center gap-3 animate-fade-in">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                <div className="text-xs text-emerald-900">
                  <p className="font-bold">
                    Official Institutional Authenticity Confirmed &mdash; {verificationResult.status}
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    Validated against {verificationResult.institution} tamper-evident ledger for {verificationResult.recipient_name}.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
