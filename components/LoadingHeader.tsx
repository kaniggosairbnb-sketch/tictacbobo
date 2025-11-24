import React, { useState, useEffect } from 'react';

const LoadingHeader: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Target duration ~80s = 80000ms
    // Update every 200ms -> 400 ticks
    // 100% / 400 ticks = 0.25% average increment per tick
    // Random factor * 0.5 averages to 0.25
    const timer = setInterval(() => {
      setProgress(old => {
        if (old >= 100) {
            clearInterval(timer);
            return 100;
        }
        return old + (Math.random() * 0.5); 
      });
    }, 200); 
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full max-w-2xl mb-1 md:mb-2 z-10 pointer-events-none select-none">
      <h1 className="text-2xl md:text-6xl font-bold text-center glitch-text mb-1 md:mb-2 tracking-tighter text-matrix" data-text="LOADING PROTOCOL">
        LOADING PROTOCOL
      </h1>
      <div className="w-full h-2 md:h-4 border border-green-700 p-0.5 rounded bg-black/50 backdrop-blur-sm">
          <div 
              className="h-full bg-matrix shadow-[0_0_10px_#0f0] transition-all duration-300 relative" 
              style={{ width: `${progress}%`}}
          >
             <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-white opacity-50 shadow-[0_0_5px_#fff]"></div>
          </div>
      </div>
      <div className="flex justify-between text-[10px] md:text-xs mt-0.5 md:mt-1 opacity-70 text-matrix font-mono">
          <span>SYS_INTEGRITY: {Math.max(0, 100 - progress * 0.2).toFixed(1)}%</span>
          <span>EST_TIME: [CALCULATING]</span>
      </div>
    </div>
  );
};

export default LoadingHeader;