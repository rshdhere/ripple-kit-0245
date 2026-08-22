export type PieceColor = "w" | "b";
export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";

export const PIECE_SYMBOLS: Record<PieceColor, Record<PieceType, string>> = {
  w: { p: "♙", n: "♘", b: "♗", r: "♖", q: "♕", k: "♔" },
  b: { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" },
};

export const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
export const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"] as const;

export function squareFromCoords(file: number, rank: number): string {
  return `${FILES[file]}${RANKS[rank]}`;
}

export function isLightSquare(file: number, rank: number): boolean {
  return (file + rank) % 2 === 1;
}
