'use client';

import React, { useState } from 'react';
import { UserSession, RAGResponse, ToolCallRecord } from '@/types';
import {
  Bot,
  Send,
  Sparkles,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  User,
  CornerDownRight,
  Terminal,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers,
  GraduationCap,
  Bell,
  Wrench,
  Radio,
  FileCheck2,
  Copy,
  Check
} from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';
import { AIOrb3D, ThinkingWave } from '@/components/dashboard/DashboardVisuals';

interface RagAssistantProps {
  currentSession: UserSession;
}

interface MessageItem {
  type: 'user' | 'assistant';
  text: string;
  citations?: any[];
  agent?: string;
  agentId?: string;
  intent?: string;
  intentConfidence?: number;
  rbacAllowed?: boolean;
  toolCalls?: ToolCallRecord[];
  metadata?: Record<string, any>;
}

const AI_MODELS = [
  {
    id: 'claude-3.5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    badge: '🧠 Deep Reasoning',
    desc: 'Deep policy reasoning, complex circular interpretation & statutory governance.',
    pillBg: 'bg-amber-50 text-amber-800 border-amber-200'
  },
  {
    id: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    provider: 'Google',
    badge: '⚡ Ultra-Fast & OCR',
    desc: 'Ultra-fast multimodal OCR document & circular queries with sub-second latency.',
    pillBg: 'bg-sky-50 text-sky-800 border-sky-200'
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    badge: '🚀 Smart Drafting',
    desc: 'Smart drafting (approvals, notices, formal letters) and student academic tutoring.',
    pillBg: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  }
];

const getRoleAdaptiveInfo = (role: string) => {
  switch (role) {
    case 'CHANCELLOR':
    case 'PRO_CHANCELLOR':
      return {
        title: 'Macro-Governance & Strategic Audit Copilot',
        badge: 'Executive Secretariat',
        intro: 'Hon’ble Chancellor, I am your Strategic Institutional Copilot. I analyze high-level university statutes, board decrees, budget allocations, and annual audit health.',
        suggested: ['Review University 5-year strategic KPIs', 'Summarize annual NAAC accreditation audit', 'Check multi-faculty research grant allocations']
      };
    case 'VICE_CHANCELLOR':
      return {
        title: 'Executive Campus Intelligence Copilot',
        badge: 'Executive Campus Cockpit',
        intro: 'Welcome Vice-Chancellor, I am your Executive Campus Cockpit Intelligence. I provide real-time cross-departmental KPI comparisons, emergency alerts, and statutory decision support.',
        suggested: ['Compare all departmental performance scores', 'Prepare emergency weather advisory circular', 'Evaluate university-wide student retention metrics']
      };
    case 'REGISTRAR':
      return {
        title: 'Statutory Administration & Records Copilot',
        badge: 'Office of the Registrar',
        intro: 'Welcome Registrar, I am your Statutory Governance Copilot. I assist with university ordinances, Executive Council resolutions, student records, degree verifications, and regulatory compliance.',
        suggested: ['Review Executive Council statutory resolutions', 'Verify bulk student enrollment onboarding records', 'Check annual institutional compliance & affiliations']
      };
    case 'DEPUTY_REGISTRAR':
      return {
        title: 'Academic Administration & Affiliations Copilot',
        badge: 'Deputy Registrar Desk',
        intro: 'Welcome Deputy Registrar, I am your Academic Administration Copilot. I manage student enrollment verification, faculty service records, institutional circulars, and departmental clearances.',
        suggested: ['Audit pending student migration & transfer files', 'Issue official university notifications & circulars', 'Review departmental roster & staff allocations']
      };
    case 'COE':
      return {
        title: 'Exam Regulations & Scheduling Copilot',
        badge: 'Confidential Exam Vault',
        intro: 'Welcome Controller of Examinations, I am your Examination Intelligence Copilot. I assist with date sheet conflicts, moderation lock status, forensic watermarking, and marks freezing rules.',
        suggested: ['Verify End-Semester exam date sheet conflicts', 'Check question paper forensic watermark status', 'Audit moderation lock status for CS301']
      };
    case 'DSW':
      return {
        title: 'Student Welfare & Grievance Copilot',
        badge: 'Student Welfare Centre',
        intro: 'Welcome Dean of Student Welfare, I am your Welfare Copilot. I assist with anonymous grievance triage, scholarship applications, hostel issues, and student club approvals.',
        suggested: ['Review open hostel grievance tickets', 'Check UGC anti-ragging squad status', 'Track pending scholarship disbursements']
      };
    case 'PROCTOR':
      return {
        title: 'Campus Discipline & Anti-Ragging Copilot',
        badge: 'Proctorial Board Office',
        intro: 'Welcome Chief Proctor, I am your Disciplinary & Anti-Ragging Copilot. I track disciplinary summons, anonymous anti-ragging reports, gate pass permits, and campus security logs.',
        suggested: ['Inspect anonymous anti-ragging incident reports', 'Draft Proctorial hearing summons notice', 'Check hostel gate curfew violation logs']
      };
    case 'DEAN':
      return {
        title: 'Curriculum & Faculty Accreditation Copilot',
        badge: 'Faculty of Engineering',
        intro: 'Welcome Dean, I am your Academic & Accreditation Copilot. I track departmental curriculum updates, inter-HOD workload coordination, and NBA/NAAC faculty accreditation metrics.',
        suggested: ['Review B.Tech CSE syllabus revisions', 'Check departmental faculty-student ratio', 'Inspect upcoming department board meetings']
      };
    case 'HOD':
      return {
        title: 'Department Workload & Faculty Allocation Copilot',
        badge: 'Department Head',
        intro: 'Welcome Head of Department, I am your Department Operations Copilot. I assist with allocating 55+ faculty members, course scheduling, lab equipment, and student attendance alerts.',
        suggested: ['Allocate faculty workload for 6th semester', 'Generate low attendance notice for Batch 2026', 'Check lab equipment maintenance schedule']
      };
    case 'FACULTY':
      return {
        title: 'Pedagogy & Classroom Grading Copilot',
        badge: 'Faculty Academic Desk',
        intro: 'Welcome Faculty Member, I am your Pedagogical & Grading Copilot. I help draft quiz questions, format assignment notices, and track student grading rubrics.',
        suggested: ['Draft Mid-Semester DSA assignment guidelines', 'Check lab schedule conflict for Thursday', 'Formulate grading rubric for OS Project']
      };
    case 'STUDENT':
    default:
      return {
        title: 'Personal Campus Academic & Career Advisor',
        badge: 'Personal Student Advisor',
        intro: 'Hello! I am your Personal Campus Academic & Career Advisor. Ask me anything about your course timetable, exam hall tickets, grades, fee deadlines, or placement drives.',
        suggested: ['What is the attendance criteria for exams?', 'When is the next TCS campus drive?', 'How do I apply for a hostel room change?']
      };
  }
};

