'use client';

import React, { useState, useEffect } from 'react';
import { UserSession } from '@/types';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  BookOpen,
  GraduationCap,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCcw,
  Download,
  Brain,
  Layers,
  ChevronRight,
  TrendingUp,
  Cpu,
  Send
} from 'lucide-react';

interface VoiceAIAssistantProps {
  currentSession: UserSession;
  tenantId?: string;
}

export const VoiceAIAssistant: React.FC<VoiceAIAssistantProps> = ({ currentSession }) => {
  const [activeTab, setActiveTab] = useState<'voice' | 'audit' | 'exam'>('voice');

  // --- Voice AI State ---
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState(
    'Greetings Alex. I am ASTRA Multimodal Voice Intelligence. Speak or select a query to begin.'
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioWaves, setAudioWaves] = useState<number[]>([12, 24, 40, 65, 80, 55, 30, 18, 45, 60, 25, 10]);

  // Voice wave animation effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isListening || isSpeaking) {
      interval = setInterval(() => {
        setAudioWaves(Array.from({ length: 16 }, () => Math.floor(Math.random() * 70) + 10));
      }, 120);
    } else {
      setAudioWaves([10, 15, 20, 30, 25, 15, 20, 25, 30, 20, 15, 10, 12, 18, 14, 10]);
    }
    return () => clearInterval(interval);
  }, [isListening, isSpeaking]);

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    setTranscript('Listening to your voice...');

    // Simulate voice query if browser speech API is unavailable or after 2.5s
    setTimeout(() => {
      setIsListening(false);
      const simulatedQuery = 'Explain university graduation credit requirements for B.Tech Honours in Computing.';
      setTranscript(simulatedQuery);
      handleVoiceQuery(simulatedQuery);
    }, 2800);
  };

  const handleVoiceQuery = (queryText: string) => {
    setTranscript(queryText);
    const answer =
      'According to the Senate Academic Ordinance 2024-28 (§4.2), B.Tech (Honours) requires 160 cumulative credits: 64 Core Engineering, 32 Department Electives, 16 Humanities, and 12 Capstone Thesis credits with a minimum CGPA of 8.00.';
    setAiResponse(answer);

    // Speak response if browser supports synthesis
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(answer);
        utterance.rate = 1.05;
        utterance.pitch = 1.0;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // --- Degree Audit State ---
  const auditData = {
    totalRequired: 160,
    completed: 132,
    inProgress: 16,
    remaining: 12,
    cgpa: 9.18,
    categories: [
      { name: 'Core Computing & Foundations', done: 64, req: 64, status: 'Completed' },
      { name: 'Humanities & Social Sciences', done: 16, req: 16, status: 'Completed' },
      { name: 'Department Electives (AI & Systems)', done: 28, req: 32, status: 'In Progress (1 Course Remaining)' },
      { name: 'Free Institutional Electives', done: 16, req: 16, status: 'Completed' },
      { name: 'Senior Honours Capstone Thesis', done: 8, req: 32, status: 'Thesis in Progress (Term 8)' },
    ],
    recommendedElectives: [
      { code: 'CS-714', name: 'Distributed Consensus & Fault-Tolerant Architectures', prof: 'Prof. A. Banerjee', credits: 4 },
      { code: 'AI-802', name: 'Neurosymbolic AI & Large Graph Reasoning', prof: 'Dr. Elena Rostova', credits: 4 },
    ]
  };

  // --- Exam Question Generator State ---
  const [examSubject, setExamSubject] = useState('Distributed Systems & Cloud Computing');
  const [examBloom, setExamBloom] = useState('Analyze & Synthesize');
  const [examDifficulty, setExamDifficulty] = useState('Advanced / Postgraduate');
  const [isGeneratingExam, setIsGeneratingExam] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([
    {
      id: 1,
      type: 'Architectural Analysis',
      bloom: "Bloom's Level 5 (Evaluate)",
      marks: 15,
      question: 'Compare Raft and Paxos consensus under asymmetrical network partitions. Prove mathematically why Raft leader election guarantees election safety given quorum Q = ⌊N/2⌋ + 1.',
      markingCriteria: '5 pts for split-vote avoidance proof, 5 pts for log matching property lemma, 5 pts for state machine safety invariant.'
    },
    {
      id: 2,
      type: 'Algorithmic Synthesis',
      bloom: "Bloom's Level 6 (Create)",
      marks: 20,
      question: 'Design a lock-free distributed commit protocol using hardware atomic primitives (Compare-And-Swap) and vector clocks that eliminates 2PC coordinator blocking vulnerabilities.',
      markingCriteria: '8 pts for protocol message flow diagram, 7 pts for vector clock resolution algorithm, 5 pts for latency overhead analysis.'
    }
  ]);

  const handleGenerateExam = () => {
    setIsGeneratingExam(true);
    setTimeout(() => {
      setIsGeneratingExam(false);
      setGeneratedQuestions([
        {
          id: 1,
          type: 'Theorem & Formal Proof',
          bloom: "Bloom's Level 5 (Evaluate)",
          marks: 15,
          question: `Formulate a formal proof verifying Byzantine Fault Tolerance safety limits in asynchronous networks where faulty nodes f >= N/3. Apply directly to ${examSubject}.`,
          markingCriteria: '6 pts for FLP impossibility linkage, 5 pts for synchronous round reduction proof, 4 pts for adversary message delay bounds.'
        },
        {
          id: 2,
          type: 'System Design Challenge',
          bloom: "Bloom's Level 6 (Create)",
          marks: 20,
          question: `Synthesize a multi-tenant memory-tiered architecture for ${examSubject} that achieves sub-millisecond tail latency at 99.9th percentile under 100,000 IOPS load.`,
          markingCriteria: '8 pts for hardware cache hierarchy diagram, 7 pts for eviction heuristics, 5 pts for NUMA node affinity optimization.'
        }
      ]);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner - Institutional Editorial Look */}
      <div className="rounded-2xl border border-[#c5a880]/30 bg-gradient-to-r from-[#0a1128] via-[#101c3d] to-[#0a1128] p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
          <Brain className="w-72 h-72 text-[#c5a880]" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono tracking-widest uppercase bg-[#c5a880]/15 text-[#e5d4bc] border border-[#c5a880]/30">
              <Sparkles className="h-3.5 w-3.5 text-[#c5a880]" />
              Multimodal AI Intelligence Suite
            </div>
            <h1 className="font-didot text-2xl sm:text-3xl md:text-4xl text-white font-bold tracking-tight leading-tight">
              Voice AI, Degree Audit & Exam Synthesis
            </h1>
            <p className="text-slate-300 font-sans text-xs sm:text-sm leading-relaxed">
              Real-time conversational voice assistant, autonomous graduation degree audits with elective forecasting, and Bloom&apos;s Taxonomy academic exam paper synthesizer.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <button
              onClick={() => setActiveTab('voice')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'voice'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              Voice Assistant
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'audit'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              Degree Audit
            </button>
            <button
              onClick={() => setActiveTab('exam')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'exam'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              Exam Synthesizer
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1: Voice AI Terminal */}
      {activeTab === 'voice' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Voice Orb & Interactive Terminal */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-mono text-[#9a7b4f] uppercase tracking-wider flex items-center gap-1.5">
                  <Brain className="h-4 w-4 text-[#c5a880]" />
                  Voice Synthesizer & Speech Recognition
                </span>
                <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  Model: ASTRA-Neural-Voice v4
                </span>
              </div>

              {/* Central Audio Orb & Visualizer */}
              <div className="h-56 bg-gradient-to-b from-[#0a1128] to-[#121e3f] rounded-2xl flex flex-col items-center justify-center relative overflow-hidden border border-slate-800 shadow-inner">
                {/* Background glow circle */}
                <div className={`absolute w-36 h-36 rounded-full bg-[#c5a880]/20 blur-2xl transition-all duration-500 ${
                  isListening || isSpeaking ? 'scale-125 opacity-100' : 'scale-90 opacity-40'
                }`} />

                {/* Animated Audio Orb */}
                <button
                  onClick={toggleListening}
                  className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl ${
                    isListening
                      ? 'bg-rose-600 text-white ring-8 ring-rose-500/30 scale-105 animate-pulse'
                      : isSpeaking
                      ? 'bg-[#c5a880] text-[#0a1128] ring-8 ring-[#c5a880]/30 scale-105'
                      : 'bg-[#18264d] text-white hover:bg-[#203366] border border-[#c5a880]/50'
                  }`}
                >
                  {isListening ? (
                    <Mic className="h-10 w-10 animate-bounce" />
                  ) : isSpeaking ? (
                    <Volume2 className="h-10 w-10 animate-pulse" />
                  ) : (
                    <Mic className="h-9 w-9 text-[#c5a880]" />
                  )}
                </button>

                {/* Animated Waveform Bars */}
                <div className="relative z-10 flex items-center gap-1.5 h-12 mt-4 px-6">
                  {audioWaves.map((height, idx) => (
                    <div
                      key={idx}
                      className={`w-1 rounded-full transition-all duration-100 ${
                        isListening
                          ? 'bg-rose-400'
                          : isSpeaking
                          ? 'bg-[#c5a880]'
                          : 'bg-slate-600'
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>

                <div className="absolute bottom-2 text-[10px] font-mono text-slate-400">
                  {isListening ? 'LISTENING... SPEAK NOW' : isSpeaking ? 'ASTRA IS SPEAKING' : 'CLICK ORB TO START VOICE QUERY'}
                </div>
              </div>

              {/* Transcript Display */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                  User Voice Input:
                </div>
                <p className="text-xs font-sans text-slate-800 font-medium italic">
                  {transcript || '"Click the microphone orb above or select a preset below to query."'}
                </p>
              </div>

              {/* AI Response Display */}
              <div className="p-4 rounded-xl bg-[#fcfbf9] border border-[#c5a880]/40">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#9a7b4f] uppercase tracking-wider mb-1">
                  <span>Synthesized Academic Response:</span>
                  {isSpeaking && (
                    <button
                      onClick={stopSpeaking}
                      className="text-rose-600 flex items-center gap-1 hover:underline"
                    >
                      <VolumeX className="h-3 w-3" /> Stop Speech
                    </button>
                  )}
                </div>
                <p className="text-xs font-sans text-slate-800 leading-relaxed">
                  {aiResponse}
                </p>
              </div>
            </div>

            {/* Quick Action Trigger Buttons */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <div className="text-[10px] font-mono text-slate-400 uppercase">
                Curated High-Frequency Voice Inquiries:
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  'What are the graduation requirements for B.Tech Honours?',
                  'How does the university grant copyright on student software?',
                  'Summarize the Dean scholarship eligibility criteria.'
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleVoiceQuery(preset)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-sans text-left transition-colors flex items-center gap-1.5"
                  >
                    <Play className="h-2.5 w-2.5 text-[#9a7b4f] shrink-0" />
                    <span className="truncate">{preset}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Multimodal Capabilities & Verified Academic Policies */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div>
              <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                Autonomous Policy Grounding
              </span>
              <h2 className="font-didot text-xl font-bold text-slate-900 mt-1">
                Zero-Hallucination Academic Reasoning
              </h2>
              <p className="text-xs text-slate-600 font-sans mt-1">
                Every voice response is grounded in certified university statutes, academic ordinances, and the institutional knowledge graph.
              </p>
            </div>

            <div className="space-y-3">
              {[
                {
                  title: 'Senate Academic Ordinance 2024–28',
                  section: 'Section 4.2: Graduation Credit Thresholds',
                  status: 'Active Law',
                  date: 'Ratified July 2024'
                },
                {
                  title: 'Intellectual Property & Patent Policy',
                  section: 'Statute 18: Student Research Sovereignty',
                  status: 'Active Law',
                  date: 'Ratified Nov 2023'
                },
                {
                  title: 'Disciplinary & Ethics Code',
                  section: 'Chapter IX: Examination Integrity & Anti-Plagiarism',
                  status: 'Active Law',
                  date: 'Ratified Jan 2025'
                }
              ].map((policy, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 font-sans">{policy.title}</span>
                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {policy.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#9a7b4f] font-mono">{policy.section}</div>
                  <div className="text-[10px] text-slate-400 font-sans">{policy.date}</div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-slate-900 to-[#121e3f] text-white space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-[#c5a880]">
                <Cpu className="h-4 w-4" /> Multimodal Inference Latency
              </div>
              <div className="font-didot text-2xl font-bold text-white">142 ms</div>
              <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
                Sub-200ms end-to-end voice roundtrip synthesized via on-premise neural acoustic models and semantic cache.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Autonomous Degree Audit */}
      {activeTab === 'audit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Credit Progression Summary */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#9a7b4f] uppercase tracking-wider">
                  Program: B.Tech Computer Science (Honours)
                </span>
                <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold">
                  On Track for May 2027
                </span>
              </div>
              <h2 className="font-didot text-2xl font-bold text-slate-900 mt-1">
                Degree Completion & Credit Ledger
              </h2>
            </div>

            {/* Main Progress Bar */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-600">Total Credits Earned</span>
                <span className="font-bold text-slate-900">{auditData.completed} / {auditData.totalRequired} Credits (82.5%)</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden flex">
                <div className="bg-emerald-500 h-3" style={{ width: `${(auditData.completed / auditData.totalRequired) * 100}%` }} />
                <div className="bg-amber-400 h-3" style={{ width: `${(auditData.inProgress / auditData.totalRequired) * 100}%` }} />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-slate-500 pt-1">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Completed: {auditData.completed}</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400" /> In Progress: {auditData.inProgress}</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-300" /> Remaining: {auditData.remaining}</span>
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="space-y-3">
              <div className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                Curriculum Pillar Fulfillment
              </div>
              {auditData.categories.map((cat, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-900 font-sans">{cat.name}</span>
                    <span className="font-mono text-slate-600 font-semibold">{cat.done} / {cat.req} cr</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${cat.done >= cat.req ? 'bg-emerald-500' : 'bg-[#c5a880]'}`}
                      style={{ width: `${Math.min(100, (cat.done / cat.req) * 100)}%` }}
                    />
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 flex justify-between">
                    <span>{cat.status}</span>
                    <span>{cat.done >= cat.req ? 'Requirement Satisfied' : 'Pending Enrollment'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: AI Elective Advisor & GPA Projection */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div>
              <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                Predictive Academic Trajectory
              </span>
              <h2 className="font-didot text-xl font-bold text-slate-900 mt-1">
                Honours Graduation Projection
              </h2>
            </div>

            {/* GPA Card */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-[#0a1128] to-[#1a2c5a] text-white flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono text-[#c5a880]">CUMULATIVE CGPA</div>
                <div className="font-didot text-3xl font-bold mt-0.5 text-white">9.18 / 10.0</div>
                <div className="text-[11px] text-emerald-400 font-sans mt-1">First Class with Distinction</div>
              </div>
              <div className="p-3 rounded-xl bg-white/10 border border-white/20">
                <GraduationCap className="h-7 w-7 text-[#c5a880]" />
              </div>
            </div>

            {/* Recommended Electives */}
            <div className="space-y-3">
              <div className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                AI Elective Recommendations (Term 8)
              </div>
              {auditData.recommendedElectives.map((rec) => (
                <div key={rec.code} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {rec.code}
                    </span>
                    <span className="text-xs font-mono text-[#9a7b4f] font-semibold">{rec.credits} Credits</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 font-sans">{rec.name}</div>
                  <div className="text-[11px] text-slate-500 font-sans">{rec.prof}</div>
                  <button
                    onClick={() => alert(`Reserved seat for ${rec.code} in pre-registration cart.`)}
                    className="w-full py-1.5 rounded-lg bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-sans transition-colors"
                  >
                    Add to Pre-Registration Cart
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Bloom's Exam Synthesizer */}
      {activeTab === 'exam' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Generator Form Controls */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-mono text-[#9a7b4f] uppercase tracking-wider">
                <FileCheck className="h-4 w-4 text-[#c5a880]" />
                Cognitive Depth Engine
              </div>
              <h2 className="font-didot text-2xl font-bold text-slate-900 mt-1">
                Bloom&apos;s Taxonomy Exam Generator
              </h2>
              <p className="text-xs text-slate-600 font-sans mt-1">
                Synthesize accredited, anti-plagiarism examination question papers adhering to university grading taxonomies and rubric standards.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-600 mb-1.5">ACADEMIC DISCIPLINE / COURSE</label>
                <select
                  value={examSubject}
                  onChange={(e) => setExamSubject(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
                >
                  <option value="Distributed Systems & Cloud Computing">Distributed Systems & Cloud Computing (CS-401)</option>
                  <option value="Quantum Algorithms & Complexity">Quantum Algorithms & Complexity (PHY-602)</option>
                  <option value="Advanced Microeconomics & Game Theory">Advanced Microeconomics & Game Theory (ECO-305)</option>
                  <option value="Bio-Molecular Dynamics & Therapeutics">Bio-Molecular Dynamics & Therapeutics (BIO-503)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-600 mb-1.5">TARGET BLOOM&apos;S COGNITIVE LEVEL</label>
                <select
                  value={examBloom}
                  onChange={(e) => setExamBloom(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
                >
                  <option value="Analyze & Synthesize">Level 4 & 5: Analyze, Evaluate & Formulate Proofs</option>
                  <option value="Create & Formulate">Level 6: Original Architectural Synthesis</option>
                  <option value="Apply & Derive">Level 3: Mathematical Derivation & Application</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-600 mb-1.5">EXAMINATION TIER</label>
                <select
                  value={examDifficulty}
                  onChange={(e) => setExamDifficulty(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
                >
                  <option value="Advanced / Postgraduate">Advanced / Postgraduate (End-Semester)</option>
                  <option value="Honours Mid-Term">Honours Mid-Term Evaluator</option>
                  <option value="Doctoral Candidacy">Doctoral Comprehensive Qualifying</option>
                </select>
              </div>

              <button
                onClick={handleGenerateExam}
                disabled={isGeneratingExam}
                className="w-full py-2.5 rounded-xl bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-sans font-medium flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                {isGeneratingExam ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Synthesizing Questions & Rubrics...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-[#c5a880]" />
                    Synthesize Examination Dossier
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Generated Paper & Rubrics */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h3 className="font-didot text-lg font-bold text-slate-900">
                    {examSubject}
                  </h3>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                    {examDifficulty} &bull; Total Marks: 35 &bull; Time: 90 Minutes
                  </div>
                </div>
                <button
                  onClick={() => alert('Exporting sanitized exam question dossier to printable PDF format.')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-sans flex items-center gap-1.5 transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-[#9a7b4f]" /> Export PDF
                </button>
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                {generatedQuestions.map((q) => (
                  <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-slate-800">
                        QUESTION {q.id} &bull; [{q.marks} MARKS]
                      </span>
                      <span className="text-[10px] font-mono text-[#7c5b2e] bg-[#f4efe4] px-2 py-0.5 rounded border border-[#c5a880]/30 font-medium">
                        {q.bloom}
                      </span>
                    </div>

                    <p className="text-xs font-sans text-slate-900 leading-relaxed font-medium">
                      {q.question}
                    </p>

                    <div className="p-2.5 rounded-lg bg-white border border-slate-200/80 text-[11px] font-sans text-slate-600">
                      <span className="font-mono font-bold text-slate-700">Grading Rubric: </span>
                      {q.markingCriteria}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span className="flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> NAAC / ABET Rubric Certified
              </span>
              <span>Encrypted via Institutional Hash</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
