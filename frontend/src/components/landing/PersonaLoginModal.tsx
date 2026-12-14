'use client';

import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Building2,
  User,
  ShieldCheck,
  ArrowRight,
  Lock,
  KeyRound,
  GraduationCap,
  Crown,
  FileKey,
  ShieldAlert,
  Briefcase,
  Layers,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  UserPlus
} from 'lucide-react';
import { fetchWithAuth, setApiToken } from '@/lib/api';

interface PersonaLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPersona: (identifierOrEmail: string, tenantId: string) => void;
  activeEmail?: string;
}

export const PersonaLoginModal: React.FC<PersonaLoginModalProps> = ({
  isOpen,
  onClose,
  onSelectPersona,
  activeEmail,
}) => {
  const [activeTab, setActiveTab] = useState<'LOGIN' | 'STAFF_REGISTER' | 'STUDENT_REGISTER'>('LOGIN');

  // Universal Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('Astra@2026');
  const [tenantId, setTenantId] = useState('IU001');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Staff Self-Registration state
  const [staffRole, setStaffRole] = useState('FACULTY');
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffDept, setStaffDept] = useState('IU001_CSE');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffSubmitting, setStaffSubmitting] = useState(false);

  // Student Self-Registration state
  const [studentEnr, setStudentEnr] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentDept, setStudentDept] = useState('IU001_CSE');
  const [studentBatch, setStudentBatch] = useState(2026);
  const [studentPassword, setStudentPassword] = useState('');
  const [studentSubmitting, setStudentSubmitting] = useState(false);

  if (!isOpen) return null;

  // Password Policy Analysis
  const analyzePassword = (pwd: string) => {
    const hasMinLen = pwd.length >= 8;
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNum = /\d/.test(pwd);
    const hasSpecial = /[@#$%!&*^_\-+=?]/.test(pwd);

    const score = [hasMinLen, hasUpper, hasLower, hasNum, hasSpecial].filter(Boolean).length;
    let label = 'Too Weak';
    let color = 'bg-rose-500';
    if (score === 3) {
      label = 'Moderate';
      color = 'bg-amber-500';
    } else if (score === 4) {
      label = 'Strong';
      color = 'bg-sky-500';
    } else if (score === 5) {
      label = 'Enterprise Verified';
      color = 'bg-emerald-500';
    }

    return {
      hasMinLen,
      hasUpper,
      hasLower,
      hasNum,
      hasSpecial,
      score,
      label,
      color,
      isCompliant: score === 5,
    };
  };

  const getInstitutionalIdPrefix = (role: string) => {
    switch (role) {
      case 'CHANCELLOR':
        return 'CH-01';
      case 'PRO_CHANCELLOR':
        return 'PC-01';
      case 'VICE_CHANCELLOR':
        return 'VC-01';
      case 'REGISTRAR':
        return 'REG-01';
      case 'DEPUTY_REGISTRAR':
        return 'DREG-01';
      case 'COE':
        return 'COE-01';
      case 'DSW':
        return 'DSW-01';
      case 'PROCTOR':
        return 'PROC-01';
      case 'DEAN':
        return 'DEAN-ENG-01';
      case 'HOD':
        return 'HOD-CSE-01';
      case 'FACULTY':
        return 'F-CSE-101';
      case 'STAFF':
        return 'S-101';
      default:
        return 'EMP-101';
    }
  };

  const personas = [
    {
      name: "Hon'ble Chancellor Dr. S. W. Akhtar",
      identifier: 'chancellor@example.edu',
      instId: 'CH-01',
      role: 'CHANCELLOR',
      roleLabel: 'University Chancellor (Macro-Governance & Annual Audits)',
      badgeColor: 'bg-amber-50 text-amber-800 border-amber-300',
      icon: Crown,
    },
    {
      name: 'Prof. Javed Musarrat',
      identifier: 'vc@example.edu',
      instId: 'VC-01',
      role: 'VICE_CHANCELLOR',
      roleLabel: 'Vice-Chancellor (Executive Campus Cockpit & KPI Telemetry)',
      badgeColor: 'bg-purple-50 text-purple-800 border-purple-300',
      icon: Crown,
    },
    {
      name: 'Prof. Syed Aqeel Ahmad',
      identifier: 'registrar@example.edu',
      instId: 'REG-01',
      role: 'REGISTRAR',
      roleLabel: 'Registrar (Statutory Custodian, Affiliations & Records)',
      badgeColor: 'bg-teal-50 text-teal-800 border-teal-300',
      icon: Building2,
    },
    {
      name: 'Dr. Tariq Mahmood',
      identifier: 'deputy_registrar@example.edu',
      instId: 'DREG-01',
      role: 'DEPUTY_REGISTRAR',
      roleLabel: 'Deputy Registrar (Academic Administration & Approvals)',
      badgeColor: 'bg-cyan-50 text-cyan-800 border-cyan-300',
      icon: Building2,
    },
    {
      name: 'Prof. A. R. Khan',
      identifier: 'coe@example.edu',
      instId: 'COE-01',
      role: 'COE',
      roleLabel: 'Controller of Examinations (Exam Vault & Watermarking)',
      badgeColor: 'bg-indigo-50 text-indigo-800 border-indigo-300',
      icon: FileKey,
    },
    {
      name: 'Prof. M. A. Beg',
      identifier: 'dsw@example.edu',
      instId: 'DSW-01',
      role: 'DSW',
      roleLabel: 'Dean of Student Welfare (Grievance Resolution & Welfare)',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-300',
      icon: ShieldCheck,
    },
    {
      name: 'Prof. Haris Siddiqui',
      identifier: 'proctor@example.edu',
      instId: 'PROC-01',
      role: 'PROCTOR',
      roleLabel: 'Chief Proctor (Discipline & Anti-Ragging Inquiries)',
      badgeColor: 'bg-rose-50 text-rose-800 border-rose-300',
      icon: ShieldAlert,
    },
    {
      name: 'Dr. K. Verma',
      identifier: 'dean@example.edu',
      instId: 'DEAN-ENG-01',
      role: 'DEAN',
      roleLabel: 'Dean, Faculty of Engineering (Curriculum & Accreditation)',
      badgeColor: 'bg-sky-50 text-sky-800 border-sky-300',
      icon: Building2,
    },
    {
      name: 'Dr. A. Sharma',
      identifier: 'hod@example.edu',
      instId: 'HOD-CSE-01',
      role: 'HOD',
      roleLabel: 'Head of Department, CSE (Faculty Allocation & Workload)',
      badgeColor: 'bg-blue-50 text-blue-800 border-blue-300',
      icon: Layers,
    },
    {
      name: 'Dr. R. Mehta',
      identifier: 'faculty@example.edu',
      instId: 'F-CSE-101',
      role: 'FACULTY',
      roleLabel: 'Faculty, CSE (Course Lectures & Internal Marks)',
      badgeColor: 'bg-cyan-50 text-cyan-800 border-cyan-300',
      icon: Briefcase,
    },
    {
      name: 'Alex Mercer (15,000+ Cohort)',
      identifier: '2022001042',
      instId: '2022001042',
      role: 'STUDENT',
      roleLabel: 'Official University Enrollment Number: 2022001042',
      badgeColor: 'bg-slate-100 text-slate-800 border-slate-300',
      icon: GraduationCap,
    },
    {
      name: 'Campus Administrator',
      identifier: 'admin@example.edu',
      instId: 'ADMIN-01',
      role: 'SUPER_ADMIN',
      roleLabel: 'Central IT Administration & Registrar Desk',
      badgeColor: 'bg-slate-900 text-white border-slate-900',
      icon: KeyRound,
    },
  ];

  const handleCustomLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setLoginLoading(true);
    setLoginError('');

    try {
      onSelectPersona(identifier.trim(), tenantId);
      onClose();
    } catch (err: any) {
      setLoginError(err.message || 'Login failed. Verify Enrollment No / ID.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleStaffRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const policy = analyzePassword(staffPassword);
    if (!policy.isCompliant) {
      alert('Password must satisfy all Enterprise Security Policy rules.');
      return;
    }

    setStaffSubmitting(true);
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';
      const res = await fetch(`${API_BASE}/auth/register/staff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: staffName,
          email: staffEmail,
          password: staffPassword,
          role: staffRole,
          department_id: staffDept,
          tenant_id: tenantId,
        }),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({ detail: 'Registration failed' }));
        throw new Error(error.detail || 'Registration failed');
      }

      const data = await res.json();
      setApiToken(data.access_token);
      onSelectPersona(data.email, data.tenant_id);
      onClose();
    } catch (err: any) {
      alert(err.message || 'Error creating official account');
    } finally {
      setStaffSubmitting(false);
    }
  };

  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const policy = analyzePassword(studentPassword);
    if (!policy.isCompliant) {
      alert('Password must satisfy all Enterprise Security Policy rules.');
      return;
    }

    setStudentSubmitting(true);
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';
      const res = await fetch(`${API_BASE}/auth/register/student`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: studentName,
          email: studentEmail,
          enrollment_number: studentEnr.trim().toUpperCase(),
          password: studentPassword,
          department_id: studentDept,
          tenant_id: tenantId,
          batch_year: studentBatch,
        }),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({ detail: 'Registration failed' }));
        throw new Error(error.detail || 'Registration failed');
      }

      const data = await res.json();
      setApiToken(data.access_token);
      onSelectPersona(data.enrollment_number || data.email, data.tenant_id);
      onClose();
    } catch (err: any) {
      alert(err.message || 'Error registering student enrollment');
    } finally {
      setStudentSubmitting(false);
    }
  };

  const activeStaffPolicy = analyzePassword(staffPassword);
  const activeStudentPolicy = analyzePassword(studentPassword);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row max-h-[92vh]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Column: Institutional Security Overview */}
        <div className="md:w-5/12 bg-slate-50 p-6 sm:p-7 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 border border-sky-200 shadow-xs">
                <Sparkles className="h-4 w-4 text-sky-600" />
              </div>
              <div>
                <span className="font-display text-lg font-bold tracking-tight text-slate-900">
                  ASTRA
                </span>
                <p className="text-[11px] text-slate-500 font-mono">Unified Identity Hub</p>
              </div>
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900 font-display">
              Enterprise Authentication & ID Prefix System
            </h3>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed font-sans">
              Single unified access for 15,000+ students via Official Enrollment Number, and leadership hierarchy via automated institutional identifiers (<code>CH-01</code>, <code>VC-01</code>, <code>COE-01</code>, <code>F-CSE-101</code>).
            </p>

            <div className="mt-5 space-y-2 text-xs font-mono text-slate-600">
              <div className="flex items-center gap-2 text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Zero Data Leakage Boundary Guard</span>
              </div>
              <div className="flex items-center gap-2 text-sky-700">
                <KeyRound className="h-3.5 w-3.5" />
                <span>Enterprise Password Policy (5 Rules)</span>
              </div>
              <div className="flex items-center gap-2 text-amber-700">
                <Crown className="h-3.5 w-3.5" />
                <span>Leadership Prefix Auto-Allocation</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 text-[11px] text-slate-400 font-mono">
            Tenant: Integral University (IU001)
          </div>
        </div>

        {/* Right Column: Tabbed Auth & Onboarding Experience */}
        <div className="md:w-7/12 p-5 sm:p-7 flex flex-col overflow-y-auto">
          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl mb-4 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('LOGIN')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${
                activeTab === 'LOGIN'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Universal Login
            </button>
            <button
              onClick={() => setActiveTab('STAFF_REGISTER')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${
                activeTab === 'STAFF_REGISTER'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Faculty Onboard
            </button>
            <button
              onClick={() => setActiveTab('STUDENT_REGISTER')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${
                activeTab === 'STUDENT_REGISTER'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Student Enroll
            </button>
          </div>

          {/* TAB 1: Universal Login (with 1-Click Persona Chips) */}
          {activeTab === 'LOGIN' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-display">
                  1-Click Hierarchy Personas (Instant Test)
                </h4>
                <p className="text-[11px] text-slate-500">
                  Click any verified official or student to load role-exclusive cockpit immediately:
                </p>

                <div className="mt-2.5 space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                  {personas.map((p) => {
                    const isActive = activeEmail === p.identifier;
                    const Icon = p.icon;
                    return (
                      <button
                        key={p.identifier}
                        onClick={() => {
                          onSelectPersona(p.identifier, 'IU001');
                          onClose();
                        }}
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                          isActive
                            ? 'bg-sky-50 border-sky-300 ring-1 ring-sky-200'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className="h-4 w-4 text-slate-500 shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-900 truncate font-display">
                                {p.name}
                              </span>
                              <span
                                className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${p.badgeColor}`}
                              >
                                {p.instId}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 truncate">{p.roleLabel}</p>
                          </div>
                        </div>

                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-2" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Universal Identifier Input Form */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider font-display">
                  Manual Credentials Login
                </span>

                <form onSubmit={handleCustomLogin} className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Enrollment Number / Institutional ID / Email
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 2022001042, VC-01, COE-01, or dean@example.edu"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Password (Standard: <code>Astra@2026</code>)
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden"
                    />
                  </div>

                  {loginError && (
                    <p className="text-xs text-rose-600 font-mono">{loginError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full py-2 rounded-xl bg-[#0a1128] text-white text-xs font-semibold hover:bg-slate-800 shadow-xs flex items-center justify-center gap-1.5"
                  >
                    <span>Authenticate Session</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 2: Faculty & Leadership Self-Registration */}
          {activeTab === 'STAFF_REGISTER' && (
            <form onSubmit={handleStaffRegister} className="space-y-3">
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-display">
                  Official Hierarchy Onboarding Portal
                </h4>
                <p className="text-[11px] text-slate-500">
                  Select your university designation to allocate your standardized Institutional ID prefix.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Designation Role
                  </label>
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="CHANCELLOR">Chancellor (CH-01)</option>
                    <option value="PRO_CHANCELLOR">Pro-Chancellor (PC-01)</option>
                    <option value="VICE_CHANCELLOR">Vice-Chancellor (VC-01)</option>
                    <option value="REGISTRAR">Registrar (REG-01)</option>
                    <option value="DEPUTY_REGISTRAR">Deputy Registrar (DREG-01)</option>
                    <option value="COE">COE (Controller of Exams - COE-01)</option>
                    <option value="DSW">DSW (Dean Student Welfare - DSW-01)</option>
                    <option value="PROCTOR">Chief Proctor (PROC-01)</option>
                    <option value="DEAN">Dean (DEAN-ENG-01)</option>
                    <option value="HOD">HOD (HOD-CSE-01)</option>
                    <option value="FACULTY">Faculty (F-CSE-101)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Automated ID Allocation Preview
                  </label>
                  <div className="px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 text-xs font-mono font-bold text-sky-800 flex items-center gap-1.5">
                    <KeyRound className="h-3.5 w-3.5 text-sky-600" />
                    <span>{getInstitutionalIdPrefix(staffRole)}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. K. Verma"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Institutional Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@iul.ac.in"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200"
                />
              </div>

              {/* Enterprise Password with Live Strength Meter */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Password (Enterprise Policy Enforcement)
                </label>
                <input
                  type="password"
                  required
                  placeholder="Min 8 chars, 1 Upper, 1 Lower, 1 Num, 1 Special"
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 font-mono"
                />

                {/* Strength Meter Bar */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-500">Strength:</span>
                    <span className="font-bold text-slate-700">{activeStaffPolicy.label}</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full ${activeStaffPolicy.color} transition-all duration-300`}
                      style={{ width: `${(activeStaffPolicy.score / 5) * 100}%` }}
                    />
                  </div>

                  {/* Requirements checklist pills */}
                  <div className="flex flex-wrap gap-1 pt-1 text-[9px] font-mono">
                    <span className={`px-1.5 py-0.5 rounded ${activeStaffPolicy.hasMinLen ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      8+ Chars
                    </span>
                    <span className={`px-1.5 py-0.5 rounded ${activeStaffPolicy.hasUpper ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      Uppercase
                    </span>
                    <span className={`px-1.5 py-0.5 rounded ${activeStaffPolicy.hasLower ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      Lowercase
                    </span>
                    <span className={`px-1.5 py-0.5 rounded ${activeStaffPolicy.hasNum ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      Number
                    </span>
                    <span className={`px-1.5 py-0.5 rounded ${activeStaffPolicy.hasSpecial ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      Special Char (@#$%)
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={staffSubmitting}
                className="w-full mt-2 py-2 rounded-xl bg-[#0a1128] text-white text-xs font-semibold hover:bg-slate-800 shadow-xs flex items-center justify-center gap-1.5"
              >
                <UserPlus className="h-4 w-4" />
                <span>{staffSubmitting ? 'Provisioning...' : 'Provision Official Account & Sign In'}</span>
              </button>
            </form>
          )}

          {/* TAB 3: Student Enrollment Registration */}
          {activeTab === 'STUDENT_REGISTER' && (
            <form onSubmit={handleStudentRegister} className="space-y-3">
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-display">
                  15,000+ Student Portal Enrollment
                </h4>
                <p className="text-[11px] text-slate-500">
                  Register with your Official University Enrollment Number.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Official Enrollment Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2022001042 or ENR2026CS0142"
                  value={studentEnr}
                  onChange={(e) => setStudentEnr(e.target.value)}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Mercer"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Student Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="student@iul.ac.in"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Batch Year</label>
                  <input
                    type="number"
                    value={studentBatch}
                    onChange={(e) => setStudentBatch(Number(e.target.value))}
                    className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200"
                  />
                </div>
              </div>

              {/* Password with Strength Meter */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={studentPassword}
                  onChange={(e) => setStudentPassword(e.target.value)}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 font-mono"
                />

                <div className="space-y-1 pt-1">
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full ${activeStudentPolicy.color} transition-all duration-300`}
                      style={{ width: `${(activeStudentPolicy.score / 5) * 100}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1 text-[9px] font-mono">
                    <span className={`px-1.5 py-0.5 rounded ${activeStudentPolicy.hasMinLen ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      8+ Chars
                    </span>
                    <span className={`px-1.5 py-0.5 rounded ${activeStudentPolicy.hasUpper ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      Uppercase
                    </span>
                    <span className={`px-1.5 py-0.5 rounded ${activeStudentPolicy.hasNum ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      Number
                    </span>
                    <span className={`px-1.5 py-0.5 rounded ${activeStudentPolicy.hasSpecial ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      Special (@#$%)
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={studentSubmitting}
                className="w-full mt-2 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 shadow-xs flex items-center justify-center gap-1.5"
              >
                <GraduationCap className="h-4 w-4" />
                <span>{studentSubmitting ? 'Registering...' : 'Enroll Student & Access Portal'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