export const RagAssistant: React.FC<RagAssistantProps> = ({ currentSession }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('claude-3.5-sonnet');
  const [forcedAgent, setForcedAgent] = useState<string>('auto');
  const [expandedTools, setExpandedTools] = useState<Record<number, boolean>>({});
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const roleAdaptive = getRoleAdaptiveInfo(currentSession.role);

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const [conversation, setConversation] = useState<MessageItem[]>([
    {
      type: 'assistant',
      text: `${roleAdaptive.intro}\n\nPowered by Universal Multi-Model Intelligence (${selectedModel}). Ask policy questions, explore campus notices, check disciplinary regulations, or generate formal university communications.`,
      agent: roleAdaptive.title,
      agentId: 'supervisor_agent',
      intent: 'GREETING',
      intentConfidence: 1.0,
      rbacAllowed: true,
      toolCalls: [],
    },
  ]);

  const toggleTools = (idx: number) => {
    setExpandedTools((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSend = async (e?: React.FormEvent, directText?: string) => {
    if (e) e.preventDefault();
    const textToSend = directText || query;
    if (!textToSend.trim() || loading) return;

    setQuery('');
    setConversation((prev) => [...prev, { type: 'user', text: textToSend }]);
    setLoading(true);

    try {
      const payload: any = {
        query: textToSend,
        department_id: currentSession.department_id,
        selected_model: selectedModel,
      };

      if (forcedAgent !== 'auto') {
        payload.forced_agent_id = forcedAgent;
      }

      const response: RAGResponse = await fetchWithAuth(
        '/rag/query',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
        currentSession.access_token
      );

      const newMsgIndex = conversation.length + 1;
      if (response.tool_calls && response.tool_calls.length > 0) {
        setExpandedTools((prev) => ({ ...prev, [newMsgIndex]: true }));
      }

      setConversation((prev) => [
        ...prev,
        {
          type: 'assistant',
          text: response.answer,
          citations: response.citations,
          agent: response.resolved_by_agent,
          agentId: response.agent_id,
          intent: response.intent_detected,
          intentConfidence: response.intent_confidence,
          rbacAllowed: response.rbac_allowed ?? true,
          toolCalls: response.tool_calls || [],
          metadata: { ...response.metadata, model: selectedModel },
        },
      ]);
    } catch (err: any) {
      setConversation((prev) => [
        ...prev,
        {
          type: 'assistant',
          text: `Security / Service Interruption: ${err.message || 'Unable to connect to multi-agent orchestrator'}`,
          agent: 'Platform Security Guard',
          rbacAllowed: false,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const agentCatalog = [
    { id: 'auto', name: 'Auto-Routing (Supervisor Agent)', icon: Cpu, badge: 'Supervisor' },
    { id: 'academic_agent', name: 'Academic Regulations & Ordinances', icon: GraduationCap, badge: 'Academic' },
    { id: 'notice_agent', name: 'Campus Notices & Deadlines', icon: Bell, badge: 'Notice' },
    { id: 'student_agent', name: 'Student Profile & Registry', icon: User, badge: 'Student' },
    { id: 'complaint_agent', name: 'Campus Grievance & Maintenance', icon: Wrench, badge: 'Complaint' },
    { id: 'broadcast_agent', name: 'SmartBroadcast Telemetry (Admin)', icon: Radio, badge: 'Broadcast' },
  ];

  const presetQuestions = [
    {
      category: 'Academic Ordinance',
      query: 'What is the minimum attendance required for semester examinations?',
      expectedAgent: 'AcademicAgent',
    },
    {
      category: 'Notices & Deadlines',
      query: 'When is the final year major project report submission deadline and viva schedule?',
      expectedAgent: 'NoticeAgent',
    },
    {
      category: 'My Student Record',
      query: 'What is my enrollment number and batch details for my profile?',
      expectedAgent: 'StudentAgent',
    },
    {
      category: 'Campus Grievance',
      query: 'Check status of the AC unit maintenance ticket in Lab 204',
      expectedAgent: 'ComplaintAgent',
    },
    {
      category: 'Broadcast Telemetry',
      query: 'Show me the broadcast delivery rate and recipient reach telemetry',
      expectedAgent: 'BroadcastAgent',
      isAdminOnly: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded px-2 py-0.5 text-[10px] font-mono font-semibold tracking-wider uppercase text-[#7c5b2e] bg-[#f9f6f0] border border-[#c5a880]/30">
              Institutional Intelligence Core
            </span>
            <span className="rounded px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 bg-slate-100 border border-slate-200">
              {roleAdaptive.badge}
            </span>
            <span className="rounded px-2 py-0.5 text-[10px] font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200">
              Role: {currentSession.role}
            </span>
          </div>
          <h1 className="font-didot text-2xl md:text-3xl font-bold tracking-tight text-slate-950 flex items-center gap-3">
            <AIOrb3D size="md" />
            <span>{roleAdaptive.title}</span>
          </h1>
          <p className="body-small text-slate-500 mt-1">
            Role-tailored campus copilot grounded in institutional statutes, circulars, and live databases for{' '}
            <strong className="text-slate-800">{currentSession.tenant_name}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[#c5a880]/30 bg-[#fbf9f4] px-3.5 py-2 text-xs text-[#7c5b2e] shadow-2xs">
          <ShieldCheck className="h-4 w-4 text-[#9a7b4f]" />
          <span>Session: <strong className="text-slate-900 font-mono">{currentSession.institutional_id || currentSession.email}</strong></span>
        </div>
      </div>

      {/* Universal Multi-Model Selector Bar */}
      <div className="rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50 p-3.5 shadow-2xs space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-800 font-semibold font-display">
            <Cpu className="h-4 w-4 text-sky-600" />
            <span>Multi-Model AI Selector Switch:</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            Active: <strong>{AI_MODELS.find(m => m.id === selectedModel)?.name}</strong> ({AI_MODELS.find(m => m.id === selectedModel)?.provider})
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          {AI_MODELS.map((model) => {
            const isSelected = selectedModel === model.id;
            return (
              <button
                key={model.id}
                onClick={() => setSelectedModel(model.id)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-sky-400 bg-white shadow-xs ring-2 ring-sky-200'
                    : 'border-slate-200 bg-white/60 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 font-display">
                    {model.name}
                  </span>
                  <span className={`text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded border ${model.pillBg}`}>
                    {model.badge}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">
                  {model.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Agent Routing Control Bar */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2 text-xs text-slate-800 font-medium">
          <Layers className="h-4 w-4 text-[#9a7b4f]" />
          <span className="font-sans font-semibold">Specialized Knowledge Faculty:</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {agentCatalog.map((agent) => {
            const Icon = agent.icon;
            const isSelected = forcedAgent === agent.id;
            return (
              <button
                key={agent.id}
                onClick={() => setForcedAgent(agent.id)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{agent.badge}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Container */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 min-h-[550px] flex flex-col justify-between shadow-sm">
        {/* Messages Feed */}
        <div className="space-y-4 overflow-y-auto max-h-[500px] pr-2">
          {conversation.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 text-sm leading-relaxed ${
                msg.type === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.type === 'assistant' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 border border-sky-200 shadow-xs">
                  <AIOrb3D size="sm" />
                </div>
              )}

              <div
                className={`rounded-xl p-4 max-w-2xl ${
                  msg.type === 'user'
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                {/* Agent & Intent Header Bar */}
                {msg.type === 'assistant' && msg.agent && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-700 border border-sky-200">
                        {msg.agent}
                      </span>
                      {msg.intent && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600 font-mono border border-slate-200">
                          INTENT: {msg.intent} {msg.intentConfidence ? `(${Math.round(msg.intentConfidence * 100)}%)` : ''}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(msg.text, idx)}
                        title="Copy response"
                        className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 text-xs font-medium text-slate-500 hover:text-slate-800 border border-slate-200 transition-colors shadow-2xs"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            <span className="text-emerald-700 font-mono text-[10px]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3 text-slate-400" />
                            <span className="font-mono text-[10px]">Copy</span>
                          </>
                        )}
                      </button>

                      {msg.rbacAllowed === false ? (
                        <span className="flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 border border-rose-200">
                          <ShieldAlert className="h-3 w-3" /> RBAC Restricted
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
                          <ShieldCheck className="h-3 w-3" /> Audited
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Message Body */}
                <div className="whitespace-pre-wrap leading-relaxed text-sm">{msg.text}</div>

                {/* Tool Invocation Trace Drawer */}
                {msg.toolCalls && msg.toolCalls.length > 0 && (
                  <div className="mt-3.5 pt-3 border-t border-slate-200">
                    <button
                      onClick={() => toggleTools(idx)}
                      className="flex items-center justify-between w-full rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 transition-colors border border-slate-200"
                    >
                      <span className="flex items-center gap-1.5 text-sky-700">
                        <Terminal className="h-3.5 w-3.5" />
                        <span>Tool Invocation Audit Trail ({msg.toolCalls.length})</span>
                      </span>
                      {expandedTools[idx] ? (
                        <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </button>

                    {expandedTools[idx] && (
                      <div className="mt-2 space-y-2">
                        {msg.toolCalls.map((tc, tIdx) => (
                          <div
                            key={tIdx}
                            className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs space-y-1.5 font-mono"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sky-700 font-semibold">{tc.tool_name}()</span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  tc.status === 'SUCCESS'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                {tc.status}
                              </span>
                            </div>

                            <p className="text-slate-500 font-sans text-xs">{tc.summary}</p>

                            <div className="text-[11px] text-slate-400 truncate">
                              inputs: {JSON.stringify(tc.tool_input)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Grounded Citations Panel */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-3.5 pt-3 border-t border-slate-200 space-y-2">
                    <div className="text-xs font-medium text-slate-500 flex items-center gap-1">
                      <BookOpen className="h-3 w-3 text-sky-600" /> Grounded Citations
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {msg.citations.map((cite: any, cIdx: number) => (
                        <div
                          key={cIdx}
                          className="rounded-lg bg-slate-50 p-2.5 border border-slate-200 text-xs text-slate-600"
                        >
                          <div className="flex items-center justify-between text-slate-500 mb-1">
                            <span className="font-semibold text-sky-700">{cite.document_title}</span>
                            <span className="rounded bg-sky-50 px-1.5 py-0.2 text-[10px] text-sky-600 font-mono border border-sky-200">
                              Match: {Math.round(cite.similarity * 100)}%
                            </span>
                          </div>
                          <p className="text-slate-500">{cite.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {msg.type === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 border border-slate-200 text-slate-600">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 text-xs justify-start">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 border border-sky-200 shadow-xs">
                <AIOrb3D size="sm" />
              </div>
              <div className="rounded-xl p-3.5 bg-slate-50 border border-slate-200 text-slate-700 shadow-xs">
                <ThinkingWave label="ASTRA Multi-Agent Orchestrator reasoning & querying..." />
              </div>
            </div>
          )}
        </div>

        {/* Suggested Quick Prompts & Input Box */}
        <div className="pt-4 border-t border-slate-100 mt-4 space-y-3">
          <div className="space-y-1.5">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <CornerDownRight className="h-3 w-3 text-sky-500" /> Suggested Queries:
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              {presetQuestions.map((pq, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(undefined, pq.query)}
                  className={`shrink-0 rounded-md border px-2.5 py-1 transition-colors flex items-center gap-1.5 ${
                    pq.isAdminOnly
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:border-indigo-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  <span className="text-[11px] font-semibold text-slate-400 font-mono">[{pq.category}]</span>
                  <span>{pq.query}</span>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={(e) => handleSend(e)} className="relative flex items-center">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Ask ASTRA anything about ${currentSession.tenant_name}...`}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-4 pr-12 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-md bg-sky-600 text-white hover:bg-sky-500 transition-colors disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
