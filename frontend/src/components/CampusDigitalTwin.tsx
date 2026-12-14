'use client';

import React, { useState } from 'react';
import { UserSession } from '@/types';
import {
  Building2,
  BookOpen,
  Cpu,
  GraduationCap,
  Utensils,
  Heart,
  Users,
  Trophy,
  MapPin,
  Activity,
  Layers,
  Search,
  CheckCircle2,
  Thermometer,
  Wind,
  Sun,
  Zap,
  Clock,
  Shield,
  Navigation,
  Compass,
  AlertTriangle,
  Radio
} from 'lucide-react';

interface CampusDigitalTwinProps {
  currentSession: UserSession;
  tenantId?: string;
}

interface BuildingData {
  id: string;
  name: string;
  code: string;
  type: 'academic' | 'lab' | 'admin' | 'library' | 'sports' | 'medical' | 'amenity';
  floors: number;
  occupancy: number;
  status: 'optimal' | 'moderate' | 'high_load' | 'maintenance';
  temp: number;
  powerKwh: number;
  activeSensors: number;
  activeEvents: string[];
  zones: string[];
  departments: string[];
  description: string;
  coordinates: { x: number; y: number };
}

const BUILDINGS: BuildingData[] = [
  {
    id: 'b-lib',
    name: 'Radhakrishnan Central Library & Archives',
    code: 'LIB-01',
    type: 'library',
    floors: 5,
    occupancy: 68,
    status: 'optimal',
    temp: 22.4,
    powerKwh: 142.8,
    activeSensors: 84,
    activeEvents: ['Rare Manuscript Exhibition (Fl 3)', 'Silent Reading Hours'],
    zones: ['Central Quad', 'Academic North'],
    departments: ['Central University Archives', 'Digital Humanities'],
    description: 'Houses 450,000 volumes, rare colonial manuscripts, and high-throughput collaborative media pods.',
    coordinates: { x: 50, y: 35 }
  },
  {
    id: 'b-turing',
    name: 'Alan Turing Center for AI & Computing',
    code: 'CS-400',
    type: 'lab',
    floors: 6,
    occupancy: 86,
    status: 'high_load',
    temp: 20.8,
    powerKwh: 389.2,
    activeSensors: 142,
    activeEvents: ['Autonomous Robotics Simulation Run', 'HPC Cluster Queue #4'],
    zones: ['Tech Plaza', 'East Wing'],
    departments: ['Computer Science', 'Machine Learning Research Lab', 'Quantum Computing Lab'],
    description: 'Equipped with liquid-cooled GPU clusters, cleanrooms, and neural network prototyping suites.',
    coordinates: { x: 75, y: 45 }
  },
  {
    id: 'b-admin',
    name: 'Nalanda Senate & Administrative Quadrangle',
    code: 'ADM-SEN',
    type: 'admin',
    floors: 4,
    occupancy: 42,
    status: 'optimal',
    temp: 23.1,
    powerKwh: 88.5,
    activeSensors: 62,
    activeEvents: ['Governing Council Budget Review', 'Deans Syndicate Meeting'],
    zones: ['Heritage Courtyard', 'South Quad'],
    departments: ['Office of the Vice-Chancellor', 'Registrar', 'Bursar & Finance Office'],
    description: 'Colonial stone quadrangle accommodating central institutional governance and ceremonial senate halls.',
    coordinates: { x: 25, y: 65 }
  },
  {
    id: 'b-bose',
    name: 'Sir J.C. Bose Life Sciences & Bio-Engineering',
    code: 'BIO-200',
    type: 'lab',
    floors: 5,
    occupancy: 74,
    status: 'moderate',
    temp: 21.6,
    powerKwh: 265.0,
    activeSensors: 110,
    activeEvents: ['Genomic Sequencing Protocol (Lab B)', 'Cellular Cryo-Electron Imaging'],
    zones: ['Science Quad', 'North Campus'],
    departments: ['Biotechnology', 'Bio-Medical Informatics', 'Molecular Biology'],
    description: 'BSL-3 biosafety certified facility with automated climate regulators and anaerobic chambers.',
    coordinates: { x: 30, y: 30 }
  },
  {
    id: 'b-raman',
    name: 'C.V. Raman Physics & Nanotechnology Pavilions',
    code: 'PHY-101',
    type: 'academic',
    floors: 4,
    occupancy: 61,
    status: 'optimal',
    temp: 22.0,
    powerKwh: 182.4,
    activeSensors: 78,
    activeEvents: ['Condensed Matter Colloquium', 'Optics Laser Calibration'],
    zones: ['Science Quad', 'North Campus'],
    departments: ['Physics', 'Materials Science', 'Applied Nanotech'],
    description: 'Vibration-isolated foundations housing electron microscopes and ultra-clean laser benches.',
    coordinates: { x: 40, y: 20 }
  },
  {
    id: 'b-aud',
    name: 'Rabindranath Tagore Convocation Hall & Arts Arena',
    code: 'AUD-MAJ',
    type: 'amenity',
    floors: 3,
    occupancy: 28,
    status: 'optimal',
    temp: 24.2,
    powerKwh: 76.1,
    activeSensors: 48,
    activeEvents: ['Symphony Rehearsal (6 PM)', 'Alumni Lifetime Fellow Induction Prep'],
    zones: ['Central Quad', 'Cultural Belt'],
    departments: ['Fine Arts', 'Musicology', 'Campus Event Operations'],
    description: '2,200-seat acoustically engineered amphitheater for commencement ceremonies and symposia.',
    coordinates: { x: 60, y: 60 }
  },
  {
    id: 'b-sports',
    name: 'Major Dhyan Chand Aquatic & Sports Complex',
    code: 'SPT-GYM',
    type: 'sports',
    floors: 2,
    occupancy: 53,
    status: 'optimal',
    temp: 24.8,
    powerKwh: 112.7,
    activeSensors: 56,
    activeEvents: ['Inter-Collegiate Rowing Briefing', 'Varsity Badminton Drills'],
    zones: ['Athletics Enclave', 'South Campus'],
    departments: ['Physical Education', 'Sports Medicine & Kinesiology'],
    description: 'Olympic 50m swimming facility, hardwood indoor courts, and biomechanics rehabilitation center.',
    coordinates: { x: 80, y: 75 }
  },
  {
    id: 'b-med',
    name: 'University Healthcare & Wellness Centre',
    code: 'MED-EMG',
    type: 'medical',
    floors: 3,
    occupancy: 35,
    status: 'optimal',
    temp: 21.0,
    powerKwh: 94.3,
    activeSensors: 64,
    activeEvents: ['Daily Preventive Screening', 'Rapid Diagnostics Clinic'],
    zones: ['Health Quad', 'South Campus'],
    departments: ['Campus Medical Services', 'Psychological Counseling Support'],
    description: '24/7 fully equipped triage and healthcare clinic serving campus students and staff.',
    coordinates: { x: 15, y: 50 }
  },
  {
    id: 'b-eng',
    name: 'Sir M. Visvesvaraya School of Civil & Mechanical Engg',
    code: 'ENG-300',
    type: 'academic',
    floors: 5,
    occupancy: 79,
    status: 'moderate',
    temp: 23.5,
    powerKwh: 220.6,
    activeSensors: 92,
    activeEvents: ['Aerodynamic Wind Tunnel Test #9', 'Structural Tensile Stress Demo'],
    zones: ['Tech Plaza', 'East Wing'],
    departments: ['Mechanical Engineering', 'Civil & Environmental Engineering'],
    description: 'Heavy machinery laboratories, structural dynamics shaker tables, and hydraulic research flumes.',
    coordinates: { x: 85, y: 25 }
  }
];

