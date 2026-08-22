"use client";

import type { Square } from "chess.js";
import { cn } from "@/lib/utils";
import {
  FILES,
  PIECE_SYMBOLS,
  RANKS,
  isLightSquare,
  type PieceColor,
  type PieceType,
} from "@/lib/chess-constants";

type BoardPiece = {
  type: PieceType;
  color: PieceColor;
} | null;

type ChessBoardProps = {
  board: BoardPiece[][];
  selected: Square | null;
  legalTargets: Square[];
  lastMove: { from: Square; to: Square } | null;
  inCheck: boolean;
  turn: PieceColor;
  flipped?: boolean;
  disabled?: boolean;
  onSquareClick: (square: Square) => void;
};

function findKingSquare(board: BoardPiece[][], color: PieceColor): Square | null {
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank]?.[file];
      if (piece?.type === "k" && piece.color === color) {
        return `${FILES[file]}${RANKS[rank]}` as Square;
      }
    }
  }
  return null;
}

export function ChessBoard({
  board,
  selected,
  legalTargets,
  lastMove,
  inCheck,
  turn,
  flipped = false,
  disabled = false,
  onSquareClick,
}: ChessBoardProps) {
  const kingSquare = inCheck ? findKingSquare(board, turn) : null;
  const rankOrder = flipped ? [...RANKS].reverse() : RANKS;
  const fileOrder = flipped ? [...FILES].reverse() : FILES;

  return (
    <div
      className="relative mx-auto w-full max-w-[min(92vw,560px)] select-none"
      role="grid"
      aria-label="Chess board"
    >
      <div className="overflow-hidden rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.45)] ring-1 ring-white/10">
        <div className="grid grid-cols-8">
          {rankOrder.map((rankLabel, rankIdx) =>
            fileOrder.map((fileLabel, fileIdx) => {
              const file = FILES.indexOf(fileLabel as (typeof FILES)[number]);
              const rank = RANKS.indexOf(rankLabel as (typeof RANKS)[number]);
              const square = `${fileLabel}${rankLabel}` as Square;
              const piece = board[rank]?.[file] ?? null;
              const light = isLightSquare(file, rank);
              const isSelected = selected === square;
              const isLegal = legalTargets.includes(square);
              const isLast =
                lastMove?.from === square || lastMove?.to === square;
              const isCheckSquare = kingSquare === square;
              const showRank = fileIdx === 0;
              const showFile = rankIdx === 7;

              return (
                <button
                  key={square}
                  type="button"
                  role="gridcell"
                  aria-label={`${square}${piece ? `, ${piece.color === "w" ? "white" : "black"} ${piece.type}` : ""}`}
                  disabled={disabled}
                  onClick={() => onSquareClick(square)}
                  className={cn(
                    "relative aspect-square w-full border-0 p-0 transition-[filter] duration-150",
                    light ? "bg-[var(--color-board-light)]" : "bg-[var(--color-board-dark)]",
                    isLast && "brightness-110",
                    isSelected && "bg-[var(--color-board-selected)]!",
                    isCheckSquare && "bg-[var(--color-board-check)]!",
                    !disabled && "hover:brightness-105 cursor-pointer",
                    disabled && "cursor-default",
                  )}
                >
                  {piece && (
                    <span
                      className={cn(
                        "pointer-events-none absolute inset-0 flex items-center justify-center text-[clamp(1.75rem,7vw,2.85rem)] leading-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)]",
                        piece.color === "w" ? "text-white" : "text-neutral-900",
                      )}
                      aria-hidden
                    >
                      {PIECE_SYMBOLS[piece.color][piece.type]}
                    </span>
                  )}

                  {isLegal && !piece && (
                    <span
                      className="pointer-events-none absolute left-1/2 top-1/2 size-[28%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-board-move)]/70"
                      aria-hidden
                    />
                  )}

                  {isLegal && piece && (
                    <span
                      className="pointer-events-none absolute inset-[8%] rounded-full border-[3px] border-[var(--color-board-move)]/80"
                      aria-hidden
                    />
                  )}

                  {showRank && (
                    <span
                      className={cn(
                        "pointer-events-none absolute left-1 top-0.5 text-[0.65rem] font-semibold",
                        light ? "text-[#7a5a3a]" : "text-[#f0d9b5]/90",
                      )}
                    >
                      {rankLabel}
                    </span>
                  )}
                  {showFile && (
                    <span
                      className={cn(
                        "pointer-events-none absolute bottom-0.5 right-1 text-[0.65rem] font-semibold",
                        light ? "text-[#7a5a3a]" : "text-[#f0d9b5]/90",
                      )}
                    >
                      {fileLabel}
                    </span>
                  )}
                </button>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
}
