
import React, { useState, useEffect } from 'react';
import { Ticket } from './types';
import OperatorPortal from './components/OperatorPortal';
import TechnicianPortal from './components/TechnicianPortal';
import Dashboard from './components/Dashboard';
import { 
  BarChart3, 
  Layout, 
  MessageSquareText, 
  Monitor, 
  Smartphone, 
  Wrench, 
  ArrowLeft,
  Activity,
  ShieldCheck,
  Radio,
  Clock,
  Cpu,
  ChevronRight,
  Database,
  Globe
} from 'lucide-react';
import { FCT_MODELS, NG_REASONS, FCT_LINES } from './constants';

const SiixLogo = ({ size = 'normal', theme = 'light' }: { size?: 'normal' | 'large', theme?: 'light' | 'dark' }) => (
  <div className={`flex flex-col items-center justify-center rounded-2xl shadow-2xl border overflow-hidden select-none transition-all ${
    theme === 'dark' ? 'bg-slate-900/50 border-white/10 backdrop-blur-md' : 'bg-white border-slate-200'
  } ${size === 'large' ? 'w-64 h-40 p-6' : 'w-24 h-16 p-2'}`}>
    <div className="relative w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 120 70" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <text x="10" y="42" className={`${theme === 'dark' ? 'fill-white' : 'fill-black'} font-bold text-[36px]`} style={{ fontFamily: 'Arial, sans-serif', letterSpacing: '-2px' }}>s</text>
        <circle cx="41" cy="14" r="5" fill="#1d5fb1" />
        <rect x="37.5" y="22" width="7" height="20" fill={theme === 'dark' ? '#fff' : '#000'} />
        <rect x="54.5" y="14" width="7" height="20" fill={theme === 'dark' ? '#fff' : '#000'} />
        <circle cx="58" cy="42" r="5" fill="#f39200" />
        <text x="70" y="42" className={`${theme === 'dark' ? 'fill-white' : 'fill-black'} font-bold text-[36px]`} style={{ fontFamily: 'Arial, sans-serif', letterSpacing: '-2px' }}>x</text>
        <text x="60" y="60" className={`${theme === 'dark' ? 'fill-slate-400' : 'fill-black'} font-serif italic font-bold text-[10px]`}>We care.</text>
      </svg>
    </div>
  </div>
);

type AppMode = 'select' | 'operator' | 'technician' | 'dashboard';

const App: React.FC = () => {
  const getInitialMode = (): AppMode => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode') as AppMode;
    return (['operator', 'technician', 'dashboard'].includes(mode)) ? mode : 'select';
  };

  const [mode, setMode] = useState<AppMode>(getInitialMode());
  const [systemUptime, setSystemUptime] = useState('00:00:00');
  
  const [availableModels, setAvailableModels] = useState<string[]>(() => {
    const saved = localStorage.getItem('andon-models');
    return saved ? JSON.parse(saved) : FCT_MODELS;
  });

  const [availableLines, setAvailableLines] = useState<string[]>(() => {
    const saved = localStorage.getItem('andon-lines');
    return saved ? JSON.parse(saved) : FCT_LINES;
  });

  const [availableNgReasons, setAvailableNgReasons] = useState<string[]>(() => {
    const saved = localStorage.getItem('andon-ng-reasons');
    return saved ? JSON.parse(saved) : NG_REASONS;
  });

  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const saved = localStorage.getItem('andon-tickets');
    return saved ? JSON.parse(saved) : [];
  });

  // Uptime Timer
  useEffect(() => {
    const startTime = Date.now();
    const timer = setInterval(() => {
      const diff = Date.now() - startTime;
      const h = Math.floor(diff / 3600000).toString().padStart(2, '0');
      const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
      const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
      setSystemUptime(`${h}:${m}:${s}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // REAL-TIME SYNC ACROSS TABS (CRITICAL FOR TV DASHBOARD)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'andon-tickets' && e.newValue) {
        setTickets(JSON.parse(e.newValue));
      }
      if (e.key === 'andon-models' && e.newValue) setAvailableModels(JSON.parse(e.newValue));
      if (e.key === 'andon-lines' && e.newValue) setAvailableLines(JSON.parse(e.newValue));
      if (e.key === 'andon-ng-reasons' && e.newValue) setAvailableNgReasons(JSON.parse(e.newValue));
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    localStorage.setItem('andon-tickets', JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    localStorage.setItem('andon-models', JSON.stringify(availableModels));
  }, [availableModels]);

  useEffect(() => {
    localStorage.setItem('andon-lines', JSON.stringify(availableLines));
  }, [availableLines]);

  useEffect(() => {
    localStorage.setItem('andon-ng-reasons', JSON.stringify(availableNgReasons));
  }, [availableNgReasons]);

  const handleTicketCreate = (newTicket: Ticket) => setTickets(prev => [newTicket, ...prev]);
  
  const handleAddModel = (m: string) => setAvailableModels(prev => [...new Set([...prev, m])]);
  const handleRemoveModel = (m: string) => setAvailableModels(prev => prev.filter(x => x !== m));
  
  const handleAddLine = (l: string) => setAvailableLines(prev => [...new Set([...prev, l])]);
  const handleRemoveLine = (l: string) => setAvailableLines(prev => prev.filter(x => x !== l));

  const handleAddNgReason = (r: string) => setAvailableNgReasons(prev => [...new Set([...prev, r])]);
  const handleRemoveNgReason = (r: string) => setAvailableNgReasons(prev => prev.filter(x => x !== r));

  const handleAcknowledge = (id: string, name: string) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'ACKNOWLEDGED', acknowledgedAt: Date.now(), technicianName: name } : t));
  };
  const handleResolve = (id: string, action: string) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'RESOLVED', resolvedAt: Date.now(), actionTaken: action } : t));
  };

  const activeCount = tickets.filter(t => t.status !== 'RESOLVED').length;

  if (mode === 'select') {
    return (
      <div className="min-h-screen bg-[#050810] flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
        {/* CYBER BACKGROUND ELEMENTS */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:60px_60px] opacity-[0.1]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#1e3a8a_0%,transparent_70%)] opacity-20"></div>
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-[2px] bg-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-[scan_8s_ease-in-out_infinite]"></div>
          </div>
        </div>

        <div className="relative z-10 w-full max-w-7xl">
          {/* TOP STATUS BAR */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-16 px-4 gap-6 animate-in fade-in zoom-in duration-1000">
            <div className="flex items-center gap-6">
               <SiixLogo size="large" theme="dark" />
               <div className="hidden md:block h-16 w-px bg-white/10"></div>
               <div className="text-left">
                  <h1 className="text-3xl font-black text-white tracking-tighter uppercase">
                    FCT <span className="text-blue-500">Andon</span>
                    <span className="block text-[10px] text-slate-500 font-bold tracking-[0.5em] mt-1 italic">Industrial Voice Network v5.5</span>
                  </h1>
               </div>
            </div>

            <div className="flex gap-4">
               <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-xl flex flex-col items-center min-w-[140px]">
                  <span className="text-[8px] font-black text-blue-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                    <Clock size={10} /> System Uptime
                  </span>
                  <span className="text-xl font-black text-white tabular-nums">{systemUptime}</span>
               </div>
               <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-xl flex flex-col items-center min-w-[140px]">
                  <span className="text-[8px] font-black text-red-500 uppercase tracking-widest mb-1 flex items-center gap-2">
                    <Radio size={10} className="animate-pulse" /> Network Load
                  </span>
                  <span className="text-xl font-black text-white tabular-nums">{activeCount} ACT</span>
               </div>
            </div>
          </div>

          {/* MAIN NAVIGATION GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
            
            {/* OPERATOR CARD */}
            <button 
              onClick={() => setMode('operator')}
              className="group relative h-[450px] bg-slate-900/40 backdrop-blur-2xl rounded-[3rem] border border-white/10 transition-all duration-700 hover:border-red-500/50 hover:bg-red-500/[0.02] flex flex-col overflow-hidden text-left"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 blur-[60px] group-hover:bg-red-500/30 transition-all duration-700"></div>
              <div className="p-10 flex-1 flex flex-col justify-between relative z-10">
                <div className="w-20 h-20 bg-red-500/10 rounded-[2rem] flex items-center justify-center text-red-500 border border-red-500/20 group-hover:scale-110 group-hover:bg-red-500 group-hover:text-white group-hover:shadow-[0_0_40px_rgba(239,68,68,0.5)] transition-all duration-500">
                  <Smartphone size={36} />
                </div>
                <div>
                  <h3 className="text-4xl font-black text-white uppercase tracking-tight mb-4">Ticket<br/><span className="text-red-500">Terminal</span></h3>
                  <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-[200px]">
                    Dispatch technician alerts with voice synthesis. Optimized for mobile use.
                  </p>
                </div>
                <div className="flex items-center gap-3 text-red-500 font-black text-[10px] uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                  Access Portal <ChevronRight size={14} />
                </div>
              </div>
              <div className="h-2 w-full bg-slate-800 mt-auto group-hover:bg-red-500 transition-colors duration-500"></div>
            </button>

            {/* TECHNICIAN CARD */}
            <button 
              onClick={() => setMode('technician')}
              className="group relative h-[450px] bg-slate-900/40 backdrop-blur-2xl rounded-[3rem] border border-white/10 transition-all duration-700 hover:border-blue-500/50 hover:bg-blue-500/[0.02] flex flex-col overflow-hidden text-left"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[60px] group-hover:bg-blue-500/30 transition-all duration-700"></div>
              <div className="p-10 flex-1 flex flex-col justify-between relative z-10">
                <div className="w-20 h-20 bg-blue-500/10 rounded-[2rem] flex items-center justify-center text-blue-500 border border-blue-500/20 group-hover:scale-110 group-hover:bg-blue-500 group-hover:text-white group-hover:shadow-[0_0_40px_rgba(59,130,246,0.5)] transition-all duration-500">
                  <Wrench size={36} />
                </div>
                <div>
                  <h3 className="text-4xl font-black text-white uppercase tracking-tight mb-4">Technician<br/><span className="text-blue-500">Console</span></h3>
                  <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-[200px]">
                    Real-time ticket response system for FCT engineering technicians.
                  </p>
                </div>
                <div className="flex items-center gap-3 text-blue-500 font-black text-[10px] uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                  Access Console <ChevronRight size={14} />
                </div>
              </div>
              <div className="h-2 w-full bg-slate-800 mt-auto group-hover:bg-blue-500 transition-colors duration-500"></div>
            </button>

            {/* DASHBOARD CARD */}
            <button 
              onClick={() => setMode('dashboard')}
              className="group relative h-[450px] bg-slate-900/40 backdrop-blur-2xl rounded-[3rem] border border-white/10 transition-all duration-700 hover:border-emerald-500/50 hover:bg-emerald-500/[0.02] flex flex-col overflow-hidden text-left"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[60px] group-hover:bg-emerald-500/30 transition-all duration-700"></div>
              <div className="p-10 flex-1 flex flex-col justify-between relative z-10">
                <div className="w-20 h-20 bg-emerald-500/10 rounded-[2rem] flex items-center justify-center text-emerald-500 border border-emerald-500/20 group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-white group-hover:shadow-[0_0_40px_rgba(16,185,129,0.5)] transition-all duration-500">
                  <Monitor size={36} />
                </div>
                <div>
                  <h3 className="text-4xl font-black text-white uppercase tracking-tight mb-4">Production<br/><span className="text-emerald-500">Dashboard</span></h3>
                  <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-[200px]">
                    Centralized audio broadcast and real-time production downtime metrics.
                  </p>
                </div>
                <div className="flex items-center gap-3 text-emerald-500 font-black text-[10px] uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                  Open Dashboard <ChevronRight size={14} />
                </div>
              </div>
              <div className="h-2 w-full bg-slate-800 mt-auto group-hover:bg-emerald-500 transition-colors duration-500"></div>
            </button>

          </div>

          {/* FOOTER SYSTEM INFO */}
          <div className="mt-20 flex flex-col md:flex-row items-center justify-between px-10 py-8 border-t border-white/5 gap-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
             <div className="flex items-center gap-10">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1 flex items-center gap-2">
                    <Database size={10} /> Database Link
                  </span>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Local-Storage Sync</span>
                </div>
                <div className="w-px h-8 bg-white/5"></div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1 flex items-center gap-2">
                    <Globe size={10} /> Server Region
                  </span>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Siix-Batam-01</span>
                </div>
             </div>

             <div className="text-center md:text-right">
                <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.5em]">Siix Electronics Indonesia &bull; Engineering Dept</p>
                <div className="flex items-center justify-center md:justify-end gap-2 mt-2">
                   <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                   <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Authorized Gateway Connection Established</span>
                </div>
             </div>
          </div>
        </div>

        <style>{`
          @keyframes scan {
            0% { transform: translateY(-100%); opacity: 0; }
            50% { opacity: 1; }
            100% { transform: translateY(100vh); opacity: 0; }
          }
          body {
            cursor: crosshair;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc]">
      <nav className="w-full md:w-24 bg-slate-900 flex md:flex-col items-center py-4 md:py-8 gap-4 md:gap-10 md:sticky md:top-0 md:h-screen z-50 shadow-2xl">
        <div className="flex-1 flex md:flex-col gap-4 md:gap-10 items-center px-4">
          <SiixLogo theme="dark" />
          
          <button 
            onClick={() => setMode('select')}
            className="p-3 md:p-4 rounded-2xl md:rounded-3xl text-slate-500 hover:text-white hover:bg-slate-800 transition-all"
            title="Switch Mode"
          >
            <ArrowLeft size={24} />
          </button>

          <div className="h-px w-8 bg-slate-800 hidden md:block"></div>
          
          <div className="flex md:flex-col gap-4">
            <button 
              onClick={() => setMode('operator')}
              className={`p-3 md:p-4 rounded-2xl md:rounded-3xl transition-all ${mode === 'operator' ? 'bg-white text-slate-900' : 'text-slate-500 hover:text-white'}`}
            >
              <MessageSquareText size={24} />
            </button>
            <button 
              onClick={() => setMode('technician')}
              className={`p-3 md:p-4 rounded-2xl md:rounded-3xl transition-all ${mode === 'technician' ? 'bg-white text-slate-900' : 'text-slate-500 hover:text-white'}`}
            >
              <Layout size={24} />
            </button>
            <button 
              onClick={() => setMode('dashboard')}
              className={`p-3 md:p-4 rounded-2xl md:rounded-3xl transition-all ${mode === 'dashboard' ? 'bg-white text-slate-900' : 'text-slate-500 hover:text-white'}`}
            >
              <BarChart3 size={24} />
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 p-4 md:p-10 max-w-7xl mx-auto w-full">
        <header className="mb-6 md:mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
              {mode === 'operator' && 'Operator Call Panel'}
              {mode === 'technician' && 'Maintenance Terminal'}
              {mode === 'dashboard' && 'Live Production TV'}
            </h1>
            <p className="text-slate-500 font-bold text-sm md:text-lg mt-1">
              Mode: <span className="uppercase text-blue-600">{mode}</span> &bull; SIIX FCT System
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">SIIX Network Active</span>
          </div>
        </header>

        <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {mode === 'operator' && (
            <OperatorPortal 
              availableModels={availableModels}
              availableLines={availableLines}
              availableNgReasons={availableNgReasons}
              onAddModel={handleAddModel}
              onRemoveModel={handleRemoveModel}
              onAddLine={handleAddLine}
              onRemoveLine={handleRemoveLine}
              onAddNgReason={handleAddNgReason}
              onRemoveNgReason={handleRemoveNgReason}
              onTicketCreate={handleTicketCreate} 
            />
          )}
          {mode === 'technician' && (
            <TechnicianPortal 
              tickets={tickets} 
              onAcknowledge={handleAcknowledge}
              onResolve={handleResolve}
            />
          )}
          {mode === 'dashboard' && (
            <Dashboard tickets={tickets} />
          )}
        </section>
      </main>
    </div>
  );
};

export default App;
