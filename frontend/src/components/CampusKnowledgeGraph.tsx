'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Network,
  Share2,
  Search,
  Sparkles,
  GitBranch,
  Layers,
  Building2,
  BookOpen,
  UserCheck,
  Brain,
  MapPin,
  Calendar,
  Compass,
  ArrowRight,
  ExternalLink,
  Plus,
  Info,
  CheckCircle2,
  RefreshCw,
  X,
  Database
} from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';
import {
  GraphNode,
  GraphEdge,
  GraphMetrics,
  GraphSubgraph,
  GraphPathResult,
  GraphPrerequisiteResult,
  GraphRagResult
} from '@/types';

interface CampusKnowledgeGraphProps {
  userRole: string;
  tenantId: string;
}

export const CampusKnowledgeGraph: React.FC<CampusKnowledgeGraphProps> = ({
  userRole,
  tenantId
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'explorer' | 'rag' | 'prereqs' | 'paths'>('explorer');
  const [subgraph, setSubgraph] = useState<GraphSubgraph | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedLabel, setSelectedLabel] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  // Graph RAG State
  const [ragQuery, setRagQuery] = useState<string>('Who teaches Advanced AI and what are its prerequisites and topics?');
  const [ragResult, setRagResult] = useState<GraphRagResult | null>(null);
  const [ragLoading, setRagLoading] = useState<boolean>(false);

  // Prerequisite State
  const [selectedCourse, setSelectedCourse] = useState<string>('CS401');
  const [prereqResult, setPrereqResult] = useState<GraphPrerequisiteResult | null>(null);
  const [prereqLoading, setPrereqLoading] = useState<boolean>(false);

  // Path Finder State
  const [sourceNodeId, setSourceNodeId] = useState<string>('');
  const [targetNodeId, setTargetNodeId] = useState<string>('');
  const [pathResult, setPathResult] = useState<GraphPathResult | null>(null);
  const [pathLoading, setPathLoading] = useState<boolean>(false);
  const [pathError, setPathError] = useState<string | null>(null);

  // Modal State
  const [isAddNodeOpen, setIsAddNodeOpen] = useState<boolean>(false);
  const [newNodeLabel, setNewNodeLabel] = useState<string>('Course');
  const [newNodeName, setNewNodeName] = useState<string>('');
  const [newNodeProps, setNewNodeProps] = useState<string>('{"code": "CS501", "credits": 4}');
  const [submittingNode, setSubmittingNode] = useState<boolean>(false);

  // Load Subgraph
  const loadSubgraph = async () => {
    setLoading(true);
    try {
      let url = '/graph/subgraph';
      const params = new URLSearchParams();
      if (selectedLabel !== 'ALL') params.append('label_filter', selectedLabel);
      if (searchQuery.trim()) params.append('search_query', searchQuery.trim());
      if (params.toString()) url += `?${params.toString()}`;

      const data: GraphSubgraph = await fetchWithAuth(url);
      if (data && data.nodes) {
        setSubgraph(data);
        if (data.nodes.length > 0 && !selectedNode) {
          setSelectedNode(data.nodes[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load subgraph:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubgraph();
  }, [selectedLabel]);

  // Execute Graph RAG Query
  const handleExecuteRag = async (queryText?: string) => {
    const q = queryText || ragQuery;
    if (!q.trim()) return;
    setRagLoading(true);
    try {
      const data: GraphRagResult = await fetchWithAuth('/graph/rag-query', {
        method: 'POST',
        body: JSON.stringify({ query: q })
      });
      if (data) {
        setRagResult(data);
      }
    } catch (err) {
      console.error('Graph RAG error:', err);
    } finally {
      setRagLoading(false);
    }
  };

  // Load Course Prerequisites
  const loadPrerequisites = async (courseCode: string) => {
    setPrereqLoading(true);
    try {
      const data: GraphPrerequisiteResult = await fetchWithAuth(`/graph/prerequisites?course=${encodeURIComponent(courseCode)}`);
      if (data) {
        setPrereqResult(data);
      }
    } catch (err) {
      console.error('Failed to load prerequisites:', err);
    } finally {
      setPrereqLoading(false);
    }
  };

  useEffect(() => {
    if (activeSubTab === 'prereqs') {
      loadPrerequisites(selectedCourse);
    }
  }, [activeSubTab, selectedCourse]);

  // Execute Path Finder
  const handleFindPath = async () => {
    if (!sourceNodeId || !targetNodeId) return;
    setPathLoading(true);
    setPathError(null);
    try {
      const data: GraphPathResult = await fetchWithAuth('/graph/path', {
        method: 'POST',
        body: JSON.stringify({
          source_node_id: sourceNodeId,
          target_node_id: targetNodeId
        })
      });
      if (data) {
        setPathResult(data);
      }
    } catch (err: any) {
      setPathError(err.message || 'Error searching path.');
      setPathResult(null);
    } finally {
      setPathLoading(false);
    }
  };

  // Create Node
  const handleCreateNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeName.trim()) return;
    setSubmittingNode(true);
    try {
      let parsedProps = {};
      try {
        parsedProps = JSON.parse(newNodeProps);
      } catch (err) {
        parsedProps = {};
      }
      await fetchWithAuth('/graph/nodes', {
        method: 'POST',
        body: JSON.stringify({
          label: newNodeLabel,
          name: newNodeName.trim(),
          properties: parsedProps
        })
      });
      setIsAddNodeOpen(false);
      setNewNodeName('');
      await loadSubgraph();
    } catch (err) {
      console.error('Failed to add node:', err);
    } finally {
      setSubmittingNode(false);
    }
  };


  // Node Label Badge Config
  const getLabelBadge = (label: string) => {
    switch (label.toLowerCase()) {
      case 'department':
        return {
          icon: Building2,
          color: 'text-violet-700 bg-violet-50 border-violet-200',
          dot: 'bg-violet-600'
        };
      case 'course':
        return {
          icon: BookOpen,
          color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
          dot: 'bg-emerald-600'
        };
      case 'faculty':
        return {
          icon: UserCheck,
          color: 'text-sky-700 bg-sky-50 border-sky-200',
          dot: 'bg-sky-600'
        };
      case 'topic':
        return {
          icon: Brain,
          color: 'text-amber-800 bg-amber-50 border-amber-200',
          dot: 'bg-amber-600'
        };
      case 'venue':
        return {
          icon: MapPin,
          color: 'text-rose-700 bg-rose-50 border-rose-200',
          dot: 'bg-rose-600'
        };
      case 'event':
        return {
          icon: Calendar,
          color: 'text-fuchsia-700 bg-fuchsia-50 border-fuchsia-200',
          dot: 'bg-fuchsia-600'
        };
      default:
        return {
          icon: Database,
          color: 'text-slate-700 bg-slate-100 border-slate-200',
          dot: 'bg-slate-500'
        };
    }
  };

  const isStaffOrAdmin = [
    'SUPER_ADMIN',
    'REGISTRAR',
    'DEPUTY_REGISTRAR',
    'VICE_CHANCELLOR',
    'CHANCELLOR',
    'PRO_CHANCELLOR',
    'DEAN',
    'HOD',
    'FACULTY',
  ].includes(userRole);

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden rounded-xl border border-[#c5a880]/30 bg-[#fdfcf9] p-6 shadow-xs card-stacked-depth">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0a1128] text-[#c5a880] border border-[#c5a880]/40 shadow-xs">
                <Network className="h-4 w-4" />
              </span>
              <span className="text-[11px] font-mono font-semibold tracking-widest uppercase text-[#9a7b4f]">
                Relational Knowledge Architecture
              </span>
              <span className="rounded-md bg-[#f8f6f0] px-2.5 py-0.5 text-[11px] font-mono font-medium text-slate-700 border border-[#c5a880]/30">
                TENANT: {tenantId}
              </span>
            </div>
            <h1 className="font-didot text-2xl md:text-3xl font-bold tracking-tight text-slate-950">
              Campus Knowledge Graph &amp; Relational Intelligence
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl font-sans leading-relaxed">
              Deterministic relational reasoning across university departments, prerequisite trees, 
              faculty schedules, and campus venues with zero hallucination.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={loadSubgraph}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 shadow-sm transition"
              title="Refresh Graph"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {isStaffOrAdmin && (
              <button
                onClick={() => setIsAddNodeOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-500 transition"
              >
                <Plus className="h-4 w-4" />
                Add Entity
              </button>
            )}
          </div>
        </div>

        {/* Structural Metrics Strip */}
        {subgraph && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 pt-5 border-t border-slate-200">
            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="text-xs font-medium text-slate-500">Total Entities</div>
              <div className="font-bold text-2xl text-slate-900 mt-0.5">{subgraph.metrics.total_nodes}</div>
              <div className="text-[11px] font-semibold text-sky-700 mt-0.5">Isolated in tenant {tenantId}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="text-xs font-medium text-slate-500">Relational Edges</div>
              <div className="font-bold text-2xl text-slate-900 mt-0.5">{subgraph.metrics.total_edges}</div>
              <div className="text-[11px] font-semibold text-emerald-700 mt-0.5">Verified semantic triples</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="text-xs font-medium text-slate-500">Network Density</div>
              <div className="font-bold text-2xl text-slate-900 mt-0.5">{(subgraph.metrics.density * 100).toFixed(2)}%</div>
              <div className="text-[11px] font-semibold text-slate-500 mt-0.5">Connectedness metric</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="text-xs font-medium text-slate-500">Avg Node Degree</div>
              <div className="font-bold text-2xl text-slate-900 mt-0.5">{subgraph.metrics.average_degree}</div>
              <div className="text-[11px] font-semibold text-indigo-700 mt-0.5">Connections per entity</div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 pb-2 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('explorer')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeSubTab === 'explorer'
              ? 'bg-sky-50 text-sky-700 border border-sky-200 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Layers className="h-4 w-4" />
          Topology Explorer
        </button>
        <button
          onClick={() => {
            setActiveSubTab('rag');
            if (!ragResult) handleExecuteRag();
          }}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeSubTab === 'rag'
              ? 'bg-sky-50 text-sky-700 border border-sky-200 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          Hybrid Graph RAG
        </button>
        <button
          onClick={() => setActiveSubTab('prereqs')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeSubTab === 'prereqs'
              ? 'bg-sky-50 text-sky-700 border border-sky-200 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <GitBranch className="h-4 w-4" />
          Prerequisite Trees
        </button>
        <button
          onClick={() => setActiveSubTab('paths')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeSubTab === 'paths'
              ? 'bg-sky-50 text-sky-700 border border-sky-200 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Compass className="h-4 w-4" />
          Multi-Hop Path Finder
        </button>
      </div>

      {/* TAB 1: TOPOLOGY EXPLORER */}
      {activeSubTab === 'explorer' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
              {['ALL', 'Department', 'Course', 'Faculty', 'Topic', 'Venue', 'Event'].map((label) => (
                <button
                  key={label}
                  onClick={() => setSelectedLabel(label)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                    selectedLabel === label
                      ? 'bg-sky-50 text-sky-700 border border-sky-200 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {label === 'ALL' ? 'All Entities' : label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search nodes or relations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadSubgraph()}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Main Grid: Visual Graph Grid + Inspector Side Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Visual Entities Matrix */}
            <div className="lg:col-span-2 space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4 text-sky-600" />
                    <h3 className="text-sm font-semibold text-slate-900">Campus Entities Matrix</h3>
                    <span className="text-xs text-slate-500">
                      ({subgraph?.nodes.length || 0} nodes rendered)
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">Click any entity to inspect relations</span>
                </div>

                {loading ? (
                  <div className="py-20 text-center text-slate-500 space-y-2">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto text-sky-600" />
                    <p className="text-xs">Computing topological layout...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[560px] overflow-y-auto pr-1">
                    {subgraph?.nodes.map((node) => {
                      const badge = getLabelBadge(node.label);
                      const Icon = badge.icon;
                      const isSelected = selectedNode?.id === node.id;
                      return (
                        <div
                          key={node.id}
                          onClick={() => setSelectedNode(node)}
                          className={`cursor-pointer rounded-xl border p-3.5 transition-all text-left ${
                            isSelected
                              ? 'border-sky-500 bg-sky-50/60 shadow-sm'
                              : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-slate-100/60'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold border ${badge.color}`}
                            >
                              <Icon className="h-3 w-3" />
                              {node.label}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              deg: {node.degree ?? 0}
                            </span>
                          </div>
                          <h4 className="mt-2 text-sm font-semibold text-slate-900 truncate">
                            {node.name}
                          </h4>
                          {node.properties && Object.keys(node.properties).length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1 text-[11px] text-slate-500">
                              {Object.entries(node.properties).slice(0, 2).map(([k, v]) => (
                                <span
                                  key={k}
                                  className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-600 font-mono"
                                >
                                  {k}: {String(v)}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Verified Relationships Table */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Share2 className="h-4 w-4 text-emerald-600" />
                    <h3 className="text-sm font-semibold text-slate-900">Relational Triples</h3>
                    <span className="text-xs text-slate-500">({subgraph?.edges.length || 0} edges)</span>
                  </div>
                </div>
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                  {subgraph?.edges.slice(0, 20).map((edge, idx) => {
                    const srcNode = subgraph.nodes.find((n) => n.id === edge.source);
                    const tgtNode = subgraph.nodes.find((n) => n.id === edge.target);
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs"
                      >
                        <span className="text-slate-800 font-medium truncate max-w-[35%]">
                          {srcNode ? srcNode.name : edge.source}
                        </span>
                        <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-mono font-semibold text-emerald-700">
                          --[{edge.relation_type}]--&gt;
                        </span>
                        <span className="text-slate-800 font-medium truncate max-w-[35%] text-right">
                          {tgtNode ? tgtNode.name : edge.target}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Entity Inspector Side Panel */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Info className="h-4 w-4 text-sky-600" />
                    <h3 className="text-sm font-semibold text-slate-900">Entity Inspector</h3>
                  </div>
                  {selectedNode && (
                    <span className="text-[10px] font-mono text-slate-500 truncate max-w-[120px]">
                      {selectedNode.id}
                    </span>
                  )}
                </div>

                {selectedNode ? (
                  <div className="mt-4 space-y-4">
                    <div>
                      {(() => {
                        const badge = getLabelBadge(selectedNode.label);
                        const Icon = badge.icon;
                        return (
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold border ${badge.color}`}
                          >
                            <Icon className="h-3 w-3" />
                            {selectedNode.label}
                          </span>
                        );
                      })()}
                      <h4 className="mt-2 text-base font-bold text-slate-900 leading-tight">
                        {selectedNode.name}
                      </h4>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Entity Attributes
                      </div>
                      <div className="space-y-1.5 text-xs font-mono">
                        {Object.entries(selectedNode.properties || {}).map(([key, val]) => (
                          <div key={key} className="flex justify-between border-b border-slate-200/60 pb-1">
                            <span className="text-slate-500">{key}:</span>
                            <span className="text-slate-900 font-medium">{String(val)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Direct Connections */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Direct Relationships
                      </div>
                      <div className="space-y-1.5">
                        {subgraph?.edges
                          .filter((e) => e.source === selectedNode.id || e.target === selectedNode.id)
                          .map((edge, idx) => {
                            const isOutgoing = edge.source === selectedNode.id;
                            const peerId = isOutgoing ? edge.target : edge.source;
                            const peer = subgraph.nodes.find((n) => n.id === peerId);
                            return (
                              <div
                                key={idx}
                                className="rounded-lg border border-slate-200 bg-slate-50/60 p-2 text-xs flex items-center justify-between"
                              >
                                <div>
                                  <span className="text-[10px] font-mono text-sky-700 font-medium">
                                    {isOutgoing ? 'OUTGOING' : 'INCOMING'}
                                  </span>
                                  <div className="font-semibold text-slate-800">{edge.relation_type}</div>
                                </div>
                                <div className="text-right max-w-[140px] truncate text-slate-600 font-medium">
                                  {peer?.name || peerId}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => {
                          setSourceNodeId(selectedNode.id);
                          setActiveSubTab('paths');
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-slate-100 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
                      >
                        Set as Source in Path Finder
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-500 text-xs">
                    Select an entity from the matrix to inspect its metadata and direct graph neighbors.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HYBRID GRAPH RAG */}
      {activeSubTab === 'rag' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-sky-600" />
              <h2 className="text-lg font-bold text-slate-900">Hybrid Graph RAG Reasoning</h2>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Unlike classical vector RAG that retrieves text chunks probabilistically, Hybrid Graph RAG binds queries
              to exact entities and traverses multi-hop relationships to yield factually verified knowledge with zero hallucination.
            </p>

            {/* Quick Query Pills */}
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                'Who teaches Advanced AI and what are its prerequisites and topics?',
                'What courses are offered by Computer Science & Engineering?',
                'Where is the ASTRA Hackathon held and who organizes it?',
                'Who is the Dean of Engineering and which department does he head?'
              ].map((queryText, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setRagQuery(queryText);
                    handleExecuteRag(queryText);
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:border-sky-300 hover:text-sky-700 hover:bg-sky-50 transition"
                >
                  {queryText}
                </button>
              ))}
            </div>

            {/* Query Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={ragQuery}
                onChange={(e) => setRagQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleExecuteRag()}
                placeholder="Ask any question about departments, professors, prerequisites, or campus venues..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-sky-500 focus:outline-none"
              />
              <button
                onClick={() => handleExecuteRag()}
                disabled={ragLoading}
                className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-500 disabled:opacity-50 transition"
              >
                {ragLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Traversing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Execute RAG
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RAG Results Display */}
          {ragResult && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Answer Card */}
              <div className="lg:col-span-2 space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      <h3 className="text-base font-bold text-slate-900">Synthesized Grounded Answer</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Confidence:</span>
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-mono font-bold text-emerald-700">
                        {(ragResult.confidence * 100).toFixed(0)}% Verified
                      </span>
                    </div>
                  </div>

                  <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line bg-slate-50/70 p-4 rounded-xl border border-slate-200">
                    {ragResult.answer}
                  </div>

                  {/* Seed Entities Matched */}
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Seed Entities Linked
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ragResult.seed_entities_matched.map((ent, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-xs text-sky-700 font-medium"
                        >
                          {ent}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Traversed Hops Timeline */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">Relational Traversal Audit</h3>
                    <span className="text-xs text-slate-500">
                      {ragResult.nodes_traversed_count} nodes traversed
                    </span>
                  </div>
                  <div className="space-y-2">
                    {ragResult.traversed_hops.map((hop, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs"
                      >
                        <span className="font-semibold text-slate-900">{hop.source}</span>
                        <span className="rounded bg-sky-50 border border-sky-200 px-2 py-0.5 text-[10px] font-mono font-bold text-sky-700">
                          {hop.relation}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-semibold text-emerald-700">{hop.target}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Verified Facts Side Panel */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <Share2 className="h-4 w-4 text-emerald-600" />
                  <h3 className="text-sm font-semibold text-slate-900">Graph Knowledge Triples</h3>
                </div>
                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                  {ragResult.relational_facts.map((fact, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-[11px] font-mono text-slate-700 leading-snug"
                    >
                      {fact}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PREREQUISITE TREES */}
      {activeSubTab === 'prereqs' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <GitBranch className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900">Academic Prerequisite Dependency Trees</h2>
            </div>
            <p className="text-xs text-slate-600">
              Traverses the directed acyclic graph (DAG) of course prerequisites to determine required prior coursework
              and subsequent courses unlocked upon completion.
            </p>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Select Course:</span>
              <div className="flex flex-wrap gap-2">
                {['CS401', 'CS301', 'CS201', 'CS101', 'CS305'].map((code) => (
                  <button
                    key={code}
                    onClick={() => setSelectedCourse(code)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      selectedCourse === code
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {prereqResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Prior Prerequisites */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-900">Required Prior Courses (Prerequisites)</h3>
                  <span className="text-xs text-emerald-700 font-mono font-medium">
                    Depth: {prereqResult.total_prerequisite_depth} hops
                  </span>
                </div>
                {prereqResult.prerequisites.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    No prior prerequisites required. This is an introductory course!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {prereqResult.prerequisites.map((p, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs flex items-center justify-between"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{p.course}</div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                            requires: {p.requires_code}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="rounded bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-mono text-rose-700 font-semibold">
                            Prereq: {p.requires}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Unlocked Courses */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-900">Downstream Courses Unlocked</h3>
                  <span className="text-xs text-sky-700 font-mono font-medium">
                    {prereqResult.unlocked_courses.length} courses
                  </span>
                </div>
                {prereqResult.unlocked_courses.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    Terminal course in syllabus sequence.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {prereqResult.unlocked_courses.map((c, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs flex items-center justify-between"
                      >
                        <div className="font-semibold text-slate-900">{c.course}</div>
                        <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-mono text-emerald-700 font-semibold">
                          Unlocked
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: MULTI-HOP PATH FINDER */}
      {activeSubTab === 'paths' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-sky-600" />
              <h2 className="text-lg font-bold text-slate-900">Multi-Hop Semantic Connection Finder</h2>
            </div>
            <p className="text-xs text-slate-600">
              Finds the shortest relational path connecting any two campus entities across department, faculty, 
              course, topic, and venue boundaries.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Source Entity</label>
                <select
                  value={sourceNodeId}
                  onChange={(e) => setSourceNodeId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
                >
                  <option value="">Select source entity...</option>
                  {subgraph?.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      [{n.label}] {n.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Target Entity</label>
                <select
                  value={targetNodeId}
                  onChange={(e) => setTargetNodeId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
                >
                  <option value="">Select target entity...</option>
                  {subgraph?.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      [{n.label}] {n.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleFindPath}
              disabled={!sourceNodeId || !targetNodeId || pathLoading}
              className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-sky-500 disabled:opacity-50 transition"
            >
              {pathLoading ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  Computing Shortest Path...
                </>
              ) : (
                <>
                  <Compass className="h-3.5 w-3.5" />
                  Find Semantic Connection Path
                </>
              )}
            </button>
          </div>

          {pathError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
              {pathError}
            </div>
          )}

          {pathResult && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900">Discovered Connection Chain</h3>
                <span className="text-xs font-mono font-bold text-sky-700">
                  {pathResult.path_length} hops in shortest path
                </span>
              </div>

              <div className="space-y-3">
                {pathResult.hops.map((hop, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-mono text-slate-600">
                        {hop.from_node.label}
                      </span>
                      <span className="text-sm font-bold text-slate-900">{hop.from_node.name}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-xs font-mono font-semibold text-sky-700">
                        --[{hop.relation}]--&gt;
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-mono text-slate-600">
                        {hop.to_node.label}
                      </span>
                      <span className="text-sm font-bold text-emerald-700">{hop.to_node.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* CREATE NODE MODAL */}
      {isAddNodeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <button
              onClick={() => setIsAddNodeOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900">Add Knowledge Graph Entity</h3>
            <p className="text-xs text-slate-600">
              Add a new university department, course, professor, venue, or syllabus topic to the tenant graph.
            </p>

            <form onSubmit={handleCreateNode} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Entity Label</label>
                <select
                  value={newNodeLabel}
                  onChange={(e) => setNewNodeLabel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
                >
                  <option value="Department">Department</option>
                  <option value="Course">Course</option>
                  <option value="Faculty">Faculty</option>
                  <option value="Topic">Topic</option>
                  <option value="Venue">Venue</option>
                  <option value="Event">Event</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Entity Name / Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS501 - Quantum Computing"
                  value={newNodeName}
                  onChange={(e) => setNewNodeName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Properties (JSON)</label>
                <textarea
                  rows={3}
                  value={newNodeProps}
                  onChange={(e) => setNewNodeProps(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-mono text-slate-900 placeholder-slate-400 focus:bg-white focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddNodeOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingNode}
                  className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-500 disabled:opacity-50 transition"
                >
                  {submittingNode ? 'Creating...' : 'Create Entity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
