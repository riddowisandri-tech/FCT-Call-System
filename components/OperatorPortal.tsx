
import React, { useState } from 'react';
import { Ticket } from '../types';
import { playDispatchSound, resumeAudioContext } from '../services/audioService';
import { 
  Send, 
  Activity, 
  Settings, 
  Tag, 
  Info, 
  Pencil, 
  Zap, 
  SignalHigh,
  Hash,
  MapPin,
  PlusCircle,
  VolumeX
} from 'lucide-react';

interface OperatorPortalProps {
  availableModels: string[];
  availableLines: string[];
  availableNgReasons: string[];
  onAddModel: (model: string) => void;
  onRemoveModel: (model: string) => void;
  onAddLine: (line: string) => void;
  onRemoveLine: (line: string) => void;
  onAddNgReason: (reason: string) => void;
  onRemoveNgReason: (reason: string) => void;
  onTicketCreate: (ticket: Ticket) => void;
}

const OperatorPortal: React.FC<OperatorPortalProps> = ({ 
  availableModels, 
  availableLines,
  availableNgReasons,
  onAddModel,
  onAddLine,
  onAddNgReason,
  onTicketCreate 
}) => {
  const [model, setModel] = useState('');
  const [line, setLine] = useState('');
  const [ngId, setNgId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!model.trim() || !line.trim() || !ngId.trim()) return;

    // Mobile Unlock
    await resumeAudioContext();
    // Feedback chime for the operator
    playDispatchSound();

    setIsSubmitting(true);

    const newTicket: Ticket = {
      id: Math.random().toString(36).substr(2, 9),
      model: model.trim(),
      ngId: ngId.trim(),
      station: line.trim(),
      status: 'PENDING',
      createdAt: Date.now(),
    };

    onTicketCreate(newTicket);
    
    // Smooth reset
    setTimeout(() => {
      setIsSubmitting(false);
      setModel('');
      setLine('');
      setNgId('');
    }, 800);
  };

  const handleAddCurrentModel = () => {
    if (model.trim() && !availableModels.includes(model.trim())) {
      onAddModel(model.trim());
    }
  };

  const handleAddCurrentLine = () => {
    if (line.trim() && !availableLines.includes(line.trim())) {
      onAddLine(line.trim());
    }
  };

  const handleAddCurrentNgReason = () => {
    if (ngId.trim() && !availableNgReasons.includes(ngId.trim())) {
      onAddNgReason(ngId.trim());
    }
  };

  // Waveform simulator for the header UI
  const Waveform = () => (
    <div className="flex items-end justify-center gap-[2px] h-6 opacity-30 mt-4">
      {[...Array(45)].map((_, i) => (
        <div 
          key={i} 
          className="w-[2px] bg-red-500 rounded-full" 
          style={{ 
            height: `${20 + Math.random() * 80}%`,
          }} 
        />
      ))}
    </div>
  );

  const isFormValid = model.trim() !== '' && line.trim() !== '' && ngId.trim() !== '';
  const isNewModel = model.trim() !== '' && !availableModels.includes(model.trim());
  const isNewLine = line.trim() !== '' && !availableLines.includes(line.trim());
  const isNewNgReason = ngId.trim() !== '' && !availableNgReasons.includes(ngId.trim());

  return (
    <div className="max-w-xl mx-auto bg-white rounded-[2.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      {/* 1:1 REPLICA DARK HEADER */}
      <div className="bg-[#111827] p-8 pb-6 relative">
        <div className="flex justify-between items-start">
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-red-950/40 rounded-xl flex items-center justify-center border border-red-500/20">
              <Activity className="text-red-500" size={22} />
            </div>
            <div>
              <h2 className="text-[17px] font-black text-white tracking-wide uppercase">FCT Technician Call Ticket</h2>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Operator Console v5.5</span>
              </div>
            </div>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Signal Status</div>
            <div className="flex gap-[2px] items-center">
              {[...Array(5)].map((_, i) => (
                <div key={i} className={`w-1.5 h-3 rounded-[1px] ${i < 4 ? 'bg-red-600' : 'bg-slate-800'}`}></div>
              ))}
              <VolumeX size={14} className="text-slate-600 ml-2" />
            </div>
          </div>
        </div>
        <Waveform />
      </div>

      <div className="p-8 space-y-10">
        
        {/* 01. Machine Model */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] flex items-center gap-2">
              <Settings size={14} className="text-red-400" /> 01. Machine Model Identification
            </label>
            <span className="text-[8px] font-black text-slate-300 uppercase bg-slate-50 px-2 py-1 rounded-md border border-slate-100">Adaptive DG Enabled</span>
          </div>
          <div className="relative">
            <input 
              type="text"
              placeholder="Type model name..."
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-8 py-5 rounded-3xl bg-slate-50/50 border border-slate-100 outline-none focus:border-blue-400 focus:bg-white transition-all font-bold text-slate-700 placeholder:text-slate-300"
            />
            {isNewModel ? (
              <button onClick={handleAddCurrentModel} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-blue-500 text-white rounded-xl shadow-lg hover:bg-blue-600 transition-all flex items-center gap-2">
                <PlusCircle size={18} />
                <span className="text-[8px] font-black uppercase pr-1">Add</span>
              </button>
            ) : (
              <Pencil className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-200" size={18} />
            )}
          </div>
          {availableModels.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {availableModels.map(m => (
                <button key={m} type="button" onClick={() => setModel(m)} className={`px-4 py-2 rounded-xl border font-bold text-[10px] uppercase transition-all ${model === m ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-sm' : 'border-slate-100 bg-white text-slate-400'}`}>
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 02. Production Line */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] flex items-center gap-2">
              <Hash size={14} className="text-red-400" /> 02. Production Line Identification
            </label>
            <span className="text-[8px] font-black text-slate-300 uppercase bg-slate-50 px-2 py-1 rounded-md border border-slate-100">Geo-Lock Active</span>
          </div>
          <div className="relative">
            <input 
              type="text"
              placeholder="Type line number (e.g. Line 01)..."
              value={line}
              onChange={(e) => setLine(e.target.value)}
              className="w-full px-8 py-5 rounded-3xl bg-slate-50/50 border border-slate-100 outline-none focus:border-blue-400 focus:bg-white transition-all font-bold text-slate-700 placeholder:text-slate-300"
            />
            {isNewLine ? (
              <button onClick={handleAddCurrentLine} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-blue-500 text-white rounded-xl shadow-lg hover:bg-blue-600 transition-all flex items-center gap-2">
                <PlusCircle size={18} />
                <span className="text-[8px] font-black uppercase pr-1">Add</span>
              </button>
            ) : (
              <MapPin className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-200" size={18} />
            )}
          </div>
          {availableLines.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {availableLines.map(l => (
                <button key={l} type="button" onClick={() => setLine(l)} className={`px-4 py-2 rounded-xl border font-bold text-[10px] uppercase transition-all ${line === l ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-sm' : 'border-slate-100 bg-white text-slate-400'}`}>
                  {l}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 03. NG Diagnostic */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] flex items-center gap-2">
              <Tag size={14} className="text-red-400" /> 03. NG Diagnostic Signature
            </label>
            <span className="text-[8px] font-black text-slate-300 uppercase bg-slate-50 px-2 py-1 rounded-md border border-slate-100">Dynamic Fault Log</span>
          </div>
          <div className="relative">
            <input 
              type="text"
              placeholder="Type error code or description..."
              value={ngId}
              onChange={(e) => setNgId(e.target.value)}
              className="w-full px-8 py-5 rounded-3xl bg-slate-50/50 border border-slate-100 outline-none focus:border-blue-400 focus:bg-white transition-all font-bold text-slate-700 placeholder:text-slate-300"
            />
            {isNewNgReason ? (
              <button onClick={handleAddCurrentNgReason} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-blue-500 text-white rounded-xl shadow-lg hover:bg-blue-600 transition-all flex items-center gap-2">
                <PlusCircle size={18} />
                <span className="text-[8px] font-black uppercase pr-1">Add</span>
              </button>
            ) : (
              <Zap className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-200" size={18} />
            )}
          </div>
          {availableNgReasons.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {availableNgReasons.map(r => (
                <button key={r} type="button" onClick={() => setNgId(r)} className={`px-4 py-2 rounded-xl border font-bold text-[10px] uppercase transition-all ${ngId === r ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-sm' : 'border-slate-100 bg-white text-slate-400'}`}>
                  {r}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 1:1 REPLICA PROTOCOL BOX */}
        <div className="bg-[#eff6ff]/60 border border-[#dbeafe] rounded-3xl p-6 flex gap-4 items-start">
          <div className="w-10 h-10 bg-[#dbeafe] rounded-full flex items-center justify-center text-[#3b82f6] flex-shrink-0">
             <Info size={20} />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-black text-[#1e40af] uppercase tracking-widest">Verification Protocol</h4>
            <p className="text-[11px] font-bold text-[#1e40af] leading-tight">Pastikan model, line produksi, dan NG ID sudah tertera dengan benar.</p>
            <p className="text-[10px] font-medium text-[#60a5fa] leading-tight italic">Please ensure Machine Model, Line, and NG Identification are accurately recorded before dispatch.</p>
          </div>
        </div>

        {/* ENHANCED CALL BUTTON WITH DYNAMIC COLOR AND ANIMATION */}
        <div className="pt-4">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !isFormValid}
            className={`group relative w-full py-6 rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 transition-all duration-500 active:scale-[0.98] overflow-hidden ${
              isSubmitting
              ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
              : !isFormValid
                ? 'bg-[#f1f5f9] text-[#cbd5e1] cursor-not-allowed border border-slate-100' 
                : 'bg-red-600 text-white shadow-[0_20px_50px_rgba(220,38,38,0.4)] animate-pulse hover:bg-red-700 hover:scale-[1.02]'
            }`}
          >
            {/* Glossy Overlay for Active State */}
            {isFormValid && !isSubmitting && (
              <div className="absolute top-0 left-0 w-full h-1/2 bg-white/10 pointer-events-none" />
            )}
            
            <span className="tracking-[0.08em] uppercase drop-shadow-sm">
              {isSubmitting ? 'Transmitting...' : 'Call Technician'}
            </span>
            
            {!isSubmitting && (
              <Send 
                size={22} 
                className={`transition-all duration-700 ${
                  isFormValid 
                  ? 'translate-x-1 -translate-y-1 opacity-100 scale-110' 
                  : 'opacity-30'
                }`} 
              />
            )}
            
            {isSubmitting && <Activity className="animate-spin" />}
          </button>
          
          {/* Helper text that appears when form is valid */}
          {isFormValid && !isSubmitting && (
            <div className="text-center mt-4 animate-in fade-in slide-in-from-top-2">
              <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Ready for Dispatch Sequence</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OperatorPortal;
