'use client';

import React, { useState, useEffect } from 'react';
import { UserSession, RAGDocument, RAGChunk } from '@/types';
import {
  FileUp,
  Files,
  Sparkles,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  Eye,
  FileText,
  Lock,
  Layers,
  X,
  Search,
  Loader2
} from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';

interface DocumentIngestionStudioProps {
  currentSession: UserSession;
}

export const DocumentIngestionStudio: React.FC<DocumentIngestionStudioProps> = ({ currentSession }) => {
  const [documents, setDocuments] = useState<RAGDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('ACADEMIC_ORDINANCE');
  const [accessLevel, setAccessLevel] = useState<'PUBLIC' | 'STUDENT_ONLY' | 'FACULTY_ONLY' | 'ADMIN_ONLY'>('PUBLIC');
  const [searchTerm, setSearchTerm] = useState('');

  // Chunk Inspector state
  const [inspectDoc, setInspectDoc] = useState<RAGDocument | null>(null);
  const [chunks, setChunks] = useState<RAGChunk[]>([]);
  const [chunksLoading, setChunksLoading] = useState(false);

  // High-Capacity Batch Upload (Up to 100 Files) state
  const [batchDrawerOpen, setBatchDrawerOpen] = useState(false);
  const [batchFiles, setBatchFiles] = useState<File[]>([]);
  const [bulkTags, setBulkTags] = useState('Spring 2026, Institutional Circular');
  const [targetAudience, setTargetAudience] = useState('ALL_STUDENTS');
  const [batchUploading, setBatchUploading] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);
  const [batchResult, setBatchResult] = useState<any | null>(null);

  const canUpload = [
    'SUPER_ADMIN',
    'REGISTRAR',
    'DEPUTY_REGISTRAR',
    'DEAN',
    'HOD',
    'COE',
    'DSW',
    'PROCTOR',
    'VICE_CHANCELLOR',
    'CHANCELLOR',
    'PRO_CHANCELLOR',
  ].includes(currentSession.role);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const data = await fetchWithAuth('/documents', {}, currentSession.access_token);
      setDocuments(data);
    } catch (err) {
      console.error('Failed to load documents', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBatchFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);
    if (batchFiles.length + newFiles.length > 100) {
      alert(`Limit exceeded! You can select up to 100 files (currently ${batchFiles.length + newFiles.length}).`);
      const allowed = newFiles.slice(0, 100 - batchFiles.length);
      setBatchFiles((prev) => [...prev, ...allowed]);
    } else {
      setBatchFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const removeBatchFile = (index: number) => {
    setBatchFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleBatchUploadSubmit = async () => {
    if (batchFiles.length === 0) return;
    setBatchUploading(true);
    setBatchProgress(10);

    try {
      const formData = new FormData();
      batchFiles.forEach((file) => {
        formData.append('files', file);
      });
      formData.append('doc_type', docType);
      formData.append('access_level', accessLevel);
      formData.append('bulk_tags', bulkTags);
      formData.append('target_audience', targetAudience);

      const progressInterval = setInterval(() => {
        setBatchProgress((prev) => (prev < 90 ? prev + 15 : prev));
      }, 300);

      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';
      const res = await fetch(`${API_BASE}/documents/batch-upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${currentSession.access_token}`,
        },
        body: formData,
      });

      clearInterval(progressInterval);
      setBatchProgress(100);

      if (!res.ok) {
        const error = await res.json().catch(() => ({ detail: 'Batch upload failed' }));
        throw new Error(error.detail || 'Batch processing failed');
      }

      const result = await res.json();
      setBatchResult(result);
      setBatchFiles([]);
      await loadDocuments();
    } catch (err: any) {
      alert(err.message || 'Error processing batch upload');
    } finally {
      setBatchUploading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [currentSession]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !title.trim()) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('doc_type', docType);
      formData.append('access_level', accessLevel);
      formData.append('file', selectedFile);

      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';
      const res = await fetch(`${API_BASE}/documents/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${currentSession.access_token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({ detail: 'Upload failed' }));
        throw new Error(error.detail || 'Ingestion failed');
      }

      setSelectedFile(null);
      setTitle('');
      await loadDocuments();
    } catch (err: any) {
      alert(err.message || 'Error uploading document');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (docId: string, docTitle: string) => {
    if (!confirm(`Are you sure you want to delete '${docTitle}' and all its vector embeddings?`)) return;

    try {
      await fetchWithAuth(`/documents/${docId}`, { method: 'DELETE' }, currentSession.access_token);
      await loadDocuments();
    } catch (err: any) {
      alert(err.message || 'Deletion failed');
    }
  };

  const handleInspectChunks = async (doc: RAGDocument) => {
    setInspectDoc(doc);
    setChunksLoading(true);
    try {
      const data = await fetchWithAuth(`/documents/${doc.id}/chunks`, {}, currentSession.access_token);
      setChunks(data);
    } catch (err) {
      console.error('Failed to load chunks', err);
    } finally {
      setChunksLoading(false);
    }
  };

  const filteredDocs = documents.filter((d) =>
    d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.doc_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalChunks = documents.reduce((sum, d) => sum + (d.total_chunks || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded-full bg-sky-50 px-3 py-0.5 text-xs font-semibold text-sky-700 border border-sky-200/60">
              Knowledge Repository
            </span>
          </div>
          <h1 className="font-didot text-2xl md:text-3xl font-bold tracking-tight text-slate-950 flex items-center gap-2.5">
            <Files className="h-6 w-6 text-sky-600" />
            <span>Knowledge Ingestion Studio</span>
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Institutional document extraction, semantic chunking, and vector index management for <span className="text-slate-900 font-semibold">{currentSession.tenant_name}</span>.
          </p>
        </div>

        {/* Telemetry & Batch Upload Action */}
        <div className="flex items-center gap-2">
          {canUpload && (
            <button
              onClick={() => setBatchDrawerOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <FileUp className="h-4 w-4 text-sky-400" />
              <span>Batch Upload Engine (Up to 100 Files)</span>
            </button>
          )}
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600 flex items-center gap-2 shadow-sm">
            <Layers className="h-4 w-4 text-sky-600" />
            <span>Indexed Chunks: <strong className="text-slate-900 font-mono font-semibold">{totalChunks}</strong></span>
          </div>
        </div>
      </div>

      {/* Upload Wizard (for authorized roles) */}
      {canUpload && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileUp className="h-4 w-4 text-sky-600" />
              <span>Ingest University Document (PDF, Text, Policy)</span>
            </div>
            <span className="text-[11px] text-slate-500 font-mono font-medium">TENANT: {currentSession.tenant_id}</span>
          </div>

          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Document Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Integral University B.Tech CSE Ordinance & Examination Policy 2026"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Document Category</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
                >
                  <option value="ACADEMIC_ORDINANCE">Academic Ordinance</option>
                  <option value="EXAM_REGULATIONS">Examination Rules</option>
                  <option value="SYLLABUS">Syllabus / Curriculum</option>
                  <option value="PLACEMENT_BROCHURE">Placement Guidelines</option>
                  <option value="CAMPUS_POLICY">Campus Policy</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Access Level (RBAC Guard)</label>
                <select
                  value={accessLevel}
                  onChange={(e) => setAccessLevel(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 transition-colors"
                >
                  <option value="PUBLIC">Public (All University Members)</option>
                  <option value="STUDENT_ONLY">Student Accessible</option>
                  <option value="FACULTY_ONLY">Faculty & Staff Only</option>
                  <option value="ADMIN_ONLY">Dean / HOD Restricted</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Select File (.pdf, .txt, .png, .jpg)</label>
                <input
                  type="file"
                  required
                  accept=".pdf,.txt,.docx,.png,.jpg,.jpeg"
                  onChange={(e) => setSelectedFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                <span>Documents are parsed and indexed into isolated tenant embeddings.</span>
              </div>

              <button
                type="submit"
                disabled={uploading || !selectedFile || !title.trim()}
                className="flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-sky-500 transition-colors disabled:opacity-40"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Indexing Vectors...</span>
                  </>
                ) : (
                  <>
                    <FileUp className="h-4 w-4" />
                    <span>Upload & Ingest</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and Search */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search documents by title or type..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:outline-none shadow-sm"
          />
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map((doc) => (
          <div
            key={doc.id}
            className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-sky-300 hover:shadow-md flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 border border-sky-200">
                  {doc.doc_type}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-semibold border ${
                    doc.access_level === 'ADMIN_ONLY'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : doc.access_level === 'FACULTY_ONLY'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  {doc.access_level}
                </span>
              </div>

              <h3 className="font-didot text-sm font-bold text-slate-900 group-hover:text-sky-600 transition-colors line-clamp-2">
                {doc.title}
              </h3>

              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                <Layers className="h-3.5 w-3.5 text-sky-600" />
                <span>{doc.total_chunks} Semantic Vector Chunks</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <button
                onClick={() => handleInspectChunks(doc)}
                className="flex items-center gap-1.5 text-sky-600 hover:text-sky-700 transition-colors font-semibold text-[11px]"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Inspect Chunks</span>
              </button>

              {canUpload && (
                <button
                  onClick={() => handleDelete(doc.id, doc.title)}
                  className="flex items-center gap-1 text-rose-600 hover:text-rose-700 transition-colors text-[11px] font-medium"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredDocs.length === 0 && !loading && (
        <div className="text-center py-16 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <BookOpen className="h-8 w-8 text-slate-400 mx-auto mb-2" />
          <p className="text-xs text-slate-500">No institutional documents found.</p>
        </div>
      )}

      {/* Chunk Inspector Modal */}
      {inspectDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-sky-600" />
                  <span>Semantic Vector Chunks Inspector</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate max-w-lg">{inspectDoc.title}</p>
              </div>
              <button
                onClick={() => setInspectDoc(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 flex-1 pr-1">
              {chunksLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 text-sky-600 animate-spin" />
                </div>
              ) : (
                chunks.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs space-y-2">
                    <div className="flex items-center justify-between text-slate-500 text-[11px]">
                      <span className="font-semibold text-sky-700 font-mono">
                        Chunk #{c.chunk_index} {c.chunk_metadata?.page_number ? `• Page ${c.chunk_metadata.page_number}` : ''}
                      </span>
                      <span className="rounded bg-white border border-slate-200 px-2 py-0.5 font-mono text-[10px] text-slate-600">
                        Embedding: 256 Dimensions Normal L2
                      </span>
                    </div>
                    <p className="text-slate-700 leading-relaxed font-sans">{c.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* High-Capacity Batch Upload Drawer (Up to 100 Files) */}
      {batchDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 border border-sky-200">
                  <Files className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-display">
                    High-Capacity Batch File Upload Drawer (Max 100 Files)
                  </h3>
                  <p className="text-xs text-slate-500">
                    PDFs, Scanned circulars, JPG/PNG images, Excel sheets, and Word documents.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setBatchDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 flex-1 pr-1">
              {/* Recipient Selector & Bulk Tag Assignment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Recipient Audience
                  </label>
                  <select
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="ALL_STUDENTS">All 15,000+ Students (University-Wide)</option>
                    <option value="BATCH_2026">Graduating Batch (2022-2026)</option>
                    <option value="FACULTY_ONLY">Faculty & Academic Staff Only</option>
                    <option value="HOD_LEADERSHIP">Department HODs & Deans Only</option>
                    <option value="CUSTOM_ROLES">Custom Role Filter</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bulk Tag Assignment (Comma-Separated)
                  </label>
                  <input
                    type="text"
                    value={bulkTags}
                    onChange={(e) => setBulkTags(e.target.value)}
                    placeholder="e.g. End-Term Circular, Exam 2026, Urgent"
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                  />
                </div>
              </div>

              {/* Multi-File Dropzone */}
              <div className="border-2 border-dashed border-sky-300 rounded-2xl p-6 text-center bg-sky-50/30 hover:bg-sky-50/60 transition-colors">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.png,.jpg,.jpeg,.docx,.doc,.xlsx,.xls,.txt"
                  id="batch-files-input"
                  onChange={handleBatchFileSelect}
                  className="hidden"
                />
                <label htmlFor="batch-files-input" className="cursor-pointer block space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sky-100 text-sky-600">
                    <FileUp className="h-6 w-6" />
                  </div>
                  <div className="text-xs text-slate-700">
                    <span className="font-semibold text-sky-700">Click to choose files</span> or drag and drop up to 100 files at once
                  </div>
                  <p className="text-[11px] text-slate-400">
                    PDFs, Scans, PNG, JPG, Word (.docx), Excel (.xlsx) • Up to 25MB per file
                  </p>
                </label>
              </div>

              {/* Progress Bar (Visible while uploading) */}
              {batchUploading && (
                <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Processing Batch Queue...</span>
                    <span className="font-mono text-sky-600 font-bold">{batchProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-sky-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${batchProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Batch Result Report */}
              {batchResult && (
                <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50 text-xs text-emerald-900 space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Batch Upload Completed Successfully
                    </span>
                    <span className="font-mono">{batchResult.successful_count} Files Indexed</span>
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    Target: {batchResult.target_audience} • Tags: {batchResult.bulk_tags?.join(', ') || 'Standard'}
                  </p>
                </div>
              )}

              {/* Preview Thumbnails Grid */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 font-display">
                    Selected Files ({batchFiles.length} / 100)
                  </span>
                  {batchFiles.length > 0 && (
                    <button
                      onClick={() => setBatchFiles([])}
                      className="text-[11px] text-rose-600 hover:underline"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {batchFiles.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-[220px] overflow-y-auto pr-1">
                    {batchFiles.map((file, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-2 shadow-2xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="h-4 w-4 text-sky-600 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-900 truncate">{file.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">
                              {(file.size / 1024).toFixed(1)} KB
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => removeBatchFile(idx)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-slate-100"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 font-mono text-center py-4">
                    No files queued yet. Select up to 100 files to begin batch extraction.
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">
                Batch Engine: Fast Async PyMuPDF & Vector Embeddings
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setBatchDrawerOpen(false)}
                  className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Close
                </button>
                <button
                  onClick={handleBatchUploadSubmit}
                  disabled={batchUploading || batchFiles.length === 0}
                  className="px-4 py-2 rounded-xl bg-[#0a1128] hover:bg-slate-800 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 disabled:opacity-50"
                >
                  {batchUploading ? 'Processing Batch...' : `Upload & Ingest ${batchFiles.length} Files`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
