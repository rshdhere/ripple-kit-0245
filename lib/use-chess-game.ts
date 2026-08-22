"use client";

import { Chess, type Move, type Square } from "chess.js";
import { useCallback, useMemo, useState } from "react";

export type GameMode = "local" | "ai";
export type PlayerColor = "w" | "b";

export type GameState = {
  fen: string;
  turn: PlayerColor;
  history: Move[];
  selected: Square | null;
  legalTargets: Square[];
  lastMove: { from: Square; to: Square } | null;
  status: string;
  inCheck: boolean;
  isGameOver: boolean;
  winner: PlayerColor | "draw" | null;
  capturedWhite: string[];
  capturedBlack: string[];
  mode: GameMode;
  playerColor: PlayerColor;
};

function pieceValue(type: string): number {
  const values: Record<string, number> = {
    p: 1,
    n: 3,
    b: 3,
    r: 5,
    q: 9,
    k: 0,
  };
  return values[type] ?? 0;
}

function evaluateBoard(game: Chess, aiColor: PlayerColor): number {
  const board = game.board();
  let score = 0;
  for (const row of board) {
    for (const piece of row) {
      if (!piece) continue;
      const value = pieceValue(piece.type);
      score += piece.color === aiColor ? value : -value;
    }
  }
  if (game.isCheckmate()) {
    score += game.turn() === aiColor ? -1000 : 1000;
  }
  return score;
}

function pickAiMove(fen: string, aiColor: PlayerColor): Move | null {
  const game = new Chess(fen);
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;

  let bestScore = -Infinity;
  let bestMoves: Move[] = [];

  for (const move of moves) {
    game.move(move);
    let score = evaluateBoard(game, aiColor);

    // One-ply opponent reply peek for slightly stronger play
    const replies = game.moves({ verbose: true });
    if (replies.length > 0) {
      let worst = Infinity;
      for (const reply of replies.slice(0, 12)) {
        game.move(reply);
        worst = Math.min(worst, evaluateBoard(game, aiColor));
        game.undo();
      }
      score = worst;
    }

    game.undo();

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] ?? null;
}

function getCaptured(history: Move[]): { white: string[]; black: string[] } {
  const white: string[] = [];
  const black: string[] = [];
  for (const move of history) {
    if (move.captured) {
      if (move.color === "w") white.push(move.captured);
      else black.push(move.captured);
    }
  }
  return { white, black };
}

function deriveStatus(game: Chess): {
  status: string;
  isGameOver: boolean;
  winner: PlayerColor | "draw" | null;
  inCheck: boolean;
} {
  const inCheck = game.inCheck();
  if (game.isCheckmate()) {
    const winner = game.turn() === "w" ? "b" : "w";
    return {
      status: `Checkmate — ${winner === "w" ? "White" : "Black"} wins`,
      isGameOver: true,
      winner,
      inCheck: true,
    };
  }
  if (game.isStalemate()) {
    return { status: "Stalemate — draw", isGameOver: true, winner: "draw", inCheck: false };
  }
  if (game.isDraw()) {
    return { status: "Draw", isGameOver: true, winner: "draw", inCheck: false };
  }
  if (inCheck) {
    return {
      status: `${game.turn() === "w" ? "White" : "Black"} is in check`,
      isGameOver: false,
      winner: null,
      inCheck: true,
    };
  }
  return {
    status: `${game.turn() === "w" ? "White" : "Black"} to move`,
    isGameOver: false,
    winner: null,
    inCheck: false,
  };
}

function snapshot(
  game: Chess,
  selected: Square | null,
  mode: GameMode,
  playerColor: PlayerColor,
): GameState {
  const history = game.history({ verbose: true });
  const last = history[history.length - 1] ?? null;
  const captured = getCaptured(history);
  const meta = deriveStatus(game);
  const legalTargets = selected
    ? game.moves({ square: selected, verbose: true }).map((m) => m.to as Square)
    : [];

  return {
    fen: game.fen(),
    turn: game.turn() as PlayerColor,
    history,
    selected,
    legalTargets,
    lastMove: last ? { from: last.from, to: last.to } : null,
    status: meta.status,
    inCheck: meta.inCheck,
    isGameOver: meta.isGameOver,
    winner: meta.winner,
    capturedWhite: captured.white,
    capturedBlack: captured.black,
    mode,
    playerColor,
  };
}

export function useChessGame(initialMode: GameMode = "ai") {
  const [game] = useState(() => new Chess());
  const [selected, setSelected] = useState<Square | null>(null);
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [playerColor, setPlayerColor] = useState<PlayerColor>("w");
  const [version, setVersion] = useState(0);

  const bump = useCallback(() => setVersion((v) => v + 1), []);

  const state = useMemo(
    () => snapshot(game, selected, mode, playerColor),
    // version forces refresh after mutations
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [game, selected, mode, playerColor, version],
  );

  const runAiMove = useCallback(
    (activeMode: GameMode, humanColor: PlayerColor) => {
      if (activeMode !== "ai" || game.isGameOver()) return;
      if (game.turn() === humanColor) return;

      const move = pickAiMove(game.fen(), game.turn() as PlayerColor);
      if (move) {
        game.move(move);
        setSelected(null);
        bump();
      }
    },
    [bump, game],
  );

  const selectSquare = useCallback(
    (square: Square) => {
      if (game.isGameOver()) return;
      if (mode === "ai" && game.turn() !== playerColor) return;

      const piece = game.get(square);

      if (selected) {
        if (selected === square) {
          setSelected(null);
          return;
        }

        const legal = game.moves({ square: selected, verbose: true });
        const match = legal.find((m) => m.to === square);
        if (match) {
          const needsPromotion =
            match.piece === "p" &&
            ((match.color === "w" && square[1] === "8") ||
              (match.color === "b" && square[1] === "1"));

          game.move({
            from: selected,
            to: square,
            promotion: needsPromotion ? "q" : undefined,
          });
          setSelected(null);
          bump();
          const human = playerColor;
          const activeMode = mode;
          window.setTimeout(() => runAiMove(activeMode, human), 280);
          return;
        }

        if (piece && piece.color === game.turn()) {
          setSelected(square);
          return;
        }

        setSelected(null);
        return;
      }

      if (piece && piece.color === game.turn()) {
        setSelected(square);
      }
    },
    [bump, game, mode, playerColor, runAiMove, selected],
  );

  const reset = useCallback(
    (nextMode?: GameMode, nextColor?: PlayerColor) => {
      const activeMode = nextMode ?? mode;
      const humanColor = nextColor ?? playerColor;
      game.reset();
      setSelected(null);
      setMode(activeMode);
      setPlayerColor(humanColor);
      bump();
      if (activeMode === "ai" && humanColor === "b") {
        window.setTimeout(() => runAiMove(activeMode, humanColor), 200);
      }
    },
    [bump, game, mode, playerColor, runAiMove],
  );

  const undo = useCallback(() => {
    if (mode === "ai") {
      game.undo();
      if (game.turn() !== playerColor) game.undo();
    } else {
      game.undo();
    }
    setSelected(null);
    bump();
  }, [bump, game, mode, playerColor]);

  const setGameMode = useCallback(
    (next: GameMode) => {
      reset(next, playerColor);
    },
    [playerColor, reset],
  );

  return {
    state,
    selectSquare,
    reset,
    undo,
    setGameMode,
    setPlayerColor: (c: PlayerColor) => reset(mode, c),
    board: game.board(),
  };
}
