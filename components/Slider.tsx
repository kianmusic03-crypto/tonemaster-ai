
import React from 'react';

interface SliderProps {
  label: string;
  value: number;
}

const Slider: React.FC<SliderProps> = ({ label, value }) => {
  const percentage = (value / 10) * 100;

  return (
    <div className="flex flex-col items-center gap-1.5 h-28">
      <div className="relative w-1.5 h-16 bg-[#1a1a1a] rounded-full border border-white/5 overflow-hidden">
        <div 
          className="absolute left-0 right-0 w-full bg-[#FF0000] rounded-full transition-all duration-500 ease-out shadow-[0_0_8px_rgba(255,0,0,0.4)]"
          style={{ height: `${percentage}%`, bottom: 0 }}
        />
      </div>
      <div className="flex flex-col items-center">
        <span className="text-[6px] font-black text-zinc-600 uppercase tracking-tighter w-8 text-center truncate">{label}</span>
        <span className="text-[8px] font-bold text-[#FF0000]">{value}</span>
      </div>
    </div>
  );
};

export default Slider;
