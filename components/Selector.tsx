import React from 'react';

interface SelectorProps {
  label: string;
  value: string;
  options: string[];
  onChange: (val: string) => void;
}

const Selector: React.FC<SelectorProps> = ({ label, value, options, onChange }) => {
  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <div className="relative w-full">
          <select 
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full appearance-none bg-zinc-800 border-2 border-zinc-700 rounded text-xs font-mono text-center text-amber-500 py-1.5 focus:outline-none focus:border-amber-500 cursor-pointer uppercase"
          >
            {options.map(opt => (
                <option key={opt} value={opt}>{opt.replace('_', ' ')}</option>
            ))}
          </select>
          {/* Custom Arrow */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
             <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-zinc-500"></div>
          </div>
      </div>
      <span className="text-xs font-tech text-zinc-400 tracking-wider uppercase">{label}</span>
    </div>
  );
};

export default Selector;