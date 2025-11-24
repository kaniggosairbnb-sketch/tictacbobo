import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float, Line } from '@react-three/drei';
import * as THREE from 'three';
import { BoardState } from '../types';

interface Board3DProps {
  board: BoardState;
  onCellClick: (index: number) => void;
  winningLine: number[] | null;
}

const XPiece = ({ position }: { position: [number, number, number] }) => {
  const group = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (group.current) {
        // Subtle float and rotation
        group.current.rotation.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.2}>
      <group position={position} ref={group}>
        {/* Neon Green X */}
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[1.4, 0.2, 0.2]} />
          <meshStandardMaterial color="#00ff41" emissive="#00ff41" emissiveIntensity={2} />
        </mesh>
        <mesh rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[1.4, 0.2, 0.2]} />
          <meshStandardMaterial color="#00ff41" emissive="#00ff41" emissiveIntensity={2} />
        </mesh>
      </group>
    </Float>
  );
};

const OPiece = ({ position }: { position: [number, number, number] }) => {
  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
      <mesh position={position}>
        <torusGeometry args={[0.5, 0.15, 16, 32]} />
        <meshStandardMaterial color="#ff3333" emissive="#ff3333" emissiveIntensity={2} />
      </mesh>
    </Float>
  );
};

interface CellProps {
  index: number;
  value: string | null;
  onClick: () => void;
}

const Cell: React.FC<CellProps> = ({ index, value, onClick }) => {
  const x = (index % 3) - 1;
  const y = 1 - Math.floor(index / 3);
  const position: [number, number, number] = [x * 1.5, y * 1.5, 0];
  const [hovered, setHover] = React.useState(false);

  return (
    <group position={position}>
        {/* Invisible hit plane for clicks */}
      <mesh 
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
        visible={false}
      >
        <planeGeometry args={[1.4, 1.4]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Grid Cell Highlight on Hover */}
      {hovered && !value && (
         <mesh position={[0,0,-0.1]}>
             <planeGeometry args={[1.3, 1.3]} />
             <meshBasicMaterial color="#00ff41" opacity={0.1} transparent />
         </mesh>
      )}

      {value === 'X' && <XPiece position={[0, 0, 0]} />}
      {value === 'O' && <OPiece position={[0, 0, 0]} />}
    </group>
  );
};

export const Board3D: React.FC<Board3DProps> = ({ board, onCellClick, winningLine }) => {
    
  // Grid Lines
  const lines = useMemo(() => {
    const points = [];
    const size = 1.5;
    const length = 2.25;
    
    // Vertical
    points.push(new THREE.Vector3(-size/2, length, 0), new THREE.Vector3(-size/2, -length, 0));
    points.push(new THREE.Vector3(size/2, length, 0), new THREE.Vector3(size/2, -length, 0));
    // Horizontal
    points.push(new THREE.Vector3(-length, size/2, 0), new THREE.Vector3(length, size/2, 0));
    points.push(new THREE.Vector3(-length, -size/2, 0), new THREE.Vector3(length, -size/2, 0));
    return points;
  }, []);

  return (
    <group>
        {/* The Grid */}
       <Line 
         points={lines} 
         color="#003300" 
         lineWidth={2} 
         transparent 
         opacity={0.5} 
       />

      {/* Cells */}
      {board.map((val, idx) => (
        <Cell key={idx} index={idx} value={val} onClick={() => onCellClick(idx)} />
      ))}

        {/* Winning Strike Line */}
        {winningLine && (
            <Line
                points={[
                    new THREE.Vector3(((winningLine[0] % 3) - 1) * 1.5, (1 - Math.floor(winningLine[0] / 3)) * 1.5, 0.5),
                    new THREE.Vector3(((winningLine[2] % 3) - 1) * 1.5, (1 - Math.floor(winningLine[2] / 3)) * 1.5, 0.5)
                ]}
                color={board[winningLine[0]] === 'X' ? '#00ff41' : '#ff3333'}
                lineWidth={10}
            />
        )}
    </group>
  );
};