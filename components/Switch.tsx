import React from 'react';

interface SwitchProps {
  label: string;
  isOn: boolean;
  onToggle: () => void;
  variant?: 'power' | 'normal';
}

const Switch: React.FC<SwitchProps> = ({ label, isOn, onToggle, variant = 'normal' }) => {
  const isPower = variant === 'power';
  const activeColor = isPower ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.6)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]';
  
  return (
    <div className="flex flex-col items-center gap-3">
       <button 
        onClick={onToggle}
        className={`
            relative w-12 h-20 rounded-lg transition-all duration-200 ease-out border-2
            ${isOn ? 'bg-zinc-800 border-zinc-600' : 'bg-zinc-900 border-zinc-700'}
            shadow-xl
        `}
       >
         {/* The Switch Handle */}
         <div className={`
            absolute left-1 right-1 h-1/2 rounded-md transition-all duration-200 border border-black/20
            ${isOn ? 'top-1 ' + activeColor : 'bottom-1 bg-zinc-600'}
         `}>
            {/* Grip lines */}
            <div className="w-full h-full flex flex-col justify-center gap-0.5 opacity-30">
                <div className="h-[1px] bg-black"></div>
                <div className="h-[1px] bg-black"></div>
                <div className="h-[1px] bg-black"></div>
            </div>
         </div>
       </button>
       <span className={`text-xs font-tech tracking-widest uppercase ${isOn && isPower ? 'text-red-400 animate-pulse' : 'text-zinc-500'}`}>
         {label}
       </span>
    </div>
  );
};

export default Switch;