"use client";

import type { Move } from "chess.js";
import { PIECE_SYMBOLS, type PieceColor, type PieceType } from "@/lib/chess-constants";
import { cn } from "@/lib/utils";

type SidePanelProps = {
  status: string;
  mode: "local" | "ai";
  playerColor: PieceColor;
  history: Move[];
  capturedWhite: string[];
  capturedBlack: string[];
  canUndo: boolean;
  onModeChange: (mode: "local" | "ai") => void;
  onColorChange: (color: PieceColor) => void;
  onNewGame: () => void;
  onUndo: () => void;
};

function CapturedRow({
  pieces,
  color,
  label,
}: {
  pieces: string[];
  color: PieceColor;
  label: string;
}) {
  return (
    <div className="min-h-8">
      <p className="mb-1 text-xs uppercase tracking-wide text-[var(--color-muted)]">
        {label}
      </p>
      <div className="flex min-h-7 flex-wrap gap-0.5 text-xl leading-none">
        {pieces.length === 0 ? (
          <span className="text-sm text-[var(--color-muted)]/60">—</span>
        ) : (
          pieces.map((type, i) => (
            <span key={`${type}-${i}`} aria-hidden>
              {PIECE_SYMBOLS[color][type as PieceType]}
            </span>
          ))
        )}
      </div>
    </div>
  );
}

export function SidePanel({
  status,
  mode,
  playerColor,
  history,
  capturedWhite,
  capturedBlack,
  canUndo,
  onModeChange,
  onColorChange,
  onNewGame,
  onUndo,
}: SidePanelProps) {
  return (
    <aside className="flex w-full flex-col gap-5 rounded-2xl bg-[var(--color-surface-elevated)]/90 p-5 ring-1 ring-white/8 backdrop-blur-sm lg:max-w-sm">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-accent)]">
          Status
        </p>
        <p className="mt-1 text-lg font-semibold text-[var(--color-ink)]">{status}</p>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-muted)]">
          Mode
        </p>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["ai", "vs Computer"],
              ["local", "Local 2P"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => onModeChange(value)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                mode === value
                  ? "bg-[var(--color-accent)] text-[#1a140c]"
                  : "bg-white/5 text-[var(--color-ink)] hover:bg-white/10",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === "ai" && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-muted)]">
            You play as
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["w", "White"],
                ["b", "Black"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => onColorChange(value)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  playerColor === value
                    ? "bg-[var(--color-accent)] text-[#1a140c]"
                    : "bg-white/5 text-[var(--color-ink)] hover:bg-white/10",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onNewGame}
          className="rounded-lg bg-[var(--color-accent)] px-3 py-2.5 text-sm font-semibold text-[#1a140c] transition-colors hover:bg-[var(--color-accent-hover)]"
        >
          New game
        </button>
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="rounded-lg bg-white/5 px-3 py-2.5 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Undo
        </button>
      </div>

      <div className="space-y-3 border-t border-white/8 pt-4">
        <CapturedRow pieces={capturedWhite} color="b" label="White captured" />
        <CapturedRow pieces={capturedBlack} color="w" label="Black captured" />
      </div>

      <div className="flex min-h-40 flex-1 flex-col border-t border-white/8 pt-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-muted)]">
          Moves
        </p>
        <ol className="max-h-48 flex-1 space-y-1 overflow-y-auto pr-1 text-sm text-[var(--color-ink)]/90">
          {history.length === 0 && (
            <li className="text-[var(--color-muted)]">No moves yet</li>
          )}
          {Array.from({ length: Math.ceil(history.length / 2) }, (_, i) => {
            const white = history[i * 2];
            const black = history[i * 2 + 1];
            return (
              <li
                key={i}
                className="grid grid-cols-[2rem_1fr_1fr] gap-2 rounded-md px-1 py-0.5 odd:bg-white/[0.03]"
              >
                <span className="text-[var(--color-muted)]">{i + 1}.</span>
                <span className="font-mono">{white?.san ?? ""}</span>
                <span className="font-mono">{black?.san ?? ""}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </aside>
  );
}
