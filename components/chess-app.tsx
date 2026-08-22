"use client";

import { ChessBoard } from "@/components/chess-board";
import { SidePanel } from "@/components/side-panel";
import { useChessGame } from "@/lib/use-chess-game";

export function ChessApp() {
  const { state, selectSquare, reset, undo, setGameMode, setPlayerColor, board } =
    useChessGame("ai");

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-12">
      <header className="text-center lg:text-left">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--color-accent)]">
          Ripple Chess
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          Play chess in the browser
        </h1>
        <p className="mt-2 max-w-xl text-[var(--color-muted)] lg:mx-0 mx-auto">
          Challenge the computer or a friend on the same device. Legal moves are
          highlighted — tap a piece, then its destination.
        </p>
      </header>

      <div className="flex flex-col items-stretch gap-6 lg:flex-row lg:items-start lg:justify-center">
        <ChessBoard
          board={board}
          selected={state.selected}
          legalTargets={state.legalTargets}
          lastMove={state.lastMove}
          inCheck={state.inCheck}
          turn={state.turn}
          flipped={state.mode === "ai" && state.playerColor === "b"}
          disabled={state.isGameOver}
          onSquareClick={selectSquare}
        />
        <SidePanel
          status={state.status}
          mode={state.mode}
          playerColor={state.playerColor}
          history={state.history}
          capturedWhite={state.capturedWhite}
          capturedBlack={state.capturedBlack}
          canUndo={state.history.length > 0}
          onModeChange={setGameMode}
          onColorChange={setPlayerColor}
          onNewGame={() => reset()}
          onUndo={undo}
        />
      </div>
    </div>
  );
}
