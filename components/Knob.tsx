
import React from 'react';

interface KnobProps {
  label: string;
  value: number;
  size?: 'sm' | 'md' | 'lg';
}

const Knob: React.FC<KnobProps> = ({ label, value, size = 'md' }) => {
  const rotation = (value / 10) * 270 - 135;
  
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  return (
    <div className="flex flex-col items-center gap-1.5 group">
      <div className={`relative ${sizes[size]} rounded-full bg-black border border-zinc-800 flex items-center justify-center shadow-2xl overflow-hidden group-hover:border-[#FF0000]/30 transition-colors`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.02)_0%,transparent_70%)] pointer-events-none" />
        
        <div 
          className="absolute w-[85%] h-[85%] rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-lg transition-transform duration-700 ease-out"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <div className="absolute top-1 w-[1.5px] h-1.5 bg-[#FF0000] rounded-full shadow-[0_0_4px_#FF0000]" />
        </div>
      </div>
      <div className="flex flex-col items-center">
        <span className="uppercase text-[6px] font-bold tracking-widest text-zinc-500 font-rock">{label}</span>
        <span className="text-[9px] font-bold text-[#FF0000] mt-0.5 font-rock text-glow-red">{value}</span>
      </div>
    </div>
  );
};

export default Knob;