export const CampusDigitalTwin: React.FC<CampusDigitalTwinProps> = ({ currentSession }) => {
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingData>(BUILDINGS[0]);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'overview' | 'floors' | 'iot'>('overview');

  const filteredBuildings = BUILDINGS.filter((b) => {
    const matchesFilter = filterType === 'all' || b.type === filterType;
    const matchesSearch = b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.departments.some(d => d.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status: BuildingData['status']) => {
    switch (status) {
      case 'optimal':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200"><CheckCircle2 className="h-3 w-3 text-emerald-600" /> Normal Operations</span>;
      case 'moderate':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-amber-50 text-amber-800 border border-amber-200"><Activity className="h-3 w-3 text-amber-600" /> Moderate Density</span>;
      case 'high_load':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-rose-50 text-rose-800 border border-rose-200"><AlertTriangle className="h-3 w-3 text-rose-600" /> Peak Load</span>;
      case 'maintenance':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-slate-100 text-slate-800 border border-slate-300"><Shield className="h-3 w-3 text-slate-600" /> Audit Pending</span>;
    }
  };

  const getTypeIcon = (type: BuildingData['type']) => {
    switch (type) {
      case 'library': return <BookOpen className="h-4 w-4 text-[#c5a880]" />;
      case 'lab': return <Cpu className="h-4 w-4 text-sky-600" />;
      case 'academic': return <GraduationCap className="h-4 w-4 text-indigo-600" />;
      case 'admin': return <Building2 className="h-4 w-4 text-slate-700" />;
      case 'sports': return <Trophy className="h-4 w-4 text-emerald-600" />;
      case 'medical': return <Heart className="h-4 w-4 text-rose-600" />;
      case 'amenity': return <Utensils className="h-4 w-4 text-amber-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner - Institutional Editorial Look */}
      <div className="rounded-2xl border border-[#c5a880]/30 bg-gradient-to-r from-[#0a1128] via-[#101c3d] to-[#0a1128] p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Compass className="w-72 h-72 text-[#c5a880]" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono tracking-widest uppercase bg-[#c5a880]/15 text-[#e5d4bc] border border-[#c5a880]/30">
              <Layers className="h-3.5 w-3.5 text-[#c5a880]" />
              Spatial Intelligence & Twin Model
            </div>
            <h1 className="font-didot text-2xl sm:text-3xl md:text-4xl text-white font-bold tracking-tight leading-tight">
              3D Campus Digital Twin & Facility Telemetry
            </h1>
            <p className="text-slate-300 font-sans text-xs sm:text-sm leading-relaxed">
              Real-time spatial visualization of university physical infrastructure, IoT sensor grids, microclimate metrics, and live building density across 240 academic acres.
            </p>
          </div>

          {/* Quick Real-Time Telemetry Capsule */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 bg-[#0f1a36]/80 p-3 sm:p-4 rounded-xl border border-slate-700/60 shadow-inner backdrop-blur-sm">
            <div className="text-center border-r border-slate-700/60 pr-2">
              <div className="flex items-center justify-center gap-1 text-[#c5a880] text-xs font-mono">
                <Sun className="h-3.5 w-3.5" /> 28°C
              </div>
              <div className="text-[10px] text-slate-400 font-sans mt-0.5">Campus Solar</div>
            </div>
            <div className="text-center border-r border-slate-700/60 px-2">
              <div className="flex items-center justify-center gap-1 text-emerald-400 text-xs font-mono">
                <Wind className="h-3.5 w-3.5" /> AQI 42
              </div>
              <div className="text-[10px] text-slate-400 font-sans mt-0.5">Clean Air Grade</div>
            </div>
            <div className="text-center pl-2">
              <div className="flex items-center justify-center gap-1 text-sky-400 text-xs font-mono">
                <Zap className="h-3.5 w-3.5" /> 1.68 MW
              </div>
              <div className="text-[10px] text-slate-400 font-sans mt-0.5">Grid Draw</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>MONITORED REALMS</span>
            <Building2 className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">11 Pavilions</div>
          <div className="text-[11px] text-emerald-600 flex items-center gap-1 mt-1 font-sans">
            <CheckCircle2 className="h-3 w-3" /> 100% telemetry online
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>AVERAGE DENSITY</span>
            <Users className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">62.4%</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-sans">
            <Activity className="h-3 w-3 text-sky-500" /> Peak during 11:30 &ndash; 14:00
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>IOT SENSOR NODES</span>
            <Cpu className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-slate-900 mt-2">686 Active</div>
          <div className="text-[11px] text-emerald-600 flex items-center gap-1 mt-1 font-sans">
            <Radio className="h-3 w-3" /> Refreshing live
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-mono">
            <span>CAMPUS ECO INDEX</span>
            <Sun className="h-4 w-4 text-[#9a7b4f]" />
          </div>
          <div className="font-didot text-2xl font-bold text-[#9a7b4f] mt-2">94.2 / 100</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-sans">
            LEED Platinum Certified
          </div>
        </div>
      </div>

      {/* Main 2-Column Section: 3D Interactive Map & Detail Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Spatial Map Canvas (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 flex flex-col space-y-4">
          {/* Controls bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search building, laboratory, or school..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              {[
                { id: 'all', label: 'All' },
                { id: 'academic', label: 'Academic' },
                { id: 'lab', label: 'Labs' },
                { id: 'library', label: 'Library' },
                { id: 'admin', label: 'Admin' },
              ].map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setFilterType(filter.id)}
                  className={`px-3 py-1 rounded-lg font-mono text-[11px] transition-colors whitespace-nowrap ${
                    filterType === filter.id
                      ? 'bg-[#0a1128] text-[#fcfbf9] font-medium shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Isometric Campus Canvas Board */}
          <div className="relative w-full h-[400px] bg-gradient-to-b from-[#0a1128] via-[#0f1b3b] to-[#142247] rounded-xl overflow-hidden border border-slate-800 p-4 shadow-inner flex flex-col justify-between">
            {/* Grid background effect */}
            <div 
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(circle at 1px 1px, #c5a880 1px, transparent 0)',
                backgroundSize: '24px 24px'
              }}
            />

            {/* Top Canvas Label */}
            <div className="relative z-10 flex items-center justify-between text-xs font-mono text-[#c5a880]">
              <span className="flex items-center gap-1.5 bg-[#070b1a]/70 px-2.5 py-1 rounded border border-[#c5a880]/30">
                <Compass className="h-3.5 w-3.5" /> QUADRANGLE 3D TOPOLOGY
              </span>
              <span className="text-[11px] text-slate-400 bg-[#070b1a]/70 px-2 py-0.5 rounded border border-slate-700">
                Live IoT Telemetry Node Mesh
              </span>
            </div>

            {/* Buildings Isometric Map Nodes */}
            <div className="relative z-10 flex-1 my-2">
              {filteredBuildings.map((building) => {
                const isSelected = selectedBuilding.id === building.id;
                return (
                  <button
                    key={building.id}
                    onClick={() => setSelectedBuilding(building)}
                    style={{
                      left: `${building.coordinates.x}%`,
                      top: `${building.coordinates.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`absolute group transition-all duration-300 focus:outline-none ${
                      isSelected ? 'z-30 scale-110' : 'z-20 hover:scale-105'
                    }`}
                  >
                    <div className="flex flex-col items-center cursor-pointer">
                      <div className={`p-2.5 rounded-xl transition-all shadow-lg flex items-center justify-center ${
                        isSelected
                          ? 'bg-[#c5a880] text-[#0a1128] ring-4 ring-[#c5a880]/30 shadow-[#c5a880]/50'
                          : 'bg-[#18264d] text-slate-200 border border-slate-700 hover:border-[#c5a880]'
                      }`}>
                        {getTypeIcon(building.type)}
                      </div>
                      <div className={`mt-1.5 px-2 py-0.5 rounded text-[10px] font-mono tracking-wide whitespace-nowrap shadow-md ${
                        isSelected
                          ? 'bg-[#c5a880] text-[#0a1128] font-bold'
                          : 'bg-[#0a1128]/90 text-slate-300 border border-slate-700/80 group-hover:border-[#c5a880]/50'
                      }`}>
                        {building.code}
                      </div>

                      {/* Small Live Density Dot */}
                      <div className="flex items-center gap-1 mt-0.5 text-[9px] font-mono text-slate-300 bg-[#0a1128]/80 px-1.5 rounded-full">
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          building.occupancy > 80 ? 'bg-rose-500' : building.occupancy > 60 ? 'bg-amber-400' : 'bg-emerald-400'
                        }`} />
                        {building.occupancy}%
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Canvas Bottom Legend */}
            <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-400 bg-[#070b1a]/85 px-3 py-1.5 rounded-lg border border-slate-800">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> &lt;60% Normal</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> 60-80% Busy</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" /> &gt;80% Peak</span>
              </div>
              <span className="text-slate-500 hidden sm:inline">Click pavilion node to inspect</span>
            </div>
          </div>

          {/* Quick List Strip of Selected Category */}
          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-500 uppercase tracking-wider">
              Active Campus Pavilions ({filteredBuildings.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
              {filteredBuildings.map((b) => (
                <div
                  key={b.id}
                  onClick={() => setSelectedBuilding(b)}
                  className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    selectedBuilding.id === b.id
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-slate-50/70 border-slate-200/80 hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <div className={`p-1.5 rounded-lg ${selectedBuilding.id === b.id ? 'bg-[#c5a880] text-slate-900' : 'bg-white text-slate-700 border border-slate-200'}`}>
                      {getTypeIcon(b.type)}
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-medium truncate font-sans">{b.name}</div>
                      <div className="text-[10px] font-mono opacity-70">{b.code} &bull; {b.floors} Floors</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono text-xs font-semibold">
                    {b.occupancy}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Building Telemetry Inspector (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Building Header */}
            <div className="border-b border-slate-200 pb-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-medium bg-[#f4efe4] text-[#7c5b2e] border border-[#c5a880]/30 uppercase">
                  {selectedBuilding.type}
                </span>
                {getStatusBadge(selectedBuilding.status)}
              </div>
              <h2 className="font-didot text-xl text-slate-900 font-bold mt-2 leading-snug">
                {selectedBuilding.name}
              </h2>
              <div className="flex items-center gap-2 text-xs font-mono text-slate-500 mt-1">
                <MapPin className="h-3.5 w-3.5 text-[#9a7b4f]" />
                <span>{selectedBuilding.code} &bull; {selectedBuilding.zones.join(', ')}</span>
              </div>
              <p className="text-xs text-slate-600 font-sans mt-2.5 leading-relaxed">
                {selectedBuilding.description}
              </p>
            </div>

            {/* Inspector Tab Selector */}
            <div className="flex border-b border-slate-200 text-xs">
              {[
                { id: 'overview', label: 'Sensor Grid' },
                { id: 'floors', label: 'Floor Matrix' },
                { id: 'iot', label: 'Live Events' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`pb-2 px-3 font-medium transition-colors border-b-2 font-mono ${
                    activeTab === tab.id
                      ? 'border-[#0a1128] text-slate-900 font-semibold'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Sensor Grid Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                {/* Live Occupancy Gauge */}
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80">
                  <div className="flex justify-between items-center text-xs font-mono mb-1.5">
                    <span className="text-slate-600">Real-Time Occupancy</span>
                    <span className="font-bold text-slate-900">{selectedBuilding.occupancy}% capacity</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        selectedBuilding.occupancy > 80 ? 'bg-rose-500' : selectedBuilding.occupancy > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${selectedBuilding.occupancy}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1.5 flex justify-between font-sans">
                    <span>Sensors: {selectedBuilding.activeSensors} nodes</span>
                    <span>Safety egress: Clear</span>
                  </div>
                </div>

                {/* Microclimate Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center gap-1.5 text-slate-500 text-xs font-mono">
                      <Thermometer className="h-3.5 w-3.5 text-rose-500" /> Ambient Temp
                    </div>
                    <div className="font-didot text-xl font-bold text-slate-900 mt-1">
                      {selectedBuilding.temp}°C
                    </div>
                    <div className="text-[10px] text-slate-500 font-sans">HVAC automated</div>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center gap-1.5 text-slate-500 text-xs font-mono">
                      <Zap className="h-3.5 w-3.5 text-amber-500" /> Active Draw
                    </div>
                    <div className="font-didot text-xl font-bold text-slate-900 mt-1">
                      {selectedBuilding.powerKwh} kW
                    </div>
                    <div className="text-[10px] text-emerald-600 font-sans font-medium">&minus;12% vs avg</div>
                  </div>
                </div>

                {/* Resident Departments */}
                <div className="space-y-1.5">
                  <div className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                    Affiliated Schools & Laboratories
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedBuilding.departments.map((dept, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-md text-[11px] font-sans bg-slate-100 text-slate-700 border border-slate-200">
                        {dept}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Floor Matrix */}
            {activeTab === 'floors' && (
              <div className="space-y-2">
                {Array.from({ length: selectedBuilding.floors }).map((_, idx) => {
                  const floorNum = selectedBuilding.floors - idx;
                  return (
                    <div key={floorNum} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold w-12 text-slate-700">Level {floorNum}</span>
                        <span className="text-xs text-slate-600 font-sans">
                          {floorNum === 1 ? 'Lobby, Helpdesk & Security Gate' : floorNum === selectedBuilding.floors ? 'Dean Suite & Conference Chambers' : 'Lecture Theatres & Specialized Labs'}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Operational
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tab 3: Live Events */}
            {activeTab === 'iot' && (
              <div className="space-y-3">
                <div className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                  Ongoing Academic & Institutional Sessions
                </div>
                {selectedBuilding.activeEvents.map((evt, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-[#c5a880]/30 bg-[#fdfcfb] flex items-start gap-2.5">
                    <Clock className="h-4 w-4 text-[#9a7b4f] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 font-sans">{evt}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">Scheduled &bull; Synchronized via ASTRA Broadcast Hub</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Action Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-emerald-600" />
              Telemetry verified
            </div>
            <button
              onClick={() => alert(`Navigating to ${selectedBuilding.name} on campus interactive waypoint.`)}
              className="px-3.5 py-1.5 rounded-lg bg-[#0a1128] text-white hover:bg-slate-800 text-xs font-sans font-medium flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Navigation className="h-3.5 w-3.5 text-[#c5a880]" />
              Plot Waypoint
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
