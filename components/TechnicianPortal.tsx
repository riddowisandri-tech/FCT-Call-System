
import React, { useState, useEffect, useRef } from 'react';
import { Ticket } from '../types';
import { playNewTicketAlert, playAcknowledgeSound, playResolveSound } from '../services/audioService';
import { 
  CheckCircle, 
  Clock, 
  Hammer, 
  User, 
  BellRing, 
  ShieldCheck, 
  Wrench, 
  AlertTriangle, 
  Info, 
  Loader2,
  Cpu,
  MapPin,
  CircleDot,
  X,
  ClipboardCheck,
  Zap
} from 'lucide-react';

interface TechPortalProps {
  tickets: Ticket[];
  onAcknowledge: (id: string, name: string) => void;
  onResolve: (id: string, action: string) => void;
}

const TechnicianPortal: React.FC<TechPortalProps> = ({ tickets, onAcknowledge, onResolve }) => {
  const [techName, setTechName] = useState('');
  const [resolvingTicketId, setResolvingTicketId] = useState<string | null>(null);
  const [currentActionDesc, setCurrentActionDesc] = useState('');
  const [now, setNow] = useState(Date.now());
  const prevTicketIds = useRef<Set<string>>(new Set());
  
  const activeTickets = tickets.filter(t => t.status !== 'RESOLVED');

  // Live timer for downtime counters
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const currentPendingIds = tickets
      .filter(t => t.status === 'PENDING')
      .map(t => t.id);
    
    const newArrivals = currentPendingIds.filter(id => !prevTicketIds.current.has(id));
    
    if (newArrivals.length > 0) {
      playNewTicketAlert();
    }

    prevTicketIds.current = new Set(tickets.map(t => t.id));
  }, [tickets]);

  const handleAcknowledge = (id: string) => {
    if (!techName.trim()) {
      alert("Harap masukkan nama Anda terlebih dahulu!");
      return;
    }
    playAcknowledgeSound();
    onAcknowledge(id, techName);
  };

  const openResolveModal = (id: string) => {
    setResolvingTicketId(id);
    setCurrentActionDesc('');
  };

  const handleConfirmResolve = () => {
    if (!resolvingTicketId) return;
    if (!currentActionDesc.trim()) {
      alert("Harap tuliskan tindakan perbaikan yang dilakukan.");
      return;
    }
    
    playResolveSound();
    onResolve(resolvingTicketId, currentActionDesc);
    setResolvingTicketId(null);
    setCurrentActionDesc('');
  };

  const getDurationColor = (startTime: number) => {
    const diff = (now - startTime) / 60000;
    if (diff < 5) return 'text-green-500';
    if (diff < 15) return 'text-amber-500';
    return 'text-red-600 animate-pulse';
  };

  const formatElapsed = (startTime: number) => {
    const diff = now - startTime;
    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentResolvingTicket = tickets.find(t => t.id === resolvingTicketId);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Tech Identity Header */}
      <div className="bg-white p-2 rounded-[2rem] shadow-xl border border-slate-200 flex flex-col md:flex-row items-stretch gap-2 overflow-hidden">
        <div className="flex-1 flex items-center px-6 py-4 gap-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
            <User size={24} />
          </div>
          <div className="flex-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
              Active Technician Session
            </label>
            <input 
              type="text" 
              placeholder="Enter your name..."
              value={techName}
              onChange={(e) => setTechName(e.target.value)}
              className="w-full bg-transparent text-lg font-bold text-slate-800 focus:outline-none placeholder:text-slate-300"
            />
          </div>
        </div>
        <div className="bg-slate-900 px-8 py-4 flex items-center justify-between gap-10 md:rounded-2xl text-white">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Tickets</span>
            <span className="text-3xl font-black tabular-nums">{activeTickets.length}</span>
          </div>
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
            <BellRing className={activeTickets.length > 0 ? "text-red-500 animate-bounce" : "text-slate-500"} />
          </div>
        </div>
      </div>

      {/* Tickets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {activeTickets.length === 0 ? (
          <div className="col-span-full py-32 flex flex-col items-center justify-center text-slate-400 bg-white rounded-[3rem] border-4 border-dashed border-slate-100 shadow-inner">
            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-8">
              <ShieldCheck size={56} className="text-green-500" />
            </div>
            <h3 className="text-2xl font-black text-slate-800">Operational Excellence</h3>
            <p className="text-slate-400 mt-2 font-medium">All FCT systems are currently reporting nominal status.</p>
          </div>
        ) : (
          activeTickets.map(ticket => (
            <div 
              key={ticket.id}
              className={`group relative bg-white rounded-[3rem] shadow-2xl border-2 transition-all duration-500 overflow-hidden ${
                ticket.status === 'PENDING' ? 'border-red-500' : 'border-blue-500'
              }`}
            >
              {/* Timeline Header */}
              <div className="flex items-center px-8 py-4 bg-slate-50 border-b border-slate-100 gap-4">
                <div className="flex-1 flex items-center gap-2">
                   <div className={`w-3 h-3 rounded-full ${ticket.status === 'PENDING' ? 'bg-red-500' : 'bg-slate-300'}`}></div>
                   <div className={`h-1 flex-1 rounded-full ${ticket.status === 'ACKNOWLEDGED' ? 'bg-blue-500' : 'bg-slate-200'}`}></div>
                   <div className={`w-3 h-3 rounded-full ${ticket.status === 'ACKNOWLEDGED' ? 'bg-blue-500' : 'bg-slate-300'}`}></div>
                   <div className="h-1 flex-1 rounded-full bg-slate-200"></div>
                   <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                </div>
                <div className={`text-[10px] font-black uppercase tracking-widest ${ticket.status === 'PENDING' ? 'text-red-500' : 'text-blue-500'}`}>
                  {ticket.status === 'PENDING' ? 'Awaiting Dispatch' : 'Maintenance in Progress'}
                </div>
              </div>

              {/* Status & Timer Section */}
              <div className="p-8 pb-4 flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full animate-ping ${ticket.status === 'PENDING' ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">System ID: #{ticket.id.toUpperCase()}</span>
                  </div>
                  <h2 className={`text-4xl font-black tracking-tighter ${ticket.status === 'PENDING' ? 'text-red-600' : 'text-blue-700'}`}>
                    {ticket.status === 'PENDING' ? 'CRITICAL CALL' : 'FIXING...'}
                  </h2>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Downtime Clock</div>
                  <div className={`text-3xl font-mono font-black tabular-nums ${getDurationColor(ticket.createdAt)}`}>
                    {formatElapsed(ticket.createdAt)}
                  </div>
                </div>
              </div>

              {/* Main Content Info */}
              <div className="px-8 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100 group-hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-2 text-slate-400 mb-2">
                      <MapPin size={14} />
                      <span className="text-[10px] font-black uppercase tracking-widest">Station Area</span>
                    </div>
                    <div className="text-xl font-black text-slate-800">{ticket.station}</div>
                  </div>
                  <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100 group-hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-2 text-slate-400 mb-2">
                      <Cpu size={14} />
                      <span className="text-[10px] font-black uppercase tracking-widest">Machine Model</span>
                    </div>
                    <div className="text-xl font-black text-slate-800">{ticket.model}</div>
                  </div>
                </div>

                <div className={`p-6 rounded-[2rem] border-2 shadow-inner transition-all ${
                  ticket.status === 'PENDING' ? 'bg-red-50 border-red-100' : 'bg-blue-50 border-blue-100'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <CircleDot size={14} className={ticket.status === 'PENDING' ? 'text-red-400' : 'text-blue-400'} />
                    <span className={`text-[10px] font-black uppercase tracking-widest ${ticket.status === 'PENDING' ? 'text-red-400' : 'text-blue-400'}`}>Issue Detail / NG Tag</span>
                  </div>
                  <div className={`text-2xl font-black italic tracking-tight ${ticket.status === 'PENDING' ? 'text-red-900' : 'text-blue-900'}`}>
                    "{ticket.ngId}"
                  </div>
                </div>

                {ticket.status === 'ACKNOWLEDGED' && (
                  <div className="flex items-center gap-3 px-6 py-3 bg-blue-100 text-blue-800 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-blue-200">
                    <User size={14} /> Assigned: {ticket.technicianName}
                  </div>
                )}
              </div>

              {/* Action Area */}
              <div className="p-8 pt-6">
                {ticket.status === 'PENDING' ? (
                  <button 
                    onClick={() => handleAcknowledge(ticket.id)}
                    className="w-full py-6 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 shadow-xl shadow-red-200 transition-all hover:-translate-y-1 active:translate-y-0"
                  >
                    <Hammer size={24} />
                    START RESPONSE
                  </button>
                ) : (
                  <button 
                    onClick={() => openResolveModal(ticket.id)}
                    className="w-full py-6 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 shadow-xl shadow-blue-200 transition-all hover:-translate-y-1 active:translate-y-0"
                  >
                    <CheckCircle size={24} />
                    RESOLVE ISSUE
                  </button>
                )}
              </div>

              {/* Background watermark */}
              <div className="absolute -right-12 -bottom-12 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                {ticket.status === 'PENDING' ? <AlertTriangle size={300} /> : <Wrench size={300} />}
              </div>
            </div>
          ))
        )}
      </div>

      {/* RESOLVE POPUP MODAL */}
      {resolvingTicketId && currentResolvingTicket && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300"
            onClick={() => setResolvingTicketId(null)}
          ></div>
          
          {/* Modal Content */}
          <div className="relative w-full max-w-xl bg-white rounded-[3rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 ease-out">
            
            {/* Modal Header */}
            <div className="bg-slate-900 p-8 text-white relative">
              <button 
                onClick={() => setResolvingTicketId(null)}
                className="absolute top-6 right-6 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-all"
              >
                <X size={20} />
              </button>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center">
                  <ClipboardCheck size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tight">Final Resolution</h3>
                  <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest">Documenting Maintenance Steps</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-[8px] font-black text-slate-500 uppercase block mb-0.5">Station</span>
                  <span className="text-sm font-bold text-slate-200">{currentResolvingTicket.station}</span>
                </div>
                <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-[8px] font-black text-slate-500 uppercase block mb-0.5">NG Tag</span>
                  <span className="text-sm font-bold text-slate-200">{currentResolvingTicket.ngId}</span>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-10 space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Zap size={14} className="text-blue-500" /> Maintenance Action Report
                  </label>
                  <span className="text-[8px] font-bold text-slate-300 italic">Troubleshooting Protocol v1.2</span>
                </div>
                <textarea 
                  autoFocus
                  placeholder="Describe the root cause and repair action taken (e.g., Cleaned sensor, recalibrated FCT needle)..."
                  value={currentActionDesc}
                  onChange={(e) => setCurrentActionDesc(e.target.value)}
                  className="w-full px-8 py-6 rounded-[2rem] bg-slate-50 border-2 border-slate-100 h-44 focus:border-blue-500 focus:bg-white outline-none transition-all font-bold text-slate-700 placeholder:text-slate-300 resize-none"
                />
              </div>

              <div className="pt-2 flex flex-col gap-3">
                <button 
                  onClick={handleConfirmResolve}
                  className="w-full py-6 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 shadow-xl shadow-green-100 transition-all active:scale-[0.98]"
                >
                  <CheckCircle size={24} />
                  CONFIRM RESOLUTION
                </button>
                <button 
                  onClick={() => setResolvingTicketId(null)}
                  className="w-full py-4 text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors uppercase tracking-widest"
                >
                  Cancel and Return
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TechnicianPortal;
