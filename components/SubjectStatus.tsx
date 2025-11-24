import React from 'react';

const SubjectStatus: React.FC = () => {
  return (
    <div className="p-1.5 md:p-4 border border-green-900/50 bg-black/80 rounded text-[9px] md:text-xs text-matrix font-mono shadow-[0_0_10px_rgba(0,50,0,0.5)] backdrop-blur-md select-none w-full transition-all duration-300">
        <div className="border-b border-green-900/50 mb-0.5 md:mb-2 pb-0.5 text-matrix font-bold tracking-wider flex justify-between">
            <span>TARGET ANALYSIS</span>
            <span className="animate-pulse text-red-500">●</span>
        </div>
        <div className="grid grid-cols-[50px_1fr] md:grid-cols-[80px_1fr] gap-y-0 md:gap-y-1 leading-tight">
            <span className="opacity-70">SUBJECT:</span> <span className="text-matrix font-bold">HUMAN #8921</span>
            <span className="opacity-70">TEST:</span> <span>COGNITIVE PATTERN</span>
            <span className="opacity-70">HAZARD:</span> <span>NEUROTOXIN [OFFLINE]</span>
            <span className="opacity-70">STATUS:</span> <span className="animate-pulse text-bobo font-bold">EXPENDABLE</span>
        </div>
    </div>
  );
};

export default SubjectStatus;