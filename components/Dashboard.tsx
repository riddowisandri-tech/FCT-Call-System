
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Ticket } from '../types';
import { announceCall } from '../services/geminiService';
import { playDispatchSound, resumeAudioContext } from '../services/audioService';
import { 
  Activity, 
  Zap, 
  User, 
  ShieldAlert, 
  Target, 
  ListOrdered,
  Search,
  Volume2,
  Lock,
  Unlock,
  Clock,
  Mic2
} from 'lucide-react';

interface DashboardProps {
  tickets: Ticket[];
}

const Dashboard: React.FC<DashboardProps> = ({ tickets }) => {
  const [now, setNow] = useState(Date.now());
  const [searchTerm, setSearchTerm] = useState('');
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [isAnnouncing, setIsAnnouncing] = useState(false);
  const announcedIdsRef = useRef<Set<string>>(new Set());

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- AUDIO BROADCAST LOGIC ---
  useEffect(() => {
    if (!audioEnabled || isAnnouncing) return;

    const pendingToAnnounce = tickets
      .filter(t => t.status === 'PENDING' && !announcedIdsRef.current.has(t.id))
      .sort((a, b) => Number(a.createdAt) - Number(b.createdAt));

    if (pendingToAnnounce.length > 0) {
      const nextTicket = pendingToAnnounce[0];
      
      const triggerAnnouncement = async () => {
        setIsAnnouncing(true);
        announcedIdsRef.current.add(nextTicket.id);
        
        try {
          playDispatchSound();
          await announceCall(nextTicket.station, nextTicket.model, nextTicket.ngId);
        } catch (err) {
          console.error("Announcement failed", err);
        } finally {
          setTimeout(() => setIsAnnouncing(false), 2000);
        }
      };

      triggerAnnouncement();
    }
  }, [tickets, audioEnabled, isAnnouncing]);

  const handleEnableAudio = async () => {
    await resumeAudioContext();
    setAudioEnabled(true);
    const oneMinuteAgo = Date.now() - 60000;
    tickets.forEach(t => {
      if (Number(t.createdAt) < oneMinuteAgo) {
        announcedIdsRef.current.add(t.id);
      }
    });
  };

  const formatFullTime = (ms: number) => {
    if (isNaN(ms) || ms < 0) return "00:00:00";
    const totalSeconds = Math.floor(ms / 1000);
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = Math.floor(totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const stats = useMemo(() => {
    const activeCount = tickets.filter(t => t.status !== 'RESOLVED').length;
    const totalDowntimeMs = tickets.reduce((acc, t) => {
      const start = Number(t.createdAt) || now;
      const end = t.resolvedAt ? Number(t.resolvedAt) : now;
      const duration = end - start;
      return acc + (duration > 0 ? duration : 0);
    }, 0);

    const modelMap: { [key: string]: number } = {};
    tickets.forEach(t => { if (t.model) modelMap[t.model] = (modelMap[t.model] || 0) + 1; });
    const modelData = Object.entries(modelMap).map(([name, value]) => ({ name, value }));
    const mostFrequentModel = modelData.sort((a, b) => b.value - a.value)[0]?.name || 'N/A';

    const ngMap: { [key: string]: number } = {};
    tickets.forEach(t => { if (t.ngId) ngMap[t.ngId] = (ngMap[t.ngId] || 0) + 1; });
    const ngData = Object.entries(ngMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
    const top3NG = ngData.slice(0, 3).map(item => item.name);

    return { 
      totalDowntimeMs,
      totalDowntimeStr: formatFullTime(totalDowntimeMs),
      mostFrequentModel, 
      top3NG, 
      total: tickets.length, 
      activeCount 
    };
  }, [tickets, now]);

  const filteredTickets = useMemo(() => {
    const list = [...tickets].sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
    if (!searchTerm.trim()) return list;
    const lowerSearch = searchTerm.toLowerCase();
    return list.filter(t => 
      t.station.toLowerCase().includes(lowerSearch) ||
      t.model.toLowerCase().includes(lowerSearch) ||
      t.ngId.toLowerCase().includes(lowerSearch) ||
      (t.technicianName && t.technicianName.toLowerCase().includes(lowerSearch))
    );
  }, [tickets, searchTerm]);

  return (
    <div className="space-y-8 pb-20">
      {/* MASTER AUDIO CONTROLLER */}
      {!audioEnabled ? (
        <div className="bg-red-600 p-8 rounded-[2.5rem] shadow-2xl animate-pulse flex flex-col items-center text-center gap-6 border-4 border-white">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-white">
            <Lock size={40} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tight">Audio System Locked</h2>
            <p className="text-white/80 font-bold max-w-md mx-auto mt-2">
              Browser prevents automatic sound. Please click the button below to allow voice announcements.
            </p>
          </div>
          <button 
            onClick={handleEnableAudio}
            className="px-12 py-5 bg-white text-red-600 rounded-3xl font-black text-xl hover:scale-105 transition-transform flex items-center gap-3 shadow-2xl"
          >
            <Unlock size={24} /> ACTIVATE MASTER AUDIO
          </button>
        </div>
      ) : (
        <div className={`border-2 p-4 rounded-3xl flex items-center justify-between px-8 transition-all duration-500 ${isAnnouncing ? 'bg-red-600 border-red-400 shadow-[0_0_30px_rgba(220,38,38,0.3)]' : 'bg-blue-600/10 border-blue-500/20'}`}>
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-lg transition-colors ${isAnnouncing ? 'bg-white text-red-600' : 'bg-blue-500'}`}>
              {isAnnouncing ? <Mic2 size={20} className="animate-bounce" /> : <Volume2 size={20} className="animate-pulse" />}
            </div>
            <div>
              <span className={`text-[10px] font-black uppercase tracking-widest block ${isAnnouncing ? 'text-white' : 'text-blue-500'}`}>
                {isAnnouncing ? 'Broadcasting Now' : 'System Status'}
              </span>
              <span className={`text-sm font-black uppercase ${isAnnouncing ? 'text-white' : 'text-slate-700'}`}>
                {isAnnouncing ? 'TRANSMITTING VOICE TO AREA...' : 'TV AUDIO BROADCAST ACTIVE'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isAnnouncing ? 'bg-white animate-ping' : 'bg-green-500'}`}></div>
            <span className={`text-[10px] font-bold uppercase tracking-widest ${isAnnouncing ? 'text-white' : 'text-slate-400'}`}>
              {isAnnouncing ? 'LIVE VOICE SYNTH' : 'Listening for Call Signals...'}
            </span>
          </div>
        </div>
      )}

      {/* Stats Cards Grid - 4 Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[2rem] shadow-xl border-2 border-blue-500/10 transition-all">
           <div className="flex items-center gap-2 mb-3">
             <ShieldAlert size={14} className="text-blue-500" />
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Tickets</div>
           </div>
           <div className="text-4xl font-black text-slate-900">{stats.activeCount}</div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] shadow-xl border-2 border-green-500/10 transition-all">
           <div className="flex items-center gap-2 mb-3">
             <ListOrdered size={14} className="text-green-500" />
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Top 3 NG </div>
           </div>
           <div className="space-y-1">
             {stats.top3NG.length > 0 ? stats.top3NG.map((n, i) => (
               <div key={i} className="text-[10px] font-black text-slate-700 uppercase truncate flex items-center gap-2">
                 <div className="w-1.5 h-1.5 bg-green-500 rounded-full flex-shrink-0"></div> {n}
               </div>
             )) : <span className="text-[10px] font-bold text-slate-300">NO NG DATA</span>}
           </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] shadow-xl border-2 border-amber-500/10 transition-all">
           <div className="flex items-center gap-2 mb-3">
             <Target size={14} className="text-amber-500" />
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Worst Model</div>
           </div>
           <div className="text-xl font-black text-slate-900 uppercase truncate">{stats.mostFrequentModel}</div>
        </div>

        <div className="bg-slate-900 p-6 rounded-[2rem] shadow-xl border-2 border-red-500/30 relative overflow-hidden">
           <div className="relative z-10">
             <div className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-2 flex items-center gap-2">
               <Zap size={14} className="animate-pulse" /> Cumulative Downtime
             </div>
             <div className="text-3xl font-black text-white font-mono tabular-nums">{stats.totalDowntimeStr}</div>
           </div>
           <Clock className="absolute right-[-20px] bottom-[-20px] text-white/5" size={100} />
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="px-10 py-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Transmission Log</h3>
          <div className="relative">
            <input 
              type="text"
              placeholder="Filter log..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-xs outline-none"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              <tr>
                <th className="px-10 py-6 text-left">Station</th>
                <th className="px-10 py-6 text-left">Model</th>
                <th className="px-10 py-6 text-left">Problem</th>
                <th className="px-10 py-6 text-right">Downtime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTickets.slice(0, 10).map(t => (
                <tr key={t.id} className={`${t.status === 'PENDING' ? 'bg-red-50/30' : ''}`}>
                  <td className="px-10 py-6 font-black text-slate-700">{t.station}</td>
                  <td className="px-10 py-6 font-bold text-slate-500">{t.model}</td>
                  <td className="px-10 py-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black border ${t.status === 'PENDING' ? 'bg-red-100 text-red-600 border-red-200' : 'bg-slate-100 text-slate-400'}`}>
                      {t.ngId}
                    </span>
                  </td>
                  <td className="px-10 py-6 text-right font-mono font-black text-lg tabular-nums">
                    {formatFullTime((t.resolvedAt || now) - Number(t.createdAt))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
