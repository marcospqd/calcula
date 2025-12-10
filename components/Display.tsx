import React, { useEffect, useRef } from 'react';

interface DisplayProps {
  value: string;
  previousValue: string;
  isAiMode: boolean;
}

export const Display: React.FC<DisplayProps> = ({ value, previousValue, isAiMode }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [value]);

  return (
    <div className="flex flex-col items-end justify-end p-6 h-40 w-full bg-transparent">
      <div className={`text-sm md:text-base font-mono transition-colors duration-300 mb-2 truncate max-w-full ${isAiMode ? 'text-accent' : 'text-slate-400'}`}>
        {isAiMode ? 'AI Assistant Mode' : previousValue}
      </div>
      <div 
        ref={scrollRef}
        className={`w-full overflow-x-auto whitespace-nowrap text-right text-5xl md:text-6xl font-light tracking-tight scrollbar-hide transition-all duration-300 ${isAiMode ? 'text-white' : value === 'Error' ? 'text-red-400' : 'text-white'}`}
      >
        {value || '0'}
      </div>
    </div>
  );
};