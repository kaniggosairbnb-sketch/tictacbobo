import React, { useState, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera } from '@react-three/drei';
import { Board3D } from './components/Board3D';
import LoadingHeader from './components/LoadingHeader';
import SubjectStatus from './components/SubjectStatus';
import Terminal from './components/Terminal';
import { getBoboMove, getBoboGreeting } from './services/ai';
import { BoardState, GameStatus, ChatMessage } from './types';

// Win patterns
const WIN_PATTERNS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

export default function App() {
  const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameStatus, setGameStatus] = useState<GameStatus>('PLAYING');
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  
  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const addMessage = (sender: ChatMessage['sender'], text: string) => {
    setMessages(prev => [...prev, { id: Date.now().toString(), sender, text }]);
  };

  // 1. Initial Greeting
  useEffect(() => {
    addMessage('SYSTEM', 'Initializing Test Subject Protocol...');
    setTimeout(() => {
         getBoboGreeting().then(msg => addMessage('BOBO', msg));
    }, 1500);
  }, []);

  // Check Winner
  const checkWinner = useCallback((currentBoard: BoardState) => {
    for (const pattern of WIN_PATTERNS) {
      const [a, b, c] = pattern;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a], line: pattern };
      }
    }
    if (!currentBoard.includes(null)) return { winner: 'Draw', line: null };
    return null;
  }, []);

  // Handle Player Move
  const handleCellClick = async (index: number) => {
    if (!isPlayerTurn || board[index] || gameStatus !== 'PLAYING') return;

    // 1. Optimistic Update
    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);
    setIsPlayerTurn(false); 
    addMessage('PLAYER', `Placing marker at index ${index}...`);

    // 2. Check Win immediately
    const result = checkWinner(newBoard);
    if (result) {
        if (result.winner === 'X') {
            setGameStatus('WON');
            setWinningLine(result.line);
            addMessage('BOBO', "Impossible. You must have cheated.");
        } else {
            setGameStatus('DRAW');
            addMessage('BOBO', "A draw. How mediocre.");
        }
        return;
    }

    // 3. Trigger Bobo
    addMessage('SYSTEM', 'Bobo is thinking...');
    
    try {
        const boboResp = await getBoboMove(newBoard);
        
        // Remove 'thinking' message implicitly or just append
        addMessage('BOBO', boboResp.comment);

        // Apply Bobo Move
        const finalBoard = [...newBoard];
        finalBoard[boboResp.move] = 'O';
        setBoard(finalBoard);

        // Check Win after Bobo
        const boboResult = checkWinner(finalBoard);
        if (boboResult) {
            if (boboResult.winner === 'O') {
                setGameStatus('LOST');
                setWinningLine(boboResult.line);
                setTimeout(() => addMessage('BOBO', "As expected."), 1000);
            } else {
                setGameStatus('DRAW');
            }
        } else {
            setIsPlayerTurn(true);
        }

    } catch (e) {
        console.error(e);
        setIsPlayerTurn(true); // Fallback to let player play if API fails
    }
  };

  const handleReset = () => {
      setBoard(Array(9).fill(null));
      setGameStatus('PLAYING');
      setWinningLine(null);
      setIsPlayerTurn(true);
      setMessages([]);
      addMessage('SYSTEM', 'Board reset sequence initiated.');
      addMessage('BOBO', "Restarting... don't expect a different outcome.");
  };

  return (
    <div className="w-full h-screen bg-black text-matrix font-mono relative crt overflow-hidden select-none flex flex-col items-center">
      
      {/* 3D Scene - Full Background but controlled via Z-index */}
      <div className="absolute inset-0 z-0">
        <Canvas>
          <PerspectiveCamera makeDefault position={[0, 0, 7]} />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} color="#00ff41" />
          <pointLight position={[-10, -10, 10]} intensity={1} color="#ff3333" />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          
          <Board3D 
            board={board} 
            onCellClick={handleCellClick} 
            winningLine={winningLine}
          />
          
          <OrbitControls 
            enableZoom={false} 
            enablePan={false} 
            minPolarAngle={Math.PI / 4} 
            maxPolarAngle={Math.PI / 1.5}
            minAzimuthAngle={-Math.PI / 4}
            maxAzimuthAngle={Math.PI / 4}
          />
        </Canvas>
      </div>

      {/* UI Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none p-1 md:p-4 flex flex-col justify-between">
        
        {/* Top: Loading Header */}
        <div className="flex justify-center w-full mt-0 md:mt-8">
            <LoadingHeader />
        </div>

        {/* Center: Game Over Message (Interactive) */}
        {gameStatus !== 'PLAYING' && (
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto text-center z-50 w-full px-4">
                <div className="bg-black/90 p-6 md:p-8 border-2 border-matrix shadow-[0_0_30px_#00ff41] backdrop-blur-sm animate-pulse rounded-lg">
                    <h2 className="text-3xl md:text-5xl font-bold mb-4 tracking-tighter text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]">
                        {gameStatus === 'WON' ? 'ANOMALY DETECTED' : gameStatus === 'LOST' ? 'FAILURE CONFIRMED' : 'STALEMATE'}
                    </h2>
                    <button 
                        onClick={handleReset}
                        className="px-6 py-2 bg-matrix text-black font-bold hover:bg-white hover:text-black transition-colors uppercase tracking-widest border border-black rounded"
                    >
                        Re-Calibrate
                    </button>
                </div>
            </div>
        )}

        {/* Bottom: Chat and Status (Interactive) */}
        <div className="w-full max-w-5xl mx-auto flex flex-col md:flex-row gap-1 md:gap-4 items-end justify-between pointer-events-none">
            {/* Empty spacer for board visibility on desktop */}
            <div className="hidden md:block flex-1"></div>

            {/* Terminal and Status Column */}
            <div className="w-full md:w-96 flex flex-col gap-1 md:gap-4 pointer-events-auto mb-safe">
                <Terminal messages={messages} />
                <SubjectStatus />
            </div>
        </div>

      </div>

    </div>
  );
}