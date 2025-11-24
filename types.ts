export type Player = 'X' | 'O';
export type BoardState = (Player | null)[];

export interface BoboResponse {
  move: number;
  comment: string;
}

export type GameStatus = 'PLAYING' | 'WON' | 'DRAW' | 'LOST';

export interface ChatMessage {
  id: string;
  sender: 'SYSTEM' | 'BOBO' | 'PLAYER';
  text: string;
}
