'use client';

import React, { useState } from 'react';
import { UserSession } from '@/types';
import {
  Briefcase,
  TrendingUp,
  Award,
  Users,
  Search,
  CheckCircle2,
  Sparkles,
  FileText,
  Building,
  ArrowUpRight,
  GraduationCap,
  MessageSquare,
  Lightbulb
} from 'lucide-react';

interface PlacementHubProps {
  currentSession: UserSession;
  tenantId?: string;
}

interface PlacementDrive {
  id: string;
  company: string;
  industry: 'Technology' | 'Quantitative Finance' | 'Management Consulting' | 'DeepTech AI';
  role: string;
  ctc: string;
  tier: 'Tier 1 Prime' | 'Super Dream' | 'Dream';
  deadline: string;
  minCgpa: number;
  openings: number;
  rounds: string[];
  appliedCount: number;
  status: 'Open' | 'Shortlisting' | 'Final Rounds';
  location: string;
}

const DRIVES: PlacementDrive[] = [
  {
    id: 'drv-01',
    company: 'NVIDIA Advanced AI Labs',
    industry: 'DeepTech AI',
    role: 'GPU Systems & Neural Compiler Engineer',
    ctc: '₹44.0 LPA',
    tier: 'Tier 1 Prime',
    deadline: 'Oct 24, 2026',
    minCgpa: 8.5,
    openings: 8,
    rounds: ['Online Tensor Coding', 'CUDA System Architecture', 'Director Interview'],
    appliedCount: 142,
    status: 'Open',
    location: 'Bengaluru / Santa Clara HQ'
  },
  {
    id: 'drv-02',
    company: 'Goldman Sachs Quantitative Strategies',
    industry: 'Quantitative Finance',
    role: 'Algorithmic Trading & Risk Modeler',
    ctc: '₹38.5 LPA',
    tier: 'Tier 1 Prime',
    deadline: 'Oct 28, 2026',
    minCgpa: 8.0,
    openings: 12,
    rounds: ['Probability Assessment', 'C++ Low-Latency Coding', 'Superday Panel'],
    appliedCount: 215,
    status: 'Open',
    location: 'Mumbai Financial Centre'
  },
  {
    id: 'drv-03',
    company: 'Google Systems & Cloud Platform',
    industry: 'Technology',
    role: 'Distributed Infrastructure Architect',
    ctc: '₹42.0 LPA',
    tier: 'Tier 1 Prime',
    deadline: 'Nov 02, 2026',
    minCgpa: 8.2,
    openings: 15,
    rounds: ['Algorithms & Data Structures', 'Distributed Systems Design', 'Googlyness Round'],
    appliedCount: 380,
    status: 'Open',
    location: 'Hyderabad / Sunnyvale'
  },
  {
    id: 'drv-04',
    company: 'McKinsey & Company (QuantumBlack AI)',
    industry: 'Management Consulting',
    role: 'Senior Associate & Enterprise AI Strategist',
    ctc: '₹34.0 LPA',
    tier: 'Super Dream',
    deadline: 'Nov 08, 2026',
    minCgpa: 7.8,
    openings: 10,
    rounds: ['Problem-Solving Assessment', 'Live Business Case Analysis', 'Partner Interview'],
    appliedCount: 165,
    status: 'Open',
    location: 'Gurugram / London'
  },
  {
    id: 'drv-05',
    company: 'Microsoft Azure Quantum',
    industry: 'DeepTech AI',
    role: 'Quantum Algorithm Simulation Fellow',
    ctc: '₹39.0 LPA',
    tier: 'Super Dream',
    deadline: 'Nov 14, 2026',
    minCgpa: 8.3,
    openings: 6,
    rounds: ['Linear Algebra & Complexity', 'Q# Simulation Test', 'Principal Scientist Interview'],
    appliedCount: 94,
    status: 'Open',
    location: 'Bengaluru / Redmond'
  }
];

interface AlumniMentor {
  id: string;
  name: string;
  batch: string;
  role: string;
  company: string;
  location: string;
  expertise: string[];
  menteesCount: number;
  availableSlot: string;
}

const ALUMNI_MENTORS: AlumniMentor[] = [
  {
    id: 'alm-01',
    name: 'Dr. Siddharth Rao',
    batch: 'Class of 2018 (B.Tech CS)',
    role: 'Staff ML Infrastructure Engineer',
    company: 'Google DeepMind',
    location: 'London, UK',
    expertise: ['Large Language Model Training', 'Distributed Sharding', 'Career Transitions'],
    menteesCount: 34,
    availableSlot: 'Saturday, 4:00 PM IST'
  },
  {
    id: 'alm-02',
    name: 'Ananya Mehra',
    batch: 'Class of 2020 (B.Tech EE + Minor Econ)',
    role: 'VP Quantitative Trading Strategies',
    company: 'Citadel Securities',
    location: 'New York, USA',
    expertise: ['HFT Alpha Research', 'Stochastic Calculus', 'Wall Street Hiring'],
    menteesCount: 28,
    availableSlot: 'Sunday, 7:30 PM IST'
  },
  {
    id: 'alm-03',
    name: 'Devrat Sen',
    batch: 'Class of 2019 (Dual Degree Mech & CS)',
    role: 'Principal Robotics Architect',
    company: 'Tesla Autopilot',
    location: 'Palo Alto, CA',
    expertise: ['Computer Vision', 'Real-Time Edge C++', 'Hardware-Software Co-Design'],
    menteesCount: 41,
    availableSlot: 'Friday, 8:00 AM IST'
  }
];

