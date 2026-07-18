import { isWhite, isBlack, inBounds } from "./utils.js";

import { pawnMove } from "./pieces/pawn.js";
import { rookMove } from "./pieces/rook.js";
import { bishopMove } from "./pieces/bishop.js";
import { knightMove } from "./pieces/knight.js";
import { queenMove } from "./pieces/queen.js";
import { kingMove } from "./pieces/king.js";

export function isValidMove(board, sr, sc, tr, tc, turn) {
  if (!inBounds(tr, tc)) return false;

  const piece = board[sr][sc];

  const target = board[tr][tc];

  if (piece === " ") return false;

  if (turn === "white" && !isWhite(piece)) return false;

  if (turn === "black" && !isBlack(piece)) return false;

  if (target !== " ") {
    if (isWhite(piece) && isWhite(target)) return false;

    if (isBlack(piece) && isBlack(target)) return false;
  }

  switch (piece) {
    case "♙":
    case "♟":
      return pawnMove(board, sr, sc, tr, tc, piece);

    case "♖":
    case "♜":
      return rookMove(board, sr, sc, tr, tc);

    case "♗":
    case "♝":
      return bishopMove(board, sr, sc, tr, tc);

    case "♘":
    case "♞":
      return knightMove(sr, sc, tr, tc);

    case "♕":
    case "♛":
      return queenMove(board, sr, sc, tr, tc);

    case "♔":
    case "♚":
      return kingMove(sr, sc, tr, tc);

    default:
      return false;
  }
}

function findKing(board, color) {
  const king = color === "white" ? "♔" : "♚";

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === king) {
        return {
          row: r,
          col: c,
        };
      }
    }
  }

  return null;
}

function canAttack(board, sr, sc, tr, tc) {
  const piece = board[sr][sc];

  switch (piece) {
    case "♙":
    case "♟":
      return pawnMove(board, sr, sc, tr, tc, piece);

    case "♖":
    case "♜":
      return rookMove(board, sr, sc, tr, tc);

    case "♗":
    case "♝":
      return bishopMove(board, sr, sc, tr, tc);

    case "♘":
    case "♞":
      return knightMove(sr, sc, tr, tc);

    case "♕":
    case "♛":
      return queenMove(board, sr, sc, tr, tc);

    case "♔":
    case "♚":
      return kingMove(sr, sc, tr, tc);

    default:
      return false;
  }
}

export function isKingInCheck(board, color) {
  const king = findKing(board, color);

  if (!king) return false;

  const enemy = color === "white" ? "black" : "white";

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];

      if (piece === " ") continue;

      if (enemy === "white" && !isWhite(piece)) continue;

      if (enemy === "black" && !isBlack(piece)) continue;

      if (canAttack(board, r, c, king.row, king.col)) {
        return true;
      }
    }
  }

  return false;
}

function hasLegalMove(board, color) {
  for (let sr = 0; sr < 8; sr++) {
    for (let sc = 0; sc < 8; sc++) {
      const piece = board[sr][sc];

      if (piece === " ") continue;

      if (color === "white" && !isWhite(piece)) continue;

      if (color === "black" && !isBlack(piece)) continue;

      for (let tr = 0; tr < 8; tr++) {
        for (let tc = 0; tc < 8; tc++) {
          if (isValidMove(board, sr, sc, tr, tc, color)) {
            const old = board[tr][tc];

            board[tr][tc] = piece;
            board[sr][sc] = " ";

            const safe = !isKingInCheck(board, color);

            board[sr][sc] = piece;
            board[tr][tc] = old;

            if (safe) return true;
          }
        }
      }
    }
  }

  return false;
}

export function isCheckMate(board, color) {
  if (!isKingInCheck(board, color)) return false;

  return !hasLegalMove(board, color);
}