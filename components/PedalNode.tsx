
import React from 'react';
import { KnobSetting, Language } from '../types';
import Knob from './Knob';
import Slider from './Slider';
import { motion } from 'framer-motion';

interface PedalNodeProps {
  name?: string;
  order: number;
  action: string;
  status: 'ACTIVE' | 'BYPASS' | 'AKTİF' | 'DEVRE DIŞI';
  uiType: 'WAH' | 'EQ' | 'BOUTIQUE' | 'STOMP';
  knobs: KnobSetting[];
  lang: Language;
}

const PedalNode: React.FC<PedalNodeProps> = ({ name = "PEDAL", order, action, status, uiType, knobs, lang }) => {
  const isBypass = status === 'BYPASS' || status === 'DEVRE DIŞI';
  const bypassLabel = lang === 'TR' ? 'DEVRE DIŞI' : 'BYPASS';

  // Different colors for different pedal types based on name
  const getPedalColor = () => {
    const n = name?.toLowerCase() || "";
    if (n.includes('overdrive')) return 'bg-amber-600';
    if (n.includes('distortion')) return 'bg-red-700';
    if (n.includes('fuzz')) return 'bg-purple-800';
    if (n.includes('delay')) return 'bg-blue-600';
    if (n.includes('reverb')) return 'bg-emerald-600';
    if (n.includes('chorus') || n.includes('flanger') || n.includes('phaser')) return 'bg-indigo-600';
    if (n.includes('compressor')) return 'bg-zinc-400';
    if (n.includes('noise gate')) return 'bg-zinc-900';
    return 'bg-zinc-800';
  };

  const renderVisuals = () => {
    if (uiType === 'WAH') {
      const position = (knobs || []).find(k => k.label.toLowerCase().includes('pos'))?.value ?? 5;
      return (
        <div className="flex flex-col items-center gap-4 py-4 w-full h-[220px]">
          <div className="relative w-20 h-48 bg-zinc-950 border-4 border-zinc-900 rounded-xl shadow-2xl flex flex-col items-center overflow-hidden p-1.5 transition-all">
            <div className="absolute top-2 w-12 h-1 bg-zinc-800 rounded-full" />
            <motion.div 
              className="w-full h-full bg-zinc-900 rounded-lg border-t-[12px] border-zinc-800 shadow-2xl origin-bottom mt-2 z-10"
              animate={{ rotateX: position * 3 }}
              style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
            >
               <div className="w-full h-full bg-[repeating-linear-gradient(0deg,#222_0px,#222_4px,#111_4px,#111_8px)] opacity-60 rounded-sm" />
               <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <span className="text-[8px] font-black text-zinc-700 rotate-90 tracking-[0.5em]">{name?.toUpperCase()}</span>
               </div>
            </motion.div>
            <div className="absolute bottom-4 flex gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
            </div>
          </div>
        </div>
      );
    }

    if (uiType === 'EQ') {
      return (
        <div className="bg-zinc-950/90 p-4 rounded-xl border border-white/5 mt-4 w-full shadow-inner flex flex-col gap-2 min-h-[160px]">
          <div className="flex gap-2 justify-center no-scrollbar overflow-x-auto w-full">
            {(knobs ?? []).map((k, i) => <Slider key={i} label={k.label} value={k.value} />)}
          </div>
          <div className="flex justify-between items-center px-2 mt-auto">
            <span className="text-[6px] font-black text-zinc-700 uppercase">Graphic EQ</span>
            <div className={`w-2 h-2 rounded-full ${isBypass ? 'bg-zinc-800' : 'bg-red-600 shadow-[0_0_8px_red]'}`} />
          </div>
        </div>
      );
    }

    const pedalClass = getPedalColor();

    return (
      <div className={`mt-4 w-full p-4 rounded-2xl ${pedalClass} border-t-2 border-white/10 shadow-2xl min-h-[160px] flex flex-col`}>
        <div className="grid grid-cols-2 gap-4 flex-grow content-start">
          {(knobs ?? []).map((k, i) => <Knob key={i} label={k.label} value={k.value} size="sm" />)}
        </div>
        <div className="mt-4 flex flex-col items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isBypass ? 'bg-black/40' : 'bg-red-500 shadow-[0_0_10px_red]'}`} />
          <div className="w-10 h-10 rounded-full bg-zinc-300 border-4 border-zinc-400 shadow-[0_4px_0_#999,0_8px_15px_rgba(0,0,0,0.5)] cursor-pointer active:translate-y-1 active:shadow-none transition-all" />
        </div>
      </div>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: order * 0.1 }}
      className={`relative flex flex-col items-center p-6 rounded-[2rem] transition-all metal-card group ${
      isBypass ? 'opacity-30 grayscale scale-95 border-zinc-900' : 'opacity-100 hover:scale-[1.05] hover:border-red-500/40'
    } w-[220px] shadow-2xl border-2 border-white/5 bg-zinc-900`}
    >
      {/* JACK INPUTS/OUTPUTS */}
      <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-3 h-8 bg-zinc-800 rounded-l-md border-y border-l border-white/5" />
      <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-3 h-8 bg-zinc-800 rounded-r-md border-y border-r border-white/5" />

      <div className={`absolute top-4 left-4 w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold border-2 transition-all font-rock ${
        isBypass ? 'border-zinc-800 text-zinc-700' : 'border-red-500 text-red-500 glow-red bg-black'
      }`}>{order}</div>

      <div className="flex flex-col items-center gap-1 mb-3">
        <h3 className={`text-sm font-rock font-black tracking-widest transition-colors ${isBypass ? 'text-zinc-600' : 'text-white group-hover:text-red-500'}`}>{name.toUpperCase()}</h3>
        {isBypass && <span className="text-[8px] font-black text-zinc-700 uppercase tracking-widest">{bypassLabel}</span>}
      </div>

      <p className="text-[8px] text-zinc-500 text-center font-bold tracking-widest uppercase leading-tight mb-3 min-h-[2.5rem] px-1 font-rock line-clamp-3 italic">"{action}"</p>

      <div className="w-full flex-grow flex items-center justify-center">{renderVisuals()}</div>
    </motion.div>
  );
};

export default PedalNode;
