import { isWhite, isBlack } from "../utils.js";

export function pawnMove(board, sr, sc, tr, tc, piece) {
  const dir = isWhite(piece) ? -1 : 1;

  const start = isWhite(piece) ? 6 : 1;

  if (sc === tc && board[tr][tc] === " ") {
    if (tr === sr + dir) return true;

    if (sr === start && tr === sr + 2 * dir && board[sr + dir][sc] === " ")
      return true;
  }

  if (Math.abs(tc - sc) === 1 && tr === sr + dir) {
    if (
      board[tr][tc] !== " " &&
      (isWhite(piece) ? isBlack(board[tr][tc]) : isWhite(board[tr][tc]))
    ) {
      return true;
    }
  }

  return false;
}