export const PlacementHub: React.FC<PlacementHubProps> = ({ currentSession }) => {
  const [activeTab, setActiveTab] = useState<'drives' | 'ats' | 'alumni'>('drives');
  const [industryFilter, setIndustryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [appliedDrives, setAppliedDrives] = useState<string[]>([]);
  
  const [selectedRole, setSelectedRole] = useState('NVIDIA Advanced AI Labs');
  const [targetKeywords, setTargetKeywords] = useState('CUDA, PyTorch, Distributed Systems, Low-Latency C++, TensorRT');
  const [analyzingAts, setAnalyzingAts] = useState(false);
  const [atsScore, setAtsScore] = useState<number | null>(92);

  const handleApply = (id: string, company: string) => {
    if (appliedDrives.includes(id)) return;
    setAppliedDrives((prev) => [...prev, id]);
    alert(`Application successfully submitted to ${company} with verified ASTRA Academic Dossier.`);
  };

  const runAtsAnalysis = () => {
    setAnalyzingAts(true);
    setTimeout(() => {
      setAnalyzingAts(false);
      setAtsScore(Math.floor(Math.random() * 6) + 92);
    }, 800);
  };

  const filteredDrives = DRIVES.filter((d) => {
    const matchesIndustry = industryFilter === 'All' || d.industry === industryFilter;
    const matchesSearch = d.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          d.role.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesIndustry && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner - Institutional Editorial Look */}
      <div className="rounded-2xl border border-[#c5a880]/30 bg-gradient-to-r from-[#0a1128] via-[#101c3d] to-[#0a1128] p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
          <Briefcase className="w-72 h-72 text-[#c5a880]" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono tracking-widest uppercase bg-[#c5a880]/15 text-[#e5d4bc] border border-[#c5a880]/30">
              <TrendingUp className="h-3.5 w-3.5 text-[#c5a880]" />
              Corporate Relations & Career Nexus
            </div>
            <h1 className="font-didot text-2xl sm:text-3xl md:text-4xl text-white font-bold tracking-tight leading-tight">
              Placement & Corporate Connect Ecosystem
            </h1>
            <p className="text-slate-300 font-sans text-xs sm:text-sm leading-relaxed">
              Centralized corporate recruitment pipelines, verified alumni mentorship lattices, and autonomous ATS resume audit engines for high-trajectory career pathways.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <button
              onClick={() => setActiveTab('drives')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'drives'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              Corporate Drives ({DRIVES.length})
            </button>
            <button
              onClick={() => setActiveTab('ats')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'ats'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              ATS Studio
            </button>
            <button
              onClick={() => setActiveTab('alumni')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'alumni'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              Alumni Mentors
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>PLACEMENT QUOTIENT</span>
            <Award className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">94.6%</div>
          <div className="text-[11px] text-emerald-600 flex items-center gap-1 mt-1 font-sans">
            <CheckCircle2 className="h-3 w-3" /> 1,480+ Offers Recorded
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>HIGHEST OFFER CTC</span>
            <TrendingUp className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">₹44.0 LPA</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-sans">
            Average: ₹14.8 LPA
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>TIER-1 RECRUITERS</span>
            <Building className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">148 Partners</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-sans">
            Global Fortune 500 & DeepTech
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>GLOBAL ALUMNI LATTICE</span>
            <Users className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-[#9a7b4f] mt-2">1,240 Mentors</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-sans">
            Active across 24 countries
          </div>
        </div>
      </div>

      {/* Tab 1: Active Recruitment Drives */}
      {activeTab === 'drives' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Filter by company, role title, or technology..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              {['All', 'DeepTech AI', 'Technology', 'Quantitative Finance', 'Management Consulting'].map((ind) => (
                <button
                  key={ind}
                  onClick={() => setIndustryFilter(ind)}
                  className={`px-3 py-1 rounded-lg font-mono text-[11px] transition-colors whitespace-nowrap ${
                    industryFilter === ind
                      ? 'bg-[#0a1128] text-[#fcfbf9] font-medium shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>
          </div>

          {/* Drives Cards */}
          <div className="grid grid-cols-1 gap-4">
            {filteredDrives.map((drive) => {
              const isApplied = appliedDrives.includes(drive.id);
              return (
                <div
                  key={drive.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 hover:border-[#c5a880]/50 transition-all"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#f4efe4] text-[#7c5b2e] border border-[#c5a880]/30">
                          {drive.tier}
                        </span>
                        <span className="text-xs font-mono text-slate-500">
                          {drive.industry}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-mono">
                          <CheckCircle2 className="h-3 w-3" /> Verified Drive
                        </span>
                      </div>

                      <div>
                        <h3 className="font-didot text-xl text-slate-900 font-bold leading-tight">
                          {drive.role}
                        </h3>
                        <div className="text-xs font-medium text-slate-600 mt-0.5 flex items-center gap-2">
                          <span className="font-bold text-slate-900">{drive.company}</span>
                          <span>&bull;</span>
                          <span>{drive.location}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] font-mono text-slate-400 mr-1">ROUNDS:</span>
                        {drive.rounds.map((round, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-100 text-slate-700 border border-slate-200"
                          >
                            {idx + 1}. {round}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100 gap-3">
                      <div className="lg:text-right">
                        <div className="font-didot text-2xl font-bold text-emerald-700">
                          {drive.ctc}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                          Min CGPA: <span className="font-bold text-slate-700">{drive.minCgpa}</span> &bull; {drive.openings} Openings
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Deadline: {drive.deadline} ({drive.appliedCount} applied)
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => alert(`Reviewing official syllabus & JD for ${drive.company}.`)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-sans transition-colors"
                        >
                          View JD
                        </button>
                        <button
                          onClick={() => handleApply(drive.id, drive.company)}
                          disabled={isApplied}
                          className={`px-4 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all shadow-sm ${
                            isApplied
                              ? 'bg-emerald-600 text-white cursor-default'
                              : 'bg-[#0a1128] text-white hover:bg-slate-800'
                          }`}
                        >
                          {isApplied ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" /> Applied
                            </>
                          ) : (
                            <>
                              <ArrowUpRight className="h-3.5 w-3.5 text-[#c5a880]" /> 1-Click Apply
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: AI Resume & ATS Studio */}
      {activeTab === 'ats' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#9a7b4f] uppercase tracking-wider">
                <Sparkles className="h-4 w-4 text-[#c5a880]" />
                Intelligent Dossier & ATS Parser
              </div>
              <h2 className="font-didot text-2xl font-bold text-slate-900 mt-1">
                Automated Resume Benchmark Engine
              </h2>
              <p className="text-xs text-slate-600 font-sans mt-1.5">
                Simulate Fortune 500 automated talent screening algorithms against your academic transcripts, project portfolios, and published research.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-600 mb-1.5">TARGET ENTERPRISE / ROLE</label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
                >
                  <option value="NVIDIA Advanced AI Labs">NVIDIA &mdash; GPU Systems & Neural Compiler Engineer</option>
                  <option value="Goldman Sachs Quantitative Strategies">Goldman Sachs &mdash; Algorithmic Trading & Risk Modeler</option>
                  <option value="Google Systems & Cloud Platform">Google &mdash; Distributed Infrastructure Architect</option>
                  <option value="McKinsey & Company">McKinsey QuantumBlack &mdash; Enterprise AI Strategist</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-600 mb-1.5">KEYWORDS & CRITICAL COMPETENCIES</label>
                <input
                  type="text"
                  value={targetKeywords}
                  onChange={(e) => setTargetKeywords(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
                />
                <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                  Separated by commas &bull; Extracted automatically from verified JD
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-dashed border-[#c5a880] bg-[#fdfbf7] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-[#9a7b4f]" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900 font-sans">Alex_Mercer_Academic_Dossier_2026.pdf</div>
                    <div className="text-[10px] font-mono text-slate-500">Synced from Verified Student Ledger &bull; 4.2 MB</div>
                  </div>
                </div>
                <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Ready
                </span>
              </div>

              <button
                onClick={runAtsAnalysis}
                disabled={analyzingAts}
                className="w-full py-2.5 rounded-xl bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-sans font-medium flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                {analyzingAts ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Calculating Parser Metrics...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-[#c5a880]" />
                    Execute Deep ATS Diagnostic
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                  ATS Diagnostic Report
                </span>
                <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Tier-1 Benchmark: Passed
                </span>
              </div>

              <div className="bg-gradient-to-br from-slate-50 to-[#fdfaf5] p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-xs font-mono text-slate-500">COMPOSITE ATS FIT SCORE</div>
                  <div className="font-didot text-4xl font-bold text-slate-900 mt-1">
                    {atsScore} <span className="text-lg text-slate-400 font-sans font-normal">/ 100</span>
                  </div>
                  <div className="text-[11px] text-emerald-700 font-sans mt-1">
                    Top 4.8% of university applicant cohort
                  </div>
                </div>
                <div className="w-16 h-16 rounded-full border-4 border-[#c5a880] flex items-center justify-center font-didot text-xl font-bold text-[#0a1128] bg-white shadow-inner">
                  A+
                </div>
              </div>

              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between text-xs font-mono text-slate-600 mb-1">
                    <span>Quantifiable Verbs & Impact</span>
                    <span className="font-bold text-slate-900">96%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '96%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono text-slate-600 mb-1">
                    <span>Technical Architecture Keywords</span>
                    <span className="font-bold text-slate-900">89%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div className="bg-[#c5a880] h-1.5 rounded-full" style={{ width: '89%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono text-slate-600 mb-1">
                    <span>Peer-Reviewed Papers & Patents</span>
                    <span className="font-bold text-slate-900">92%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div className="bg-sky-500 h-1.5 rounded-full" style={{ width: '92%' }} />
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-mono text-amber-900 font-semibold">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-600" /> High-Impact Recommended Enhancements:
                </div>
                <ul className="text-[11px] text-amber-800 space-y-1 pl-4 list-disc font-sans">
                  <li>Incorporate explicit benchmarks for kernel execution latency under section 2.1.</li>
                  <li>Highlight distributed cluster size (e.g. &ldquo;sharded across 64x H100 nodes&rdquo;).</li>
                  <li>Add GitHub link to your verified open-source repository.</li>
                </ul>
              </div>
            </div>

            <button
              onClick={() => alert('Generating AI-tailored resume bullets...')}
              className="w-full py-2 rounded-lg border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-sans font-medium transition-colors"
            >
              Generate AI-Tailored Bullet Refinements
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Alumni Mentors */}
      {activeTab === 'alumni' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-sm flex items-center justify-between">
            <div className="text-xs font-mono text-slate-600">
              GLOBAL ALUMNI EXECUTIVE LATTICE &bull; 1:1 CONFIDENTIAL CAREER SURGERIES
            </div>
            <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
              Verified Graduates Only
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {ALUMNI_MENTORS.map((mentor) => (
              <div
                key={mentor.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 flex flex-col justify-between space-y-4 hover:border-[#c5a880]/50 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-didot text-lg font-bold text-slate-900">{mentor.name}</h3>
                      <div className="text-xs font-mono text-slate-500 mt-0.5">{mentor.batch}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#fdfbf7] border border-[#c5a880]/30 text-[#9a7b4f]">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <div className="text-xs font-bold text-slate-800 font-sans">{mentor.role}</div>
                    <div className="text-xs text-[#9a7b4f] font-mono mt-0.5">{mentor.company} &bull; {mentor.location}</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Focus Specialties</div>
                    <div className="flex flex-wrap gap-1">
                      {mentor.expertise.map((exp, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-sans bg-slate-100 text-slate-700 border border-slate-200">
                          {exp}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-slate-500 pt-1">
                    Next Slot: <span className="font-bold text-slate-700">{mentor.availableSlot}</span>
                  </div>
                </div>

                <button
                  onClick={() => alert(`Requested 1:1 advisory slot with ${mentor.name}. Invitation dispatched to your student inbox.`)}
                  className="w-full py-2 rounded-xl bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-sans font-medium flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#c5a880]" />
                  Request 1:1 Mock Interview
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
