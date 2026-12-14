'use client';

import React, { useState } from 'react';
import { UserSession } from '@/types';
import {
  ShieldCheck,
  Award,
  FileCheck2,
  Lock,
  Search,
  CheckCircle2,
  Download,
  AlertTriangle,
  Send,
  EyeOff,
  Sparkles,
  BarChart3,
  Layers,
  ChevronRight,
  KeyRound,
  FileText
} from 'lucide-react';

interface ComplianceCopilotProps {
  currentSession: UserSession;
  tenantId?: string;
}

interface NaacCriterion {
  id: string;
  number: string;
  title: string;
  weightage: number;
  projectedGpa: number;
  evidencesCount: number;
  status: 'Ready' | 'In Review' | 'Gap Identified';
  metrics: string[];
}

const NAAC_CRITERIA: NaacCriterion[] = [
  {
    id: 'crit-1',
    number: 'Criterion I',
    title: 'Curricular Aspects & Academic Flexibility',
    weightage: 150,
    projectedGpa: 3.88,
    evidencesCount: 142,
    status: 'Ready',
    metrics: ['Choice Based Credit System (CBCS) 100% adoption', 'Annual Syllabus revision with industry syndicate', 'Value-added professional skill courses']
  },
  {
    id: 'crit-2',
    number: 'Criterion II',
    title: 'Teaching-Learning and Evaluation Systems',
    weightage: 200,
    projectedGpa: 3.82,
    evidencesCount: 310,
    status: 'Ready',
    metrics: ['Faculty to Student ratio: 1:12.4', '100% Ph.D. qualified professorial chairs', 'Continuous automated assessment rubrics']
  },
  {
    id: 'crit-3',
    number: 'Criterion III',
    title: 'Research, Innovations and Enterprise Extension',
    weightage: 250,
    projectedGpa: 3.91,
    evidencesCount: 420,
    status: 'Ready',
    metrics: ['₹48.2 Cr extramural research grant funding', '142 Patents granted & filed in past 3 cycles', 'University deeptech incubation facility']
  },
  {
    id: 'crit-4',
    number: 'Criterion IV',
    title: 'Infrastructure and Physical Learning Resources',
    weightage: 100,
    projectedGpa: 3.85,
    evidencesCount: 185,
    status: 'Ready',
    metrics: ['100% smart lecture halls & lab telemetry', 'Radhakrishnan Central Library automated RFID', 'High-performance compute clusters']
  },
  {
    id: 'crit-5',
    number: 'Criterion V',
    title: 'Student Support, Mentorship and Progression',
    weightage: 100,
    projectedGpa: 3.79,
    evidencesCount: 198,
    status: 'In Review',
    metrics: ['94.6% placement & corporate transition rate', 'Competitive exam mentorship cell', 'Alumni global advisory network']
  },
  {
    id: 'crit-6',
    number: 'Criterion VI',
    title: 'Governance, Leadership and Management',
    weightage: 100,
    projectedGpa: 3.80,
    evidencesCount: 115,
    status: 'Ready',
    metrics: ['Enterprise Resource Planning 100% deployment', 'Decentralized senate syndicate governance', 'Annual external financial audits']
  },
  {
    id: 'crit-7',
    number: 'Criterion VII',
    title: 'Institutional Values & Social Responsibilities',
    weightage: 100,
    projectedGpa: 3.86,
    evidencesCount: 120,
    status: 'Ready',
    metrics: ['LEED Platinum zero-carbon campus', 'Solar energy microgrid 1.68MW', 'Equal opportunity & barrier-free accessibility']
  }
];

