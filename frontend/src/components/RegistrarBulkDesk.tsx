'use client';

import React, { useState } from 'react';
import { UserSession } from '@/types';
import {
  FileSpreadsheet,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Download,
  Users,
  Building,
  GraduationCap,
  ShieldCheck,
  RefreshCw,
  Search,
  ArrowRight
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';

interface RegistrarBulkDeskProps {
  currentSession: UserSession;
}

export const RegistrarBulkDesk: React.FC<RegistrarBulkDeskProps> = ({ currentSession }) => {
  const [importType, setImportType] = useState<'STUDENTS' | 'FACULTY' | 'LEADERSHIP'>('STUDENTS');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [importResult, setImportResult] = useState<any | null>(null);

  const downloadSampleTemplate = () => {
    let csvContent = '';
    if (importType === 'STUDENTS') {
      csvContent =
        'enrollment_number,full_name,email,year,semester,batch,group,section,department_id,programme_code,specialization_code\n' +
        '2026-CSE-1001,Aarav Sharma,aarav.sharma@iul.ac.in,3,6,2023-2027,DSAI,A,IU001_CSE,BTECH_CSE,AI_ML\n' +
        '2026-CSE-1002,Ananya Patel,ananya.patel@iul.ac.in,3,6,2023-2027,CCAI,B,IU001_CSE,BTECH_CSE,CLOUD_AI\n' +
        '2026-ECE-1003,Rohan Verma,rohan.verma@iul.ac.in,2,4,2024-2028,ECE-A,A,IU001_ECE,BTECH_ECE,IOT\n' +
        '2026-ME-1004,Pooja Sundaram,pooja.s@iul.ac.in,4,8,2022-2026,ME-A,A,IU001_ME,BTECH_ME,ROBOTICS\n' +
        '2026-CSE-1005,Vikram Malhotra,vikram.m@iul.ac.in,1,2,2025-2029,DSAI,C,IU001_CSE,BTECH_CSE,DATA_SCIENCE\n';
    } else if (importType === 'FACULTY') {
      csvContent =
        'institutional_id,full_name,email,role,department_id,designation,specialization\n' +
        'F-CSE-120,Dr. Neha Kulkarni,neha.k@iul.ac.in,FACULTY,IU001_CSE,Associate Professor,Distributed Systems\n' +
        'F-CSE-121,Prof. Alok Tripathi,alok.t@iul.ac.in,FACULTY,IU001_CSE,Professor,Machine Learning\n' +
        'HOD-CSE-01,Dr. A. Sharma,hodcse@iul.ac.in,HOD,IU001_CSE,Head of Department,Software Engineering\n' +
        'DEAN-ENG-01,Dr. K. Verma,deaneng@iul.ac.in,DEAN,IU001_CSE,Dean Faculty of Engg,Aerospace\n';
    } else {
      csvContent =
        'institutional_id,full_name,email,role,designation,office\n' +
        'CH-01,Hon\'ble Dr. S. W. Akhtar,chancellor@example.edu,CHANCELLOR,University Chancellor,Chancellor Secretariat\n' +
        'PC-01,Prof. Syed Nadeem Akhtar,prochancellor@example.edu,PRO_CHANCELLOR,Pro-Chancellor,Pro-Chancellor Secretariat\n' +
        'VC-01,Prof. Javed Musarrat,vc@example.edu,VICE_CHANCELLOR,Vice-Chancellor,Executive Cockpit\n' +
        'REG-01,Prof. Syed Aqeel Ahmad,registrar@example.edu,REGISTRAR,Registrar,Office of the Registrar\n' +
        'DREG-01,Dr. Tariq Mahmood,deputy_registrar@example.edu,DEPUTY_REGISTRAR,Deputy Registrar,Academic Administration\n' +
        'COE-01,Prof. A. R. Khan,coe@example.edu,COE,Controller of Examinations,Examination Confidential Wing\n' +
        'DSW-01,Prof. M. A. Beg,dsw@example.edu,DSW,Dean of Student Welfare,Student Welfare Centre\n' +
        'PROC-01,Prof. Haris Siddiqui,proctor@example.edu,PROCTOR,Chief Proctor,Proctorial Board Office\n' +
        'ADMIN-01,Campus Administrator,admin@example.edu,SUPER_ADMIN,System Administrator,Central IT\n';
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `astra_${importType.toLowerCase()}_bulk_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('import_type', importType);
      if (currentSession.department_id) {
        formData.append('default_department_id', currentSession.department_id);
      }

      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';
      const res = await fetch(`${API_BASE}/enterprise/bulk-import/csv`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${currentSession.access_token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Import failed' }));
        throw new Error(err.detail || 'Import failed');
      }

      const data = await res.json();
      setImportResult(data);
      setSelectedFile(null);
    } catch (err: any) {
      alert(err.message || 'Error processing bulk file');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 animate-dashboard-tab-in">
      <PageHeader
        badge="Registrar Desk • 15,000+ Scalable Ingestion"
        title="Bulk Student & Faculty CSV Import Desk"
        description="Onboard thousands of students or entire departmental faculty faculties in one click via standardized CSV / Excel spreadsheets. Automatically validates enrollment numbers, allocates institutional identifiers, and provisions cryptographic hashed credentials."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={downloadSampleTemplate}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
            >
              <Download className="h-4 w-4 text-slate-500" />
              Download {importType === 'STUDENTS' ? 'Student' : importType === 'FACULTY' ? 'Faculty' : 'Leadership'} CSV Template
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 6 Cols: File Upload & Controls */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              Upload Batch Spreadsheet
            </h3>
            <p className="text-xs text-slate-500">
              Supports CSV, TSV, or Excel spreadsheets with up to 15,000 rows per batch.
            </p>
          </div>

          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Target User Category
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setImportType('STUDENTS');
                    setImportResult(null);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-all ${
                    importType === 'STUDENTS'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <GraduationCap className="h-4 w-4" />
                  <span>Students (15k+)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setImportType('FACULTY');
                    setImportResult(null);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-all ${
                    importType === 'FACULTY'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  <span>Faculty & Staff</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setImportType('LEADERSHIP');
                    setImportResult(null);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-all ${
                    importType === 'LEADERSHIP'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Building className="h-4 w-4" />
                  <span>Leadership/Admin</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Upload File (.csv, .xlsx)
              </label>
              <input
                type="file"
                required
                accept=".csv,.txt"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 space-y-1.5 font-sans">
              <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Automatic Security Provisioning
              </span>
              <p className="text-[11px] leading-relaxed">
                All uploaded candidates receive an automated temporary password compliant with the Enterprise Password Policy (<code>Astra@2026</code>) and are mapped to their respective university department.
              </p>
            </div>

            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="w-full py-2.5 rounded-xl bg-[#0a1128] hover:bg-slate-800 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <UploadCloud className="h-4 w-4" />
              {uploading ? 'Processing Bulk Import...' : `Enroll Batch ${importType === 'STUDENTS' ? 'Students' : 'Faculty'}`}
            </button>
          </form>
        </div>

        {/* Right 6 Cols: Result & Preview */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 font-display">
              Ingestion Report & Provisioning Status
            </h3>
            <p className="text-xs text-slate-500">Atomic database transaction summary and error verification.</p>
          </div>

          {importResult ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900 font-display flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Batch Successfully Processed
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-800">
                    {importResult.successfully_enrolled} Enrolled
                  </span>
                </div>
                <p className="text-[11px] text-emerald-800">
                  Total rows processed: {importResult.total_rows_processed} • Failed rows: {importResult.failed_rows}
                </p>
              </div>

              {/* Sample Enrolled Table */}
              {importResult.sample_enrolled && importResult.sample_enrolled.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 font-display">
                    Sample Candidates Provisioned:
                  </span>
                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[10px]">
                        <tr>
                          <th className="p-2">Name</th>
                          <th className="p-2">Identifier / Enr No</th>
                          <th className="p-2">Email</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-sans">
                        {importResult.sample_enrolled.map((u: any, idx: number) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="p-2 font-medium text-slate-800">{u.name}</td>
                            <td className="p-2 font-mono text-slate-600">{u.identifier || 'AUTO'}</td>
                            <td className="p-2 text-slate-500 truncate">{u.email}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400 space-y-2">
              <FileSpreadsheet className="h-8 w-8 text-slate-300" />
              <p className="text-xs font-mono text-center">
                Upload a student or faculty CSV spreadsheet on the left to execute 1-click batch ingestion.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
