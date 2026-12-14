'use client';

import React, { useState, useEffect } from 'react';
import {
  Notice,
  UserSession,
  BroadcastPreviewData,
  BroadcastJob,
  BroadcastRecipientLog,
  BroadcastAnalytics,
  AcademicStructureMeta,
  AudienceResolutionResult,
  AudienceSegment,
  RecipientSample
} from '@/types';
import {
  Radio,
  Users,
  Send,
  Sparkles,
  Mail,
  MessageSquare,
  Globe,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  History,
  BarChart3,
  RefreshCw,
  Filter,
  Check,
  ExternalLink,
  ChevronRight,
  Eye,
  AlertTriangle,
  X,
  Bookmark,
  SendHorizontal,
  Layers,
  Search,
  BookOpen,
  GraduationCap,
  Smartphone,
  CheckCheck,
} from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';

interface SmartBroadcastStudioProps {
  notices: Notice[];
  currentSession: UserSession;
}

export const SmartBroadcastStudio: React.FC<SmartBroadcastStudioProps> = ({ notices, currentSession }) => {
  const [activeMainTab, setActiveMainTab] = useState<'composer' | 'history'>('composer');

  // Selected Notice
  const [selectedNoticeId, setSelectedNoticeId] = useState<string>(notices[0]?.id || '');
  const selectedNotice = notices.find((n) => n.id === selectedNoticeId) || notices[0];

  // Academic Structure & Cascading Metadata
  const [academicMeta, setAcademicMeta] = useState<AcademicStructureMeta | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(false);

  // Audience Builder State
  const [audienceMode, setAudienceMode] = useState<'prompt' | 'cascading' | 'presets'>('prompt');
  const [naturalPrompt, setNaturalPrompt] = useState<string>(
    'Send an announcement about the DSA internal examination to third year CSE AI & ML students in Section A DSAI group.'
  );

  // Cascading Filter Values
  const [targetRole, setTargetRole] = useState<string>('STUDENT');
  const [targetDept, setTargetDept] = useState<string>('CSE');
  const [targetProgramme, setTargetProgramme] = useState<string>('BTECH_CSE');
  const [targetSpecialization, setTargetSpecialization] = useState<string>('AI_ML');
  const [targetYear, setTargetYear] = useState<string>('3');
  const [targetSemester, setTargetSemester] = useState<string>('6');
  const [targetBatch, setTargetBatch] = useState<string>('2023-2027');
  const [targetSection, setTargetSection] = useState<string>('A');
  const [targetGroup, setTargetGroup] = useState<string>('DSAI');
  const [targetCourse, setTargetCourse] = useState<string>('CS301');

  // Audience Resolution Telemetry
  const [audienceResolution, setAudienceResolution] = useState<AudienceResolutionResult | null>(null);
  const [resolvingAudience, setResolvingAudience] = useState<boolean>(false);
  const [showRecipientsModal, setShowRecipientsModal] = useState<boolean>(false);

  // Saved Segments
  const [savedSegments, setSavedSegments] = useState<AudienceSegment[]>([]);
  const [showSaveSegmentModal, setShowSaveSegmentModal] = useState<boolean>(false);
  const [newSegmentName, setNewSegmentName] = useState<string>('');
  const [newSegmentDesc, setNewSegmentDesc] = useState<string>('');

  // AI Email Composer
  const [emailTone, setEmailTone] = useState<string>('Academic');
  const [customSubject, setCustomSubject] = useState<string>('');
  const [customTextBody, setCustomTextBody] = useState<string>('');
  const [customHtmlBody, setCustomHtmlBody] = useState<string>('');
  const [generatingAIEmail, setGeneratingAIEmail] = useState<boolean>(false);
  const [recommendation, setRecommendation] = useState<{ confidence: string; reason: string } | null>(null);
  const [recommending, setRecommending] = useState<boolean>(false);

  // Test Email
  const [sendingTestEmail, setSendingTestEmail] = useState<boolean>(false);
  const [testEmailResult, setTestEmailResult] = useState<string | null>(null);

  // 3W Preview & Dispatch
  const [previewData, setPreviewData] = useState<BroadcastPreviewData | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [activePreviewChannel, setActivePreviewChannel] = useState<'EMAIL' | 'WHATSAPP' | 'PORTAL'>('EMAIL');
  const [selectedChannels, setSelectedChannels] = useState<string[]>(['EMAIL', 'WHATSAPP', 'PORTAL']);
  const [dispatchSuccess, setDispatchSuccess] = useState<BroadcastJob | null>(null);

  // Ledger & Analytics
  const [historyJobs, setHistoryJobs] = useState<BroadcastJob[]>([]);
  const [analytics, setAnalytics] = useState<BroadcastAnalytics | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [inspectingJob, setInspectingJob] = useState<BroadcastJob | null>(null);
  const [recipientLogs, setRecipientLogs] = useState<BroadcastRecipientLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  // Initial Load: Metadata and Segments
  useEffect(() => {
    const fetchMetadataAndSegments = async () => {
      setLoadingMeta(true);
      try {
        const [metaData, segData] = await Promise.all([
          fetchWithAuth('/broadcasts/audience/metadata', {}, currentSession.access_token),
          fetchWithAuth('/broadcasts/audience/segments', {}, currentSession.access_token)
        ]);
        setAcademicMeta(metaData);
        setSavedSegments(segData);
      } catch (err) {
        console.warn('Metadata fetch fallback', err);
      } finally {
        setLoadingMeta(false);
      }
    };
    fetchMetadataAndSegments();
  }, [currentSession]);

  // Load History
  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const [historyData, analyticsData] = await Promise.all([
        fetchWithAuth('/broadcasts/history?limit=25', {}, currentSession.access_token),
        fetchWithAuth('/broadcasts/analytics/summary', {}, currentSession.access_token)
      ]);
      setHistoryJobs(historyData);
      setAnalytics(analyticsData);
    } catch (err) {
      console.error('Failed to load broadcast history', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (activeMainTab === 'history') {
      loadHistory();
    }
  }, [activeMainTab, currentSession]);

  // Auto-resolve audience on mount
  useEffect(() => {
    handleResolveAudience();
  }, [currentSession]);

  // Handle Real-Time Audience Resolution
  const handleResolveAudience = async (customFilterPayload?: any) => {
    setResolvingAudience(true);
    try {
      let body: any = {};
      if (customFilterPayload) {
        body = customFilterPayload;
      } else if (audienceMode === 'prompt') {
        body = { natural_language_prompt: naturalPrompt };
      } else {
        body = {
          roles: targetRole ? [targetRole] : undefined,
          department_codes: targetDept ? [targetDept] : undefined,
          programme_codes: targetProgramme ? [targetProgramme] : undefined,
          specialization_codes: targetSpecialization ? [targetSpecialization] : undefined,
          years: targetYear ? [parseInt(targetYear)] : undefined,
          semesters: targetSemester ? [parseInt(targetSemester)] : undefined,
          batches: targetBatch ? [targetBatch] : undefined,
          sections: targetSection ? [targetSection] : undefined,
          groups: targetGroup ? [targetGroup] : undefined,
          course_codes: targetCourse ? [targetCourse] : undefined
        };
      }

      const res: AudienceResolutionResult = await fetchWithAuth(
        '/broadcasts/audience/resolve',
        {
          method: 'POST',
          body: JSON.stringify(body)
        },
        currentSession.access_token
      );
      setAudienceResolution(res);

      // If natural prompt was used, synchronize dropdowns
      if (res.parsed_filter) {
        if (res.parsed_filter.department_code) setTargetDept(res.parsed_filter.department_code);
        if (res.parsed_filter.programme_code) setTargetProgramme(res.parsed_filter.programme_code);
        if (res.parsed_filter.specialization_code) setTargetSpecialization(res.parsed_filter.specialization_code);
        if (res.parsed_filter.year) setTargetYear(String(res.parsed_filter.year));
        if (res.parsed_filter.semester) setTargetSemester(String(res.parsed_filter.semester));
        if (res.parsed_filter.section) setTargetSection(res.parsed_filter.section);
        if (res.parsed_filter.group) setTargetGroup(res.parsed_filter.group);
      }
    } catch (err: any) {
      console.error('Audience resolution failed', err);
    } finally {
      setResolvingAudience(false);
    }
  };

  // Smart Audience Recommendation from Notice Content
  const handleRecommendAudience = async () => {
    if (!selectedNotice) return;
    setRecommending(true);
    try {
      const res = await fetchWithAuth(
        `/broadcasts/ai/recommend-audience/${selectedNotice.id}`,
        { method: 'POST' },
        currentSession.access_token
      );
      setRecommendation(res);
      if (res.recommended_filter) {
        handleResolveAudience(res.recommended_filter);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to recommend audience');
    } finally {
      setRecommending(false);
    }
  };

  // AI Grounded Email Generation
  const handleGenerateAIEmail = async () => {
    if (!selectedNotice) return;
    setGeneratingAIEmail(true);
    try {
      const res = await fetchWithAuth(
        '/broadcasts/ai/generate-email',
        {
          method: 'POST',
          body: JSON.stringify({
            notice_id: selectedNotice.id,
            tone: emailTone
          })
        },
        currentSession.access_token
      );
      setCustomSubject(res.subject);
      setCustomTextBody(res.text);
      setCustomHtmlBody(res.html);
    } catch (err: any) {
      alert(err.message || 'AI Email generation failed');
    } finally {
      setGeneratingAIEmail(false);
    }
  };

  // Send Verified Test Email
  const handleSendTestEmail = async () => {
    if (!selectedNotice) return;
    setSendingTestEmail(true);
    setTestEmailResult(null);
    try {
      const payload: any = {
        notice_id: selectedNotice.id
      };
      if (customSubject || customTextBody || customHtmlBody) {
        payload.custom_content = {
          EMAIL: {
            subject: customSubject,
            text: customTextBody,
            html: customHtmlBody
          }
        };
      }
      const res = await fetchWithAuth(
        '/broadcasts/test-email',
        {
          method: 'POST',
          body: JSON.stringify(payload)
        },
        currentSession.access_token
      );
      setTestEmailResult(`Test email dispatched successfully to ${res.recipient} (${res.provider})`);
    } catch (err: any) {
      setTestEmailResult(`Failed: ${err.message || 'Rate limit or connection error'}`);
    } finally {
      setSendingTestEmail(false);
    }
  };

  // Save Dynamic Audience Segment
  const handleSaveSegment = async () => {
    if (!newSegmentName) return;
    try {
      const filterRules = audienceResolution?.parsed_filter || {
        department_codes: [targetDept],
        programme_codes: [targetProgramme],
        years: [parseInt(targetYear)],
        groups: [targetGroup]
      };
      const seg: AudienceSegment = await fetchWithAuth(
        '/broadcasts/audience/segments',
        {
          method: 'POST',
          body: JSON.stringify({
            name: newSegmentName,
            description: newSegmentDesc,
            filter_rules: filterRules
          })
        },
        currentSession.access_token
      );
      setSavedSegments([seg, ...savedSegments]);
      setShowSaveSegmentModal(false);
      setNewSegmentName('');
      setNewSegmentDesc('');
      alert(`Segment "${seg.name}" saved successfully.`);
    } catch (err: any) {
      alert(err.message || 'Failed to save audience segment');
    }
  };

  // Load Saved Segment
  const handleLoadSegment = (seg: AudienceSegment) => {
    handleResolveAudience(seg.filter_rules);
  };

  // Compute 3W Preview
  const handleCompute3W = async () => {
    if (!selectedNotice) return;
    setLoadingPreview(true);
    setDispatchSuccess(null);

    const activeFilter = audienceResolution?.parsed_filter || {
      department_codes: [targetDept],
      programme_codes: [targetProgramme],
      years: [parseInt(targetYear)],
      groups: [targetGroup]
    };

    try {
      const data: BroadcastPreviewData = await fetchWithAuth(
        '/broadcasts/preview',
        {
          method: 'POST',
          body: JSON.stringify({
            notice_id: selectedNotice.id,
            target_filter: activeFilter,
            channels: selectedChannels.length > 0 ? selectedChannels : undefined,
            email_tone: emailTone
          })
        },
        currentSession.access_token
      );
      setPreviewData(data);
      if (data.channel_previews?.EMAIL) {
        setCustomSubject(data.channel_previews.EMAIL.subject);
        setCustomTextBody(data.channel_previews.EMAIL.text);
        setCustomHtmlBody(data.channel_previews.EMAIL.html);
      }
      if (data.recommended_channels.length > 0) {
        setSelectedChannels(data.recommended_channels);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to compute 3W preview');
    } finally {
      setLoadingPreview(false);
    }
  };

  // Execute Real Broadcast Dispatch
  const handleExecuteBroadcast = async () => {
    if (!selectedNotice) return;
    setExecuting(true);
    try {
      const activeFilter = audienceResolution?.parsed_filter || {
        department_codes: [targetDept],
        programme_codes: [targetProgramme],
        years: [parseInt(targetYear)],
        groups: [targetGroup]
      };

      const customContentPayload: any = {};
      if (customSubject || customTextBody || customHtmlBody) {
        customContentPayload.EMAIL = {
          subject: customSubject,
          text: customTextBody,
          html: customHtmlBody
        };
      }

      const job: BroadcastJob = await fetchWithAuth(
        '/broadcasts/execute',
        {
          method: 'POST',
          body: JSON.stringify({
            notice_id: selectedNotice.id,
            channels: selectedChannels,
            target_filter: activeFilter,
            custom_content: Object.keys(customContentPayload).length > 0 ? customContentPayload : undefined
          })
        },
        currentSession.access_token
      );
      setDispatchSuccess(job);
    } catch (err: any) {
      alert(err.message || 'Broadcast execution failed');
    } finally {
      setExecuting(false);
    }
  };

  const handleInspectLogs = async (job: BroadcastJob) => {
    setInspectingJob(job);
    setLoadingLogs(true);
    try {
      const logs = await fetchWithAuth(
        `/broadcasts/${job.id}/recipients?limit=50`,
        {},
        currentSession.access_token
      );
      setRecipientLogs(logs);
    } catch (err) {
      console.error('Failed to load recipient logs', err);
    } finally {
      setLoadingLogs(false);
    }
  };

  const toggleChannel = (channel: string) => {
    if (selectedChannels.includes(channel)) {
      if (selectedChannels.length > 1) {
        setSelectedChannels(selectedChannels.filter((c) => c !== channel));
      }
    } else {
      setSelectedChannels([...selectedChannels, channel]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded px-2 py-0.5 text-[10px] font-mono font-semibold tracking-wider uppercase text-[#7c5b2e] bg-[#f9f6f0] border border-[#c5a880]/30">
              Production Email & Audience Automation
            </span>
            <span className="rounded px-2 py-0.5 text-[10px] font-mono font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Email Provider Active
            </span>
          </div>
          <h1 className="font-didot text-2xl md:text-3xl font-bold tracking-tight text-slate-950 flex items-center gap-2.5">
            <Radio className="h-6 w-6 text-[#9a7b4f]" />
            <span>Smart University Audience Engine & Dispatch</span>
          </h1>
          <p className="body-small text-slate-500 mt-1">
            Multi-dimensional university demographic filtering, grounded AI email composition, and verified delivery tracking for <span className="text-slate-800 font-semibold">{currentSession.tenant_name}</span>.
          </p>
        </div>

        {/* View Switcher Pills */}
        <div className="flex items-center gap-1 rounded-lg bg-[#f7f6f2] p-1 border border-slate-200/90 text-xs shrink-0 shadow-2xs">
          <button
            onClick={() => setActiveMainTab('composer')}
            className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeMainTab === 'composer'
                ? 'bg-[#0a1128] text-[#fcfbf9] shadow-xs border border-[#c5a880]/30'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Radio className={`h-3.5 w-3.5 ${activeMainTab === 'composer' ? 'text-[#c5a880]' : 'text-slate-400'}`} />
            <span>Audience & Composer Studio</span>
          </button>
          <button
            onClick={() => setActiveMainTab('history')}
            className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeMainTab === 'history'
                ? 'bg-[#0a1128] text-[#fcfbf9] shadow-xs border border-[#c5a880]/30'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <History className={`h-3.5 w-3.5 ${activeMainTab === 'history' ? 'text-[#c5a880]' : 'text-slate-400'}`} />
            <span>Delivery Ledger & Telemetry</span>
          </button>
        </div>
      </div>

      {activeMainTab === 'composer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Notice Selection & Advanced Audience Builder */}
          <div className="lg:col-span-5 space-y-5">
            {/* 1. Notice Picker */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-sky-600" />
                  <span>1. Select Notice / Announcement</span>
                </h2>
                <button
                  onClick={handleRecommendAudience}
                  disabled={recommending}
                  className="text-[11px] font-medium text-sky-600 hover:text-sky-700 bg-sky-50 px-2 py-1 rounded border border-sky-200 flex items-center gap-1 transition-colors"
                >
                  <Sparkles className="h-3 w-3" />
                  {recommending ? 'Analyzing...' : 'AI Recommend Audience'}
                </button>
              </div>

              {recommendation && (
                <div className="p-2.5 rounded-lg bg-sky-50/70 border border-sky-200/80 text-xs text-sky-900 flex items-start gap-2">
                  <span className="font-semibold text-[10px] bg-sky-200/80 text-sky-800 px-1.5 py-0.5 rounded uppercase mt-0.5">
                    {recommendation.confidence} Confidence
                  </span>
                  <p className="flex-1 text-[11px] leading-relaxed">{recommendation.reason}</p>
                </div>
              )}

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {notices.map((n) => {
                  const isSelected = selectedNoticeId === n.id;
                  return (
                    <div
                      key={n.id}
                      onClick={() => {
                        setSelectedNoticeId(n.id);
                        setPreviewData(null);
                        setDispatchSuccess(null);
                        setRecommendation(null);
                      }}
                      className={`cursor-pointer rounded-lg p-2.5 text-xs border transition-colors ${
                        isSelected
                          ? 'border-sky-300 bg-sky-50/60 text-sky-900 shadow-2xs font-medium'
                          : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="truncate max-w-[240px] text-xs font-semibold">{n.title}</span>
                        <span
                          className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                            n.urgency === 'CRITICAL'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : n.urgency === 'HIGH'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-sky-50 text-sky-700 border border-sky-200'
                          }`}
                        >
                          {n.urgency}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500 line-clamp-1">{n.raw_content}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Advanced Audience Builder */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-[#9a7b4f]" />
                    <span>2. Advanced University Audience Builder</span>
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Resolve real enrolled recipients across university academic dimensions.
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setShowSaveSegmentModal(true)}
                    className="text-[10px] font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded border border-slate-200 flex items-center gap-1"
                  >
                    <Bookmark className="h-3 w-3" />
                    Save Segment
                  </button>
                </div>
              </div>

              {/* Mode Tabs */}
              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setAudienceMode('prompt')}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    audienceMode === 'prompt' ? 'bg-[#0a1128] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Natural Language Prompt
                </button>
                <button
                  onClick={() => setAudienceMode('cascading')}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    audienceMode === 'cascading' ? 'bg-[#0a1128] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Cascading Filters
                </button>
                <button
                  onClick={() => setAudienceMode('presets')}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    audienceMode === 'presets' ? 'bg-[#0a1128] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Saved Segments ({savedSegments.length})
                </button>
              </div>

              {/* Mode 1: Natural Language Prompt */}
              {audienceMode === 'prompt' && (
                <div className="space-y-2">
                  <div className="relative">
                    <textarea
                      rows={3}
                      value={naturalPrompt}
                      onChange={(e) => setNaturalPrompt(e.target.value)}
                      placeholder="E.g. Send an announcement to CSE 3rd year AI & ML students in Section A DSAI group..."
                      className="w-full text-xs rounded-lg border border-slate-200 p-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sky-500 font-sans"
                    />
                    <button
                      onClick={() => handleResolveAudience()}
                      disabled={resolvingAudience}
                      className="mt-2 w-full flex items-center justify-center gap-1.5 bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs font-semibold py-2 px-3 rounded-lg shadow-sm transition-colors"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {resolvingAudience ? 'Parsing & Resolving Recipient Records...' : 'Parse & Resolve Authorized Audience'}
                    </button>
                  </div>
                </div>
              )}

              {/* Mode 2: Cascading Filters */}
              {audienceMode === 'cascading' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">Role</label>
                      <select
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        className="w-full mt-1 p-1.5 text-xs rounded border border-slate-200 bg-white text-slate-800 font-medium"
                      >
                        <option value="STUDENT">Student</option>
                        <option value="FACULTY">Faculty</option>
                        <option value="HOD">HOD</option>
                        <option value="DEAN">Dean</option>
                        <option value="REGISTRAR">Registrar</option>
                        <option value="DEPUTY_REGISTRAR">Deputy Registrar</option>
                        <option value="STAFF">Staff</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">Department</label>
                      <select
                        value={targetDept}
                        onChange={(e) => setTargetDept(e.target.value)}
                        className="w-full mt-1 p-1.5 text-xs rounded border border-slate-200 bg-white text-slate-800 font-medium"
                      >
                        {(academicMeta?.departments || [
                          { code: 'CSE', name: 'Computer Science & Engineering' },
                          { code: 'ECE', name: 'Electronics & Communication' },
                          { code: 'ME', name: 'Mechanical Engineering' }
                        ]).map((d) => (
                          <option key={d.code} value={d.code}>{d.name} ({d.code})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">Programme</label>
                      <select
                        value={targetProgramme}
                        onChange={(e) => setTargetProgramme(e.target.value)}
                        className="w-full mt-1 p-1.5 text-xs rounded border border-slate-200 bg-white text-slate-800 font-medium"
                      >
                        {(academicMeta?.programmes || [
                          { code: 'BTECH_CSE', name: 'B.Tech CSE' },
                          { code: 'BCA', name: 'BCA' },
                          { code: 'MCA', name: 'MCA' }
                        ]).map((p) => (
                          <option key={p.code} value={p.code}>{p.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">Specialization</label>
                      <select
                        value={targetSpecialization}
                        onChange={(e) => setTargetSpecialization(e.target.value)}
                        className="w-full mt-1 p-1.5 text-xs rounded border border-slate-200 bg-white text-slate-800 font-medium"
                      >
                        <option value="AI_ML">AI & Machine Learning</option>
                        <option value="DS">Data Science</option>
                        <option value="CYBER">Cyber Security</option>
                        <option value="GEN">General CSE</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">Academic Year</label>
                      <select
                        value={targetYear}
                        onChange={(e) => setTargetYear(e.target.value)}
                        className="w-full mt-1 p-1.5 text-xs rounded border border-slate-200 bg-white text-slate-800 font-medium"
                      >
                        <option value="1">1st Year</option>
                        <option value="2">2nd Year</option>
                        <option value="3">3rd Year</option>
                        <option value="4">4th Year</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">Semester</label>
                      <select
                        value={targetSemester}
                        onChange={(e) => setTargetSemester(e.target.value)}
                        className="w-full mt-1 p-1.5 text-xs rounded border border-slate-200 bg-white text-slate-800 font-medium"
                      >
                        <option value="6">Semester 6</option>
                        <option value="5">Semester 5</option>
                        <option value="4">Semester 4</option>
                        <option value="3">Semester 3</option>
                        <option value="2">Semester 2</option>
                        <option value="1">Semester 1</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">Section</label>
                      <select
                        value={targetSection}
                        onChange={(e) => setTargetSection(e.target.value)}
                        className="w-full mt-1 p-1.5 text-xs rounded border border-slate-200 bg-white text-slate-800 font-medium"
                      >
                        <option value="A">Section A</option>
                        <option value="B">Section B</option>
                        <option value="C">Section C</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">Group</label>
                      <select
                        value={targetGroup}
                        onChange={(e) => setTargetGroup(e.target.value)}
                        className="w-full mt-1 p-1.5 text-xs rounded border border-slate-200 bg-white text-slate-800 font-medium"
                      >
                        <option value="DSAI">DSAI Group</option>
                        <option value="CCAI">CCAI Group</option>
                        <option value="CSE-A">CSE-A</option>
                        <option value="CSE-B">CSE-B</option>
                      </select>
                    </div>

                    <div className="col-span-2">
                      <label className="text-[10px] font-semibold text-slate-500 uppercase">Course Enrollment Target (Optional)</label>
                      <select
                        value={targetCourse}
                        onChange={(e) => setTargetCourse(e.target.value)}
                        className="w-full mt-1 p-1.5 text-xs rounded border border-slate-200 bg-white text-slate-800 font-medium"
                      >
                        <option value="">None (Demographic Only)</option>
                        <option value="CS301">CS301 — Data Structures & Algorithms</option>
                        <option value="CS302">CS302 — Operating Systems</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={() => handleResolveAudience()}
                    disabled={resolvingAudience}
                    className="w-full bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold py-2 px-3 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <Filter className="h-3.5 w-3.5" />
                    {resolvingAudience ? 'Filtering Database...' : 'Apply Cascading Filter & Count'}
                  </button>
                </div>
              )}

              {/* Mode 3: Presets */}
              {audienceMode === 'presets' && (
                <div className="space-y-2">
                  {savedSegments.map((seg) => (
                    <div
                      key={seg.id}
                      onClick={() => handleLoadSegment(seg)}
                      className="p-2.5 rounded-lg border border-slate-200 hover:border-sky-300 hover:bg-sky-50/50 cursor-pointer text-xs flex items-center justify-between transition-colors"
                    >
                      <div>
                        <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                          <span>{seg.name}</span>
                          {seg.is_system_preset && (
                            <span className="text-[9px] bg-slate-100 text-slate-600 px-1 py-0.2 rounded font-mono">Preset</span>
                          )}
                        </div>
                        {seg.description && <p className="text-[11px] text-slate-500 mt-0.5">{seg.description}</p>}
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </div>
                  ))}
                </div>
              )}

              {/* Live Recipient Count & Explanation Card */}
              {audienceResolution && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Matching Authorized Recipients:</span>
                    <span className="text-base font-bold font-mono text-sky-700 bg-sky-100 px-2.5 py-0.5 rounded-md border border-sky-200">
                      {audienceResolution.recipient_count} recipients
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 font-medium border-t border-slate-200/60 pt-2 leading-relaxed">
                    <span className="font-semibold text-slate-800">Criteria: </span>
                    {audienceResolution.criteria_summary}
                  </p>

                  {audienceResolution.warning && (
                    <div className="p-2 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>{audienceResolution.warning}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => setShowRecipientsModal(true)}
                      className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Masked Recipient List ({audienceResolution.sample_recipients.length} previewed)
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Channels & 3W Action */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="text-xs font-medium text-slate-600 mb-1.5">Active Channels</div>
                <div className="flex items-center gap-2">
                  {[
                    { id: 'EMAIL', label: 'Email', icon: Mail },
                    { id: 'WHATSAPP', label: 'WhatsApp', icon: MessageSquare },
                    { id: 'PORTAL', label: 'Portal', icon: Globe },
                  ].map((ch) => {
                    const Icon = ch.icon;
                    const active = selectedChannels.includes(ch.id);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => toggleChannel(ch.id)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#0a1128] text-white border-[#0a1128] shadow-xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{ch.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={handleCompute3W}
                  disabled={loadingPreview}
                  className="w-full flex items-center justify-center gap-2 bg-[#9a7b4f] hover:bg-[#85673d] text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-md transition-colors"
                >
                  <Sparkles className="h-4 w-4" />
                  {loadingPreview ? 'Synthesizing 3W Engine...' : 'Generate 3W Preview & Email Content'}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: AI Email Composer & Channel Previews */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#9a7b4f]" />
                  <h2 className="text-sm font-semibold text-slate-900">Email Studio & Live Synthesis</h2>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[11px] text-slate-500 font-medium">Tone:</span>
                  <select
                    value={emailTone}
                    onChange={(e) => setEmailTone(e.target.value)}
                    className="p-1 text-xs rounded border border-slate-200 bg-white font-medium text-slate-800"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Official">Official</option>
                    <option value="Formal">Formal</option>
                    <option value="Urgent">Urgent</option>
                    <option value="Reminder">Reminder</option>
                    <option value="Informational">Informational</option>
                  </select>

                  <button
                    onClick={handleGenerateAIEmail}
                    disabled={generatingAIEmail}
                    className="text-xs bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 px-2.5 py-1 rounded font-medium flex items-center gap-1 transition-colors"
                  >
                    <Sparkles className="h-3 w-3" />
                    {generatingAIEmail ? 'Drafting...' : 'Regenerate Draft'}
                  </button>
                </div>
              </div>

              {/* Email Fields: Subject & Body */}
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 uppercase">Email Subject (AI Grounded)</label>
                  <input
                    type="text"
                    value={customSubject || (selectedNotice ? `Official Notice: ${selectedNotice.title}` : '')}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    className="w-full mt-1 p-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase">
                      Email Body Content (Template Personalization Supported)
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Safe Vars: &#123;&#123;student_name&#125;&#125;, &#123;&#123;course_name&#125;&#125;
                    </span>
                  </div>
                  <textarea
                    rows={6}
                    value={customTextBody || (selectedNotice ? selectedNotice.raw_content : '')}
                    onChange={(e) => setCustomTextBody(e.target.value)}
                    className="w-full p-2.5 text-xs rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500 font-sans leading-relaxed"
                  />
                </div>

                {/* Channel Preview Tabs */}
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="flex items-center bg-slate-50 border-b border-slate-200 px-3 py-1.5 text-xs gap-2">
                    <span className="font-semibold text-slate-600 mr-2">Rendered Preview:</span>
                    <button
                      onClick={() => setActivePreviewChannel('EMAIL')}
                      className={`px-2.5 py-0.5 rounded text-xs font-medium transition-colors ${
                        activePreviewChannel === 'EMAIL' ? 'bg-white shadow-2xs text-sky-700 font-bold' : 'text-slate-500'
                      }`}
                    >
                      Email HTML
                    </button>
                    <button
                      onClick={() => setActivePreviewChannel('WHATSAPP')}
                      className={`px-2.5 py-0.5 rounded text-xs font-medium transition-colors ${
                        activePreviewChannel === 'WHATSAPP' ? 'bg-white shadow-2xs text-emerald-700 font-bold' : 'text-slate-500'
                      }`}
                    >
                      WhatsApp
                    </button>
                    <button
                      onClick={() => setActivePreviewChannel('PORTAL')}
                      className={`px-2.5 py-0.5 rounded text-xs font-medium transition-colors ${
                        activePreviewChannel === 'PORTAL' ? 'bg-white shadow-2xs text-sky-700 font-bold' : 'text-slate-500'
                      }`}
                    >
                      Portal Card
                    </button>
                  </div>

                  <div className="p-4 bg-slate-950 text-slate-100 max-h-96 overflow-y-auto text-xs">
                    {activePreviewChannel === 'EMAIL' && (
                      <div
                        className="bg-slate-900 p-4 rounded-lg border border-slate-800 text-xs text-slate-200"
                        dangerouslySetInnerHTML={{
                          __html: customHtmlBody || previewData?.channel_previews?.EMAIL?.html || '<p>HTML Preview will appear here once synthesized.</p>'
                        }}
                      />
                    )}
                    {activePreviewChannel === 'WHATSAPP' && (
                      <div className="mx-auto max-w-sm rounded-3xl bg-slate-900 border-4 border-slate-700 shadow-2xl overflow-hidden font-sans">
                        {/* Phone Status Bar */}
                        <div className="bg-[#0b141a] px-5 py-2 flex items-center justify-between text-[11px] text-slate-300 border-b border-[#202c33]">
                          <span className="font-semibold font-mono">09:41</span>
                          <div className="w-16 h-3 bg-black rounded-full" />
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <span>5G</span>
                            <span>100%</span>
                          </div>
                        </div>

                        {/* WhatsApp Header */}
                        <div className="bg-[#202c33] px-3.5 py-2.5 flex items-center gap-2.5 text-white">
                          <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-xs shadow-xs flex-shrink-0">
                            IU
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              <span className="font-bold text-xs text-white truncate">Integral University Official</span>
                              <span className="text-[10px] text-emerald-400 font-bold">✓</span>
                            </div>
                            <p className="text-[10px] text-emerald-400 font-medium truncate">Institutional Sandbox &bull; Verified</p>
                          </div>
                        </div>

                        {/* Chat Body Wallpaper */}
                        <div className="bg-[#0b141a] bg-opacity-95 p-3.5 space-y-2 min-h-[220px] max-h-[320px] overflow-y-auto">
                          {/* Date badge */}
                          <div className="flex justify-center">
                            <span className="bg-[#182229] text-slate-400 text-[10px] px-2.5 py-0.5 rounded-md shadow-xs">
                              TODAY
                            </span>
                          </div>

                          {/* WhatsApp Message Bubble */}
                          <div className="bg-[#005c4b] text-white p-3 rounded-2xl rounded-tl-xs shadow-md space-y-1.5 max-w-[92%]">
                            <div className="flex items-center gap-1.5 text-amber-300 text-[11px] font-bold">
                              <span>📢</span>
                              <span className="uppercase tracking-wide">{selectedNotice?.category || 'OFFICIAL DECREE'}</span>
                            </div>

                            <p className="font-bold text-xs text-emerald-50 leading-snug">
                              *{selectedNotice?.title || 'Campus Circular'}*
                            </p>

                            <p className="text-[11px] text-emerald-100 whitespace-pre-wrap leading-relaxed">
                              {previewData?.channel_previews?.WHATSAPP?.text || selectedNotice?.raw_content}
                            </p>

                            {selectedNotice?.venue && (
                              <p className="text-[10px] text-emerald-200">
                                📍 Venue: {selectedNotice.venue}
                              </p>
                            )}

                            <div className="flex items-center justify-end gap-1 pt-1 text-[9px] text-emerald-300">
                              <span>09:42 AM</span>
                              <CheckCheck className="h-3.5 w-3.5 text-sky-300" />
                            </div>
                          </div>

                          {/* WhatsApp Interactive Action Buttons */}
                          <div className="space-y-1 max-w-[92%]">
                            <button className="w-full bg-[#202c33] hover:bg-[#2a3942] text-sky-400 text-[11px] font-medium py-1.5 px-3 rounded-xl shadow-xs text-center border border-[#2a3942] transition-colors">
                              🔗 View Gazette in ASTRA Portal
                            </button>
                            <button className="w-full bg-[#202c33] hover:bg-[#2a3942] text-emerald-400 text-[11px] font-medium py-1.5 px-3 rounded-xl shadow-xs text-center border border-[#2a3942] transition-colors">
                              ✅ Acknowledge Circular Receipt
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    {activePreviewChannel === 'PORTAL' && (
                      <div className="p-3 bg-slate-900 rounded border border-slate-800">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">Portal Banner</span>
                        <h4 className="font-bold text-sm text-white mt-1">{selectedNotice?.title}</h4>
                        <p className="text-xs text-slate-300 mt-1">{selectedNotice?.raw_content}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Test Email & Dispatch Action Bar */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={handleSendTestEmail}
                      disabled={sendingTestEmail}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors"
                    >
                      <SendHorizontal className="h-3.5 w-3.5 text-slate-500" />
                      {sendingTestEmail ? 'Sending...' : 'Send Test to My Inbox'}
                    </button>
                    {testEmailResult && (
                      <span className="text-[11px] text-emerald-600 font-medium truncate max-w-[200px]">
                        {testEmailResult}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={handleExecuteBroadcast}
                    disabled={executing || !selectedNotice}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#0a1128] hover:bg-[#152347] text-[#fcfbf9] text-xs font-bold py-2.5 px-6 rounded-xl shadow-lg border border-[#c5a880]/30 transition-all"
                  >
                    <Send className="h-4 w-4 text-[#c5a880]" />
                    {executing ? 'Authorizing & Dispatching...' : 'Approve & Broadcast to Authorized Audience'}
                  </button>
                </div>

                {dispatchSuccess && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-emerald-800">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      <span>Broadcast Executed Successfully via {dispatchSuccess.provider_used || 'Authorized Provider'}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 font-mono text-[11px] pt-1">
                      <div>Recipients: {dispatchSuccess.total_recipients}</div>
                      <div>Delivered: {dispatchSuccess.delivered_count}</div>
                      <div>Bounced: {dispatchSuccess.bounced_count || 0}</div>
                    </div>
                    <p className="text-[11px] text-emerald-700">
                      Granular delivery logs recorded. Check the Dispatch Ledger tab for recipient engagement.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: DISPATCH LEDGER & TELEMETRY */}
      {activeMainTab === 'history' && (
        <div className="space-y-6">
          {analytics && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Total Messages</span>
                <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{analytics.total_messages_dispatched}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Delivered</span>
                <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">{analytics.total_messages_delivered}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Delivery Reach</span>
                <div className="text-2xl font-bold font-mono text-sky-600 mt-1">{analytics.overall_delivery_rate}%</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Open Rate</span>
                <div className="text-2xl font-bold font-mono text-[#9a7b4f] mt-1">{analytics.overall_open_rate}%</div>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-semibold text-sm text-slate-800">Dispatch Audit History</h3>
              <button
                onClick={loadHistory}
                disabled={loadingHistory}
                className="text-xs text-sky-600 flex items-center gap-1 font-medium hover:underline"
              >
                <RefreshCw className="h-3 w-3" /> Refresh
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Title</th>
                    <th className="py-2.5 px-4">Provider</th>
                    <th className="py-2.5 px-4">Channels</th>
                    <th className="py-2.5 px-4">Recipients</th>
                    <th className="py-2.5 px-4">Delivered</th>
                    <th className="py-2.5 px-4">Bounced</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {historyJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4 font-medium text-slate-900 max-w-[200px] truncate">
                        {job.notice_title || 'Campus Broadcast'}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                        {job.provider_used || 'smtp'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1">
                          {(job.channels || []).map((ch) => (
                            <span key={ch} className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-100 text-slate-700">
                              {ch}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono">{job.total_recipients}</td>
                      <td className="py-3 px-4 font-mono text-emerald-600 font-semibold">{job.delivered_count}</td>
                      <td className="py-3 px-4 font-mono text-rose-600">{job.bounced_count || 0}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {job.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleInspectLogs(job)}
                          className="text-sky-600 hover:text-sky-800 font-medium flex items-center gap-1"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Inspect Logs
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: MASKED RECIPIENTS PREVIEW */}
      {showRecipientsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Resolved Authorized Recipients Preview</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Privacy-safe masked addresses for {audienceResolution?.recipient_count} matched recipients.
                </p>
              </div>
              <button onClick={() => setShowRecipientsModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-semibold">
                  <tr>
                    <th className="py-2 px-3">Name</th>
                    <th className="py-2 px-3">Masked Email</th>
                    <th className="py-2 px-3">Role</th>
                    <th className="py-2 px-3">Year / Group</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {(audienceResolution?.sample_recipients || []).map((u) => (
                    <tr key={u.id}>
                      <td className="py-2 px-3 font-semibold text-slate-900">{u.name}</td>
                      <td className="py-2 px-3 font-mono text-[11px] text-slate-600">{u.email}</td>
                      <td className="py-2 px-3">
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-slate-100 font-mono">{u.role}</span>
                      </td>
                      <td className="py-2 px-3 text-[11px] text-slate-500">
                        {u.year ? `Year ${u.year}` : ''} {u.group ? `(${u.group})` : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowRecipientsModal(false)}
                className="px-4 py-1.5 text-xs font-semibold bg-slate-800 text-white rounded-lg hover:bg-slate-900"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SAVE SEGMENT */}
      {showSaveSegmentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Save Reusable Audience Segment</h3>
              <button onClick={() => setShowSaveSegmentModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700">Segment Name</label>
                <input
                  type="text"
                  value={newSegmentName}
                  onChange={(e) => setNewSegmentName(e.target.value)}
                  placeholder="E.g. CSE 3rd Year Section A"
                  className="w-full mt-1 p-2 text-xs rounded border border-slate-200 text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={newSegmentDesc}
                  onChange={(e) => setNewSegmentDesc(e.target.value)}
                  placeholder="Optional description of this dynamic student segment..."
                  className="w-full mt-1 p-2 text-xs rounded border border-slate-200 text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSaveSegmentModal(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSegment}
                disabled={!newSegmentName}
                className="px-4 py-1.5 text-xs font-semibold bg-[#0a1128] text-white rounded-lg hover:bg-[#152347]"
              >
                Save Filter Rules
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: INSPECT RECIPIENT LOGS */}
      {inspectingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Granular Delivery Audit: {inspectingJob.notice_title || 'Broadcast Job'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Job ID: {inspectingJob.id} • Provider: {inspectingJob.provider_used || 'smtp'}
                </p>
              </div>
              <button onClick={() => setInspectingJob(null)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1">
              {loadingLogs ? (
                <div className="text-xs text-slate-500 py-6 text-center">Loading recipient logs...</div>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-semibold">
                    <tr>
                      <th className="py-2 px-3">Recipient</th>
                      <th className="py-2 px-3">Email Address</th>
                      <th className="py-2 px-3">Channel</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">Delivered At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {recipientLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2 px-3 font-semibold text-slate-900">{log.recipient_name}</td>
                        <td className="py-2 px-3 font-mono text-[11px] text-slate-600">{log.recipient_email}</td>
                        <td className="py-2 px-3 font-mono text-[10px]">{log.channel}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                              log.status === 'DELIVERED'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : log.status === 'BOUNCED'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {log.status}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-[11px] text-slate-500 font-mono">
                          {log.delivered_at ? new Date(log.delivered_at).toLocaleTimeString() : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setInspectingJob(null)}
                className="px-4 py-1.5 text-xs font-semibold bg-slate-800 text-white rounded-lg hover:bg-slate-900"
              >
                Close Ledger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