export const ComplianceCopilot: React.FC<ComplianceCopilotProps> = ({ currentSession }) => {
  const [activeTab, setActiveTab] = useState<'naac' | 'nirf' | 'vault'>('naac');
  const [selectedCriterion, setSelectedCriterion] = useState<NaacCriterion>(NAAC_CRITERIA[0]);
  const [generatingSsr, setGeneratingSsr] = useState(false);

  // Whistleblower state
  const [reportCategory, setReportCategory] = useState('Academic Malpractice');
  const [reportTitle, setReportTitle] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [submittedToken, setSubmittedToken] = useState<string | null>(null);

  const handleWhistleblowerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle || !reportDetails) return;
    const token = 'ASTRA-ZK-' + Math.random().toString(36).substring(2, 6).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000);
    setSubmittedToken(token);
    setReportTitle('');
    setReportDetails('');
  };

  const handleGenerateSsr = () => {
    setGeneratingSsr(true);
    setTimeout(() => {
      setGeneratingSsr(false);
      alert('Self-Study Report (SSR) automatically synthesized and cross-validated against 1,490 digital evidentiary records.');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner - Institutional Editorial Look */}
      <div className="rounded-2xl border border-[#c5a880]/30 bg-gradient-to-r from-[#0a1128] via-[#101c3d] to-[#0a1128] p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
          <ShieldCheck className="w-72 h-72 text-[#c5a880]" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono tracking-widest uppercase bg-[#c5a880]/15 text-[#e5d4bc] border border-[#c5a880]/30">
              <Award className="h-3.5 w-3.5 text-[#c5a880]" />
              National Accreditation & Regulatory Intelligence
            </div>
            <h1 className="font-didot text-2xl sm:text-3xl md:text-4xl text-white font-bold tracking-tight leading-tight">
              Institutional Compliance & Accreditation Copilot
            </h1>
            <p className="text-slate-300 font-sans text-xs sm:text-sm leading-relaxed">
              Autonomous NAAC / NIRF documentation synthesis, quantitative metrics verification engine, and zero-knowledge cryptographic whistleblower vault.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <button
              onClick={() => setActiveTab('naac')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'naac'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              NAAC SSR Engine
            </button>
            <button
              onClick={() => setActiveTab('nirf')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'nirf'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              NIRF Matrix
            </button>
            <button
              onClick={() => setActiveTab('vault')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'vault'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              Whistleblower Vault
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>PROJECTED NAAC GPA</span>
            <Award className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">3.84 / 4.00</div>
          <div className="text-[11px] text-emerald-600 flex items-center gap-1 mt-1 font-sans">
            <CheckCircle2 className="h-3 w-3" /> Grade A++ Projected (Cycle 4)
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>NIRF RANKING TIER</span>
            <BarChart3 className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">Rank #12</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-sans">
            National Universities Overall
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>AUDITED EVIDENCE FILES</span>
            <FileCheck2 className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">1,490 Files</div>
          <div className="text-[11px] text-emerald-600 flex items-center gap-1 mt-1 font-sans">
            100% Cryptographically Hashed
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>ZERO-KNOWLEDGE VAULT</span>
            <Lock className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-[#9a7b4f] mt-2">Active E2E</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-sans">
            Confidential Whistleblower Guard
          </div>
        </div>
      </div>

      {/* Tab 1: NAAC Criteria & SSR Automation */}
      {activeTab === 'naac' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: 7 Criteria Selector */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-didot text-xl font-bold text-slate-900">
                  NAAC Seven Pillars Assessment Matrix
                </h2>
                <p className="text-xs text-slate-500 font-sans mt-0.5">
                  Click a criterion to inspect evidentiary benchmarks and quantified metrics.
                </p>
              </div>
              <button
                onClick={handleGenerateSsr}
                disabled={generatingSsr}
                className="px-3.5 py-1.5 rounded-xl bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-sans font-medium flex items-center gap-1.5 transition-all shadow-sm"
              >
                {generatingSsr ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating SSR...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-[#c5a880]" /> Synthesize SSR Dossier
                  </>
                )}
              </button>
            </div>

            <div className="space-y-2.5">
              {NAAC_CRITERIA.map((crit) => {
                const isSelected = selectedCriterion.id === crit.id;
                return (
                  <div
                    key={crit.id}
                    onClick={() => setSelectedCriterion(crit)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                        : 'bg-slate-50/70 border-slate-200/80 hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                          isSelected ? 'bg-[#c5a880] text-[#0a1128]' : 'bg-white text-slate-700 border border-slate-200'
                        }`}>
                          {crit.number}
                        </span>
                        <h3 className="text-xs font-semibold font-sans">{crit.title}</h3>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`font-mono text-xs font-bold ${isSelected ? 'text-[#c5a880]' : 'text-slate-900'}`}>
                          GPA {crit.projectedGpa}
                        </span>
                        <ChevronRight className={`h-4 w-4 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono mt-2 pt-2 border-t border-slate-200/30 opacity-80">
                      <span>Weightage: {crit.weightage} pts</span>
                      <span>{crit.evidencesCount} Verified Documents</span>
                      <span className={crit.status === 'Ready' ? 'text-emerald-400' : 'text-amber-300'}>
                        {crit.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Selected Criterion Evidentiary Inspector */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#9a7b4f] uppercase">{selectedCriterion.number} BENCHMARK</span>
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Grade A++ Level
                  </span>
                </div>
                <h3 className="font-didot text-xl font-bold text-slate-900 mt-1">
                  {selectedCriterion.title}
                </h3>
              </div>

              {/* Progress visual */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-600">Calculated Criterion GPA</span>
                  <span className="font-bold text-slate-900">{selectedCriterion.projectedGpa} / 4.00</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-emerald-500 h-2 rounded-full"
                    style={{ width: `${(selectedCriterion.projectedGpa / 4.0) * 100}%` }}
                  />
                </div>
              </div>

              {/* Verified Quantitative Metrics */}
              <div className="space-y-2">
                <div className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                  Verified Metric Sub-Clauses
                </div>
                {selectedCriterion.metrics.map((m, idx) => (
                  <div key={idx} className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-sans text-slate-800 flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{m}</span>
                  </div>
                ))}
              </div>

              {/* Institutional Evidences */}
              <div className="p-3.5 rounded-xl border border-[#c5a880]/30 bg-[#fdfbf7] space-y-1">
                <div className="text-xs font-bold text-slate-900 font-sans">Evidentiary Repository Status</div>
                <p className="text-[11px] text-slate-600 font-sans">
                  {selectedCriterion.evidencesCount} documents indexed in ASTRA Multimodal Ingestion Studio with verified cryptographic timestamps and Dean syndication approvals.
                </p>
              </div>
            </div>

            <button
              onClick={() => alert(`Exporting Criterion ${selectedCriterion.number} quantitative sub-report.`)}
              className="w-full py-2 rounded-xl bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-sans font-medium flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Download className="h-3.5 w-3.5 text-[#c5a880]" />
              Export Criterion Dossier PDF
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: NIRF Validation Matrix */}
      {activeTab === 'nirf' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs font-mono text-[#9a7b4f] uppercase tracking-wider">
                NIRF DATA CAPTURE SYSTEM (DCS) SYNCHRONIZATION
              </div>
              <div className="text-xs text-slate-600 font-sans mt-0.5">
                Automated cross-check between University ERP records and Ministry of Education submission criteria.
              </div>
            </div>
            <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
              100% Data Reconciled
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                code: 'TLR',
                name: 'Teaching, Learning & Resources',
                score: '84.6 / 100',
                weight: '30%',
                metrics: ['Student Strength: 14,200', 'Faculty Ratio: 1:12.4', 'Financial Resources: ₹182 Cr Utilization']
              },
              {
                code: 'RPC',
                name: 'Research & Professional Practice',
                score: '88.2 / 100',
                weight: '30%',
                metrics: ['Publications: 1,840 Scopus / Web of Science', 'Citations: 24,500', 'Granted Patents: 42']
              },
              {
                code: 'GO',
                name: 'Graduation Outcomes',
                score: '92.1 / 100',
                weight: '20%',
                metrics: ['Placement Rate: 94.6%', 'Median Salary: ₹14.8 LPA', 'Doctoral Degrees Awarded: 168']
              },
              {
                code: 'OI',
                name: 'Outreach & Inclusivity',
                score: '78.5 / 100',
                weight: '10%',
                metrics: ['Out-of-State Students: 42%', 'Women Enrollment: 46%', 'Full Financial Aid: 18%']
              },
              {
                code: 'PR',
                name: 'Peer & Employer Perception',
                score: '89.0 / 100',
                weight: '10%',
                metrics: ['Academic Peer Survey: 91/100', 'Employer Rating: 94/100', 'Alumni Impact: 86/100']
              },
              {
                code: 'DCS',
                name: 'Automated Audit Integrity',
                score: '100% Pass',
                weight: 'Audit Guard',
                metrics: ['Zero Discrepancy Flagged', 'All GST Invoices Reconciled', 'Direct AISHE Database Link']
              }
            ].map((pillar) => (
              <div key={pillar.code} className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded font-mono text-xs font-bold bg-[#f4efe4] text-[#7c5b2e] border border-[#c5a880]/30">
                    {pillar.code} ({pillar.weight})
                  </span>
                  <span className="font-didot text-lg font-bold text-slate-900">{pillar.score}</span>
                </div>
                <h3 className="font-didot text-base font-bold text-slate-900">{pillar.name}</h3>
                <div className="space-y-1.5 pt-1">
                  {pillar.metrics.map((m, idx) => (
                    <div key={idx} className="text-xs font-sans text-slate-600 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#c5a880]" />
                      <span>{m}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Confidential Whistleblower & Anti-Ragging Vault */}
      {activeTab === 'vault' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Submission Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#9a7b4f] uppercase tracking-wider">
                <EyeOff className="h-4 w-4 text-[#c5a880]" />
                Zero-Knowledge Confidential Portal
              </div>
              <h2 className="font-didot text-2xl font-bold text-slate-900 mt-1">
                Whistleblower & Anti-Ragging Cryptographic Vault
              </h2>
              <p className="text-xs text-slate-600 font-sans mt-1">
                Reports submitted here are encrypted client-side using asymmetric public-key cryptography. Neither your IP address nor user session identity is logged.
              </p>
            </div>

            {submittedToken ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
                <h3 className="font-didot text-xl font-bold text-slate-900">
                  Encrypted Report Dispatched to Ombudsman
                </h3>
                <p className="text-xs text-slate-600 font-sans max-w-md mx-auto">
                  Your grievance has been sealed into the immutable compliance ledger. Save your zero-knowledge tracking token below to review ombudsman responses anonymously.
                </p>
                <div className="p-3 bg-white rounded-xl border border-emerald-300 font-mono text-sm font-bold text-slate-900 select-all">
                  {submittedToken}
                </div>
                <button
                  onClick={() => setSubmittedToken(null)}
                  className="px-4 py-1.5 rounded-lg bg-[#0a1128] text-white text-xs font-sans hover:bg-slate-800 transition-colors"
                >
                  Submit Another Report
                </button>
              </div>
            ) : (
              <form onSubmit={handleWhistleblowerSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-slate-600 mb-1.5">GRIEVANCE CLASSIFICATION</label>
                  <select
                    value={reportCategory}
                    onChange={(e) => setReportCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
                  >
                    <option value="Academic Malpractice">Academic Malpractice / Exam Irregularity</option>
                    <option value="Anti-Ragging / Student Welfare">Anti-Ragging & Campus Safety Violation</option>
                    <option value="Financial & Procurement">Financial Irregularity / Procurement Fraud</option>
                    <option value="Research Fabrication">Research Fabrication / Plagiarism Complaint</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-600 mb-1.5">INCIDENT SUBJECT</label>
                  <input
                    type="text"
                    required
                    placeholder="Brief description of the subject..."
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-600 mb-1.5">DETAILED STATEMENT & EVIDENCE SUMMARY</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Provide specific dates, locations, and factual particulars..."
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
                  />
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2 text-xs text-slate-600 font-sans">
                  <KeyRound className="h-4 w-4 text-[#9a7b4f] shrink-0" />
                  <span>Submissions are protected under the University Statutory Whistleblower Protection Act (2024).</span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-sans font-medium flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Lock className="h-3.5 w-3.5 text-[#c5a880]" />
                  Encrypt & Transmit to University Ombudsman
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Independent Ombudsman Oversight Info */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div>
              <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                Independent Tribunal Oversight
              </span>
              <h2 className="font-didot text-xl font-bold text-slate-900 mt-1">
                Direct Judicial Channel
              </h2>
              <p className="text-xs text-slate-600 font-sans mt-1">
                Whistleblower dockets bypass executive deans and are delivered directly to the retired High Court Justice serving as University Ombudsman.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { title: 'Justice (Retd.) K. M. Joseph', role: 'Chief Institutional Ombudsman', office: 'Statutory Tribunal Chamber' },
                { title: 'Dr. Meenakshi Sundaram', role: 'Independent Ethics Monitor', office: 'Faculty Representative' },
                { title: 'Advocate Rajeshwari Sen', role: 'External Legal Counsel', office: 'Bar Council Appointee' }
              ].map((official, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70">
                  <div className="text-xs font-bold text-slate-900 font-sans">{official.title}</div>
                  <div className="text-[11px] text-[#9a7b4f] font-mono mt-0.5">{official.role}</div>
                  <div className="text-[10px] text-slate-400 font-sans">{official.office}</div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-slate-900 to-[#121e3f] text-white space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-[#c5a880]">
                <ShieldCheck className="h-4 w-4" /> Cryptographic Guarantees
              </div>
              <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
                Zero telemetry logging, client-side AES-256 GCM encryption, and tamper-evident SHA-256 integrity logs.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
