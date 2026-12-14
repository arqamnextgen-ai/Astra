'use client';

import React, { useState } from 'react';
import { UserSession } from '@/types';
import {
  Users,
  Smartphone,
  MessageSquare,
  Receipt,
  Download,
  Wifi,
  WifiOff,
  CheckCheck,
  Send,
  Shield,
  CreditCard,
  GraduationCap,
  Sparkles,
  ExternalLink,
  Calendar,
  Clock,
  CheckCircle2
} from 'lucide-react';

interface ParentPortalProps {
  currentSession: UserSession;
  tenantId?: string;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'parent';
  text: string;
  time: string;
  actionCard?: {
    title: string;
    description: string;
    buttonText: string;
  };
}

export const ParentPortal: React.FC<ParentPortalProps> = ({ currentSession }) => {
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'ledger' | 'pwa'>('whatsapp');
  
  // WhatsApp Chat Simulation State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'bot',
      time: '10:00 AM',
      text: 'Namaste! Welcome to ASTRA Official Verified Guardian Channel for Alex Mercer (Roll No: 2024-CS-042).'
    },
    {
      id: 'msg-2',
      sender: 'bot',
      time: '10:01 AM',
      text: 'Good news: Alex has been named to the Deans Honours List for Term 7 with a SGPA of 9.42! 🎓',
      actionCard: {
        title: 'Term 7 Official Grade Dossier',
        description: 'Certified transcript signed by Controller of Examinations.',
        buttonText: 'View Dean Honor Roll'
      }
    }
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // PWA State
  const [offlineSyncEnabled, setOfflineSyncEnabled] = useState(true);
  const [cacheSizeMb, setCacheSizeMb] = useState(24.8);

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputMsg;
    if (!text.trim()) return;

    const newMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      sender: 'parent',
      time: 'Just now',
      text
    };

    setChatMessages((prev) => [...prev, newMsg]);
    if (!textToSend) setInputMsg('');

    // Simulate bot response
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      let replyText = 'Thank you for your message. Your inquiry has been logged with the Academic Affairs Registry.';
      let card = undefined;

      if (text.toLowerCase().includes('fee') || text.toLowerCase().includes('receipt')) {
        replyText = 'Here is the verified Term 8 Tuition Fee statement. All institutional dues stand cleared in full.';
        card = {
          title: 'Tuition Fee Receipt #AST-2026-9918',
          description: 'Amount Paid: ₹1,25,000 via NetBanking &bull; Status: Settled',
          buttonText: 'Download Tax Invoice'
        };
      } else if (text.toLowerCase().includes('grade') || text.toLowerCase().includes('result')) {
        replyText = 'Alex Mercer currently maintains a Cumulative CGPA of 9.18 across 132 completed credits.';
      } else if (text.toLowerCase().includes('mentor') || text.toLowerCase().includes('faculty')) {
        replyText = 'Faculty Advisor: Prof. Anuradha Rao (Dept of Computer Science). Office hours: Tuesdays 3:00 - 5:00 PM.';
      }

      setChatMessages((prev) => [
        ...prev,
        {
          id: 'msg-' + (Date.now() + 1),
          sender: 'bot',
          time: 'Just now',
          text: replyText,
          actionCard: card
        }
      ]);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner - Institutional Editorial Look */}
      <div className="rounded-2xl border border-[#c5a880]/30 bg-gradient-to-r from-[#0a1128] via-[#101c3d] to-[#0a1128] p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
          <Users className="w-72 h-72 text-[#c5a880]" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono tracking-widest uppercase bg-[#c5a880]/15 text-[#e5d4bc] border border-[#c5a880]/30">
              <MessageSquare className="h-3.5 w-3.5 text-[#c5a880]" />
              Family & Guardian Communications
            </div>
            <h1 className="font-didot text-2xl sm:text-3xl md:text-4xl text-white font-bold tracking-tight leading-tight">
              Parent & Guardian Outreach Nexus
            </h1>
            <p className="text-slate-300 font-sans text-xs sm:text-sm leading-relaxed">
              Verified automated WhatsApp academic briefings, bilingual parent alerts, comprehensive fee & grade ledgers, and zero-connectivity PWA offline sync.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <button
              onClick={() => setActiveTab('whatsapp')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'whatsapp'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              WhatsApp Bot Simulator
            </button>
            <button
              onClick={() => setActiveTab('ledger')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'ledger'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              Academic & Fee Ledger
            </button>
            <button
              onClick={() => setActiveTab('pwa')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'pwa'
                  ? 'bg-[#c5a880] text-[#0a1128] font-bold shadow-md'
                  : 'bg-[#121e42] text-slate-300 hover:bg-[#1a2c5f] border border-slate-700'
              }`}
            >
              PWA Offline Studio
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>GUARDIAN ENGAGEMENT</span>
            <Users className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">98.4%</div>
          <div className="text-[11px] text-emerald-600 flex items-center gap-1 mt-1 font-sans">
            <CheckCircle2 className="h-3 w-3" /> Verified WhatsApp Delivery
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>TERM FEE STATUS</span>
            <Receipt className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">Settled in Full</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-sans">
            Receipt #AST-2026-9918
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>DISPATCH CHANNELS</span>
            <Smartphone className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">WhatsApp + SMS</div>
          <div className="text-[11px] text-emerald-600 flex items-center gap-1 mt-1 font-sans">
            Bilingual (English + Hindi)
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>OFFLINE PWA CACHE</span>
            <Wifi className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-[#9a7b4f] mt-2">24.8 MB</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-sans">
            Full Offline Mode Available
          </div>
        </div>
      </div>

      {/* Tab 1: WhatsApp Bot Simulation */}
      {activeTab === 'whatsapp' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Simulated Mobile Mockup */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="w-full max-w-md bg-[#0b141a] rounded-[2.5rem] p-3 shadow-2xl border-4 border-slate-800">
              {/* WhatsApp App Container */}
              <div className="bg-[#efeae2] rounded-[2rem] overflow-hidden flex flex-col h-[560px]">
                {/* WA Top Bar */}
                <div className="bg-[#005c4b] text-white px-4 py-3 flex items-center gap-3 shadow-md">
                  <div className="w-10 h-10 rounded-full bg-[#128c7e] flex items-center justify-center font-didot text-lg font-bold text-white border border-white/20">
                    A
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold flex items-center gap-1.5 font-sans">
                      ASTRA University Verified
                      <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 text-[#005c4b] inline-flex items-center justify-center text-[9px] font-bold">✓</span>
                    </div>
                    <div className="text-[11px] text-emerald-100 font-sans opacity-90">
                      Official Institutional Registry Bot
                    </div>
                  </div>
                </div>

                {/* WA Messages Area */}
                <div className="flex-1 p-3 overflow-y-auto space-y-3 bg-[#efeae2]">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.sender === 'parent' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-lg p-2.5 shadow-sm text-xs ${
                          msg.sender === 'parent'
                            ? 'bg-[#d9fdd3] text-slate-900 rounded-tr-none'
                            : 'bg-white text-slate-900 rounded-tl-none'
                        }`}
                      >
                        <p className="font-sans leading-relaxed">{msg.text}</p>
                        
                        {msg.actionCard && (
                          <div className="mt-2 p-2 bg-slate-50 rounded border border-slate-200 space-y-1">
                            <div className="font-bold text-[11px] text-slate-800 font-sans">{msg.actionCard.title}</div>
                            <div className="text-[10px] text-slate-500 font-sans">{msg.actionCard.description}</div>
                            <button
                              onClick={() => alert(`Accessing: ${msg.actionCard?.title}`)}
                              className="w-full mt-1 py-1 rounded bg-[#005c4b] text-white text-[10px] font-medium"
                            >
                              {msg.actionCard.buttonText}
                            </button>
                          </div>
                        )}

                        <div className="text-[9px] text-slate-400 text-right mt-1 flex items-center justify-end gap-1 font-mono">
                          <span>{msg.time}</span>
                          {msg.sender === 'parent' && <CheckCheck className="h-3 w-3 text-sky-500" />}
                        </div>
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-lg w-20 shadow-sm text-slate-400 text-xs">
                      <span className="animate-pulse">Typing...</span>
                    </div>
                  )}
                </div>

                {/* Quick Prompts Bar */}
                <div className="bg-[#f0f2f5] px-2 py-1.5 flex gap-1.5 overflow-x-auto text-[11px]">
                  {['Fee Statement', 'Current CGPA', 'Faculty Mentor'].map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(prompt)}
                      className="px-2.5 py-1 bg-white hover:bg-slate-100 rounded-full border border-slate-200 text-slate-700 whitespace-nowrap shadow-xs font-sans"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                {/* Input Bar */}
                <div className="bg-[#f0f2f5] p-2 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Type guardian query..."
                    value={inputMsg}
                    onChange={(e) => setInputMsg(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1 bg-white rounded-full px-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#005c4b]"
                  />
                  <button
                    onClick={() => handleSendMessage()}
                    className="p-2 rounded-full bg-[#005c4b] text-white hover:bg-[#084e40] transition-colors"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Parent Broadcast Features & Configuration */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div>
              <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                Enterprise WhatsApp Cloud API
              </span>
              <h2 className="font-didot text-xl font-bold text-slate-900 mt-1">
                Zero-Friction Guardian Touchpoints
              </h2>
              <p className="text-xs text-slate-600 font-sans mt-1">
                Ensures 100% receipt of critical institutional dispatches across parents without requiring separate portal logins or app store downloads.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { title: 'End-Semester Grade Dispatches', desc: 'Secure PDF reports sent directly upon Senate approval.' },
                { title: 'Bilingual Hindi & English Audio Summaries', desc: 'Text-to-speech audio notes for accessible rural guardian outreach.' },
                { title: 'Convocation & Commencement Invitations', desc: 'Single-click RSVP with campus guest parking passes.' }
              ].map((feat, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-0.5">
                  <div className="text-xs font-bold text-slate-900 font-sans">{feat.title}</div>
                  <div className="text-[11px] text-slate-600 font-sans">{feat.desc}</div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-[#0a1128] to-[#121e3f] text-white space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-[#c5a880]">
                <Shield className="h-4 w-4" /> Guardian Verification Protocol
              </div>
              <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
                Mobile numbers validated against government DigiLocker student records during admission onboarding.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Academic & Financial Ledger */}
      {activeTab === 'ledger' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Tuition Ledger */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-didot text-xl font-bold text-slate-900">
                  Institutional Fee & Bursar Account
                </h2>
                <div className="text-xs font-mono text-slate-500 mt-0.5">
                  Academic Year 2026–2027 &bull; Term VII & VIII
                </div>
              </div>
              <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold">
                Zero Dues Pending
              </span>
            </div>

            <div className="space-y-3">
              {[
                { item: 'Tuition & Academic Instructional Fee', term: 'Term VII', amount: '₹1,00,000', status: 'Settled' },
                { item: 'High-Performance Lab & Infrastructure Fee', term: 'Term VII', amount: '₹15,000', status: 'Settled' },
                { item: 'Central Library & Digital Research Access', term: 'Term VII', amount: '₹5,000', status: 'Settled' },
                { item: 'Sports & Student Activity Corpus', term: 'Term VII', amount: '₹5,000', status: 'Settled' }
              ].map((row, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-medium text-slate-900 font-sans">{row.item}</div>
                    <div className="text-[10px] font-mono text-slate-500">{row.term}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-slate-900">{row.amount}</div>
                    <div className="text-[10px] text-emerald-600 font-mono">{row.status}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500 font-mono">TOTAL PAID THIS SESSION</div>
                <div className="font-didot text-2xl font-bold text-slate-900">₹1,25,000</div>
              </div>
              <button
                onClick={() => alert('Downloading official Bursar receipt with digital signature token.')}
                className="px-4 py-2 rounded-xl bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-sans font-medium flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Download className="h-3.5 w-3.5 text-[#c5a880]" />
                Download Sealed Receipt
              </button>
            </div>
          </div>

          {/* Academic Term Report Card */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div>
              <span className="text-xs font-mono text-[#9a7b4f] uppercase tracking-wider">
                Certified Academic Standing
              </span>
              <h2 className="font-didot text-xl font-bold text-slate-900 mt-1">
                Term Performance Summary
              </h2>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-[#0a1128] to-[#121e3f] text-white flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono text-[#c5a880]">TERM VII SGPA</div>
                <div className="font-didot text-3xl font-bold mt-0.5 text-white">9.42 / 10.0</div>
                <div className="text-[11px] text-emerald-400 font-sans mt-0.5">Dean&apos;s Honor Roll</div>
              </div>
              <div className="p-3 rounded-xl bg-white/10 border border-white/20">
                <GraduationCap className="h-7 w-7 text-[#c5a880]" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-500 uppercase tracking-wider">Course Performance</div>
              {[
                { code: 'CS-401', name: 'Distributed Systems', grade: 'A+' },
                { code: 'CS-422', name: 'Deep Learning Architectures', grade: 'A+' },
                { code: 'CS-480', name: 'Compiler Engineering', grade: 'A' },
                { code: 'HUM-301', name: 'Technology & Ethics', grade: 'A+' }
              ].map((c, i) => (
                <div key={i} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 font-sans">{c.name}</span>
                    <span className="text-[10px] font-mono text-slate-500 ml-2">{c.code}</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {c.grade}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: PWA Offline Studio */}
      {activeTab === 'pwa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#9a7b4f] uppercase tracking-wider">
                <Wifi className="h-4 w-4 text-[#c5a880]" />
                Progressive Web App & Offline Cache Engine
              </div>
              <h2 className="font-didot text-2xl font-bold text-slate-900 mt-1">
                Zero-Connectivity Academic Persistence
              </h2>
              <p className="text-xs text-slate-600 font-sans mt-1">
                ASTRA PWA service workers automatically cache academic syllabi, emergency health hotlines, and timetable schedules to function uninterrupted even during campus network outages.
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-slate-700 font-medium">Local Cache Footprint</span>
                <span className="font-mono font-bold text-slate-900">{cacheSizeMb} MB / 100 MB Allocated</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${(cacheSizeMb / 100) * 100}%` }} />
              </div>
              <div className="flex items-center justify-between text-[11px] font-sans text-slate-500">
                <span>IndexedDB Storage active</span>
                <span className="text-emerald-600 font-medium">Auto-sync when online</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-mono text-slate-500 uppercase tracking-wider">Pre-Cached Offline Assets</div>
              {[
                { name: 'Semester Timetable & Exam Schedules', size: '2.4 MB', status: 'Synchronized' },
                { name: 'Campus Digital Twin Building Directory', size: '14.2 MB', status: 'Synchronized' },
                { name: 'Health Centre Triage & Emergency Hotlines', size: '1.2 MB', status: 'Synchronized' },
                { name: 'Student Academic Ledger & Grade Dossier', size: '7.0 MB', status: 'Synchronized' }
              ].map((asset, idx) => (
                <div key={idx} className="p-3 rounded-lg border border-slate-200 bg-white flex items-center justify-between text-xs">
                  <div>
                    <div className="font-medium text-slate-900 font-sans">{asset.name}</div>
                    <div className="text-[10px] font-mono text-slate-500">{asset.size}</div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {asset.status}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                alert('ASTRA PWA install prompt dispatched to device.');
              }}
              className="w-full py-2.5 rounded-xl bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-sans font-medium flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Smartphone className="h-3.5 w-3.5 text-[#c5a880]" />
              Install ASTRA Progressive Web App on Device
            </button>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
            <div>
              <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                Offline Resilience Standard
              </span>
              <h2 className="font-didot text-xl font-bold text-slate-900 mt-1">
                Edge First Architecture
              </h2>
              <p className="text-xs text-slate-600 font-sans mt-1">
                Complies with modern progressive web app capabilities, ensuring institutional access regardless of regional bandwidth constraints.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-800 font-sans">Background Sync Protocol</div>
              <p className="text-[11px] text-slate-600 font-sans leading-relaxed">
                Actions taken offline (e.g. submitting a grievance draft or bookmarking a course) are automatically queued in IndexedDB and dispatched once internet connectivity returns.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
