import React, { useState, useEffect, useRef } from 'react';

interface KnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
  color?: string;
  steps?: boolean;
}

const Knob: React.FC<KnobProps> = ({ label, value, min, max, onChange, color = "amber", steps = false }) => {
  const [isDragging, setIsDragging] = useState(false);
  const knobRef = useRef<HTMLDivElement>(null);
  const startY = useRef<number>(0);
  const startValue = useRef<number>(0);

  // Convert value to degrees (approx -135 to 135)
  const percent = (value - min) / (max - min);
  const angle = -135 + (percent * 270);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    startY.current = e.clientY;
    startValue.current = value;
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaY = startY.current - e.clientY;
      const range = max - min;
      // Sensitivity: 200px drag = full range
      const deltaValue = (deltaY / 200) * range;
      let newValue = startValue.current + deltaValue;
      
      // Clamp
      if (newValue < min) newValue = min;
      if (newValue > max) newValue = max;
      
      if (steps) {
          newValue = Math.round(newValue);
      }

      onChange(newValue);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, max, min, onChange, steps]);

  // Color logic
  const indicatorColor = color === 'amber' ? 'bg-amber-500' : 
                         color === 'blue' ? 'bg-blue-400' : 
                         color === 'emerald' ? 'bg-emerald-400' : 'bg-rose-500';

  const shadowColor = isDragging ? 'shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'shadow-lg';

  return (
    <div className="flex flex-col items-center gap-2 select-none group">
      <div 
        ref={knobRef}
        className={`relative w-16 h-16 rounded-full bg-zinc-800 border-2 border-zinc-700 ${shadowColor} cursor-ns-resize transition-shadow ease-out duration-100 flex items-center justify-center`}
        onMouseDown={handleMouseDown}
      >
        {/* Tick marks ring (pure css decoration) */}
        <div className="absolute inset-0 rounded-full border-4 border-dashed border-zinc-600 opacity-30 pointer-events-none transform rotate-45"></div>
        
        {/* The rotating part */}
        <div 
            className="w-full h-full rounded-full relative transition-transform duration-75 ease-linear"
            style={{ transform: `rotate(${angle}deg)` }}
        >
            <div className={`absolute top-2 left-1/2 -translate-x-1/2 w-1.5 h-4 rounded-full ${indicatorColor} shadow-[0_0_8px_currentColor]`}></div>
        </div>
        
        {/* Inner Cap */}
        <div className="absolute w-8 h-8 bg-zinc-900 rounded-full shadow-inner border border-zinc-800"></div>
      </div>
      <span className="text-xs font-tech text-zinc-400 tracking-wider uppercase">{label}</span>
      <span className="text-[10px] text-zinc-600 font-mono h-3">{steps ? value : value.toFixed(2)}</span>
    </div>
  );
};

export default Knob;