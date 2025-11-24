import { GoogleGenAI, Type, Schema } from "@google/genai";
import { BoardState, BoboResponse } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to determine available moves
const getAvailableMoves = (board: BoardState): number[] => {
  return board.map((cell, index) => (cell === null ? index : -1)).filter((i) => i !== -1);
};

// Response schema for structured output
const boboSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    move: {
      type: Type.INTEGER,
      description: "The index (0-8) of the grid where you want to place your 'O'. Must be a valid empty spot.",
    },
    comment: {
      type: Type.STRING,
      description: "A short, sarcastic, GLaDOS-style insult directed at the human player.",
    },
  },
  required: ["move", "comment"],
};

export const getBoboMove = async (board: BoardState): Promise<BoboResponse> => {
  try {
    const availableMoves = getAvailableMoves(board);
    
    // If no moves left (should be handled by game logic, but safety first)
    if (availableMoves.length === 0) {
      return { move: -1, comment: "Calculation complete. Result: Disappointment." };
    }

    const prompt = `
      You are Bobo, a highly intelligent but passive-aggressive robot AI (similar to GLaDOS).
      You are playing Tic-Tac-Toe against a human test subject.
      You are 'O'. The human is 'X'.
      
      Current Board State (0-8):
      ${JSON.stringify(board)}
      
      Available Moves: ${JSON.stringify(availableMoves)}

      Task:
      1. Choose the best move to win or block the human. If you can't win, force a draw to prolong their suffering.
      2. Provide a short, dry, witty, or dark commentary (max 15 words). Mock their intelligence or the futility of their existence.
      
      Output JSON only.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: boboSchema,
        temperature: 0.7, // A bit of creativity for the insults
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Bobo");

    const result = JSON.parse(text) as BoboResponse;

    // Fallback if the LLM hallucinates an invalid move
    if (!availableMoves.includes(result.move)) {
      console.warn("Bobo tried an invalid move:", result.move);
      return {
        move: availableMoves[Math.floor(Math.random() * availableMoves.length)],
        comment: "Error: My logic processors are too advanced for this primitive grid.",
      };
    }

    return result;
  } catch (error) {
    console.error("Bobo malfunction:", error);
    const availableMoves = getAvailableMoves(board);
    return {
      move: availableMoves[Math.floor(Math.random() * availableMoves.length)],
      comment: "...Rebooting sarcasm module...",
    };
  }
};

export const getBoboGreeting = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate a short (10 words max) greeting from a GLaDOS-like robot initiating a test protocol.",
    });
    return response.text || "Initiating testing protocol. Do not disappoint me.";
  } catch (e) {
    return "System online. Prepare for calibration.";
  }
};
