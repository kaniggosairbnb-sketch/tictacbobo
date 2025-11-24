import React, { useEffect, useRef } from 'react';
import { ChatMessage } from '../types';

interface TerminalProps {
  messages: ChatMessage[];
}

const Terminal: React.FC<TerminalProps> = ({ messages }) => {
  const endRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="w-full bg-black/80 border border-matrix/50 rounded-md p-1 md:p-4 h-20 md:h-64 flex flex-col font-mono text-[9px] md:text-sm shadow-[0_0_15px_rgba(0,255,65,0.1)] backdrop-blur-md pointer-events-auto transition-all duration-300">
      {/* Terminal Header */}
      <div className="border-b border-matrix/30 mb-0.5 md:mb-2 pb-0.5 text-[9px] md:text-xs text-matrix/70 flex justify-between items-center select-none">
        <span className="uppercase tracking-wider">> SYSTEM_LOG.log</span>
        <div className="flex gap-2">
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-matrix opacity-50"></div>
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-matrix opacity-50"></div>
        </div>
      </div>

      {/* Log Content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide space-y-0.5 md:space-y-2 pr-1">
        {messages.map((msg) => (
          <div key={msg.id} className="flex gap-1 md:gap-2 leading-tight">
            <span className={`font-bold shrink-0 w-8 md:w-16 text-right opacity-80 ${
                msg.sender === 'BOBO' ? 'text-bobo' :
                msg.sender === 'PLAYER' ? 'text-blue-400' : 'text-yellow-400'
            }`}>
                [{msg.sender}]
            </span>
            <span className={`text-matrix/90 ${msg.sender === 'BOBO' ? 'italic' : ''}`}>
                {msg.sender === 'SYSTEM' ? (
                     <span className="opacity-50 text-[9px] md:text-xs">>> {msg.text}</span>
                ) : (
                    msg.text
                )}
            </span>
          </div>
        ))}
        {/* Cursor animation */}
        <div className="flex gap-1 md:gap-2 text-matrix/50 text-[9px] md:text-xs animate-pulse" ref={endRef}>
            <span className="w-8 md:w-16 text-right"></span>
            <span>_</span>
        </div>
      </div>
    </div>
  );
};

export default Terminal;