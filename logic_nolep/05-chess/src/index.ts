// @ts-ignore
import readline from "readline";
import chalk from "chalk";

// @ts-ignore
process.stdout.setDefaultEncoding("utf8");

type Color = "white" | "black";
type Square = { row: number; col: number };

const rl = readline.createInterface({
  // @ts-ignore
  input: process.stdin,
  // @ts-ignore
  output: process.stdout,
});

function ask(question: string): Promise<string> {
  return new Promise((resolve) =>
    rl.question(question, (a: string) => resolve(a.trim())),
  );
}

const UNICODE_PIECES: Record<string, string> = {
  wK: "♔",
  wQ: "♕",
  wR: "♖",
  wB: "♗",
  wN: "♘",
  wP: "♙",
  bK: "♚",
  bQ: "♛",
  bR: "♜",
  bB: "♝",
  bN: "♞",
  bP: "♟",
};

type PieceCode = string | null;

let board: PieceCode[][] = [
  ["bR", "bN", "bB", "bQ", "bK", "bB", "bN", "bR"],
  ["bP", "bP", "bP", "bP", "bP", "bP", "bP", "bP"],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ["wP", "wP", "wP", "wP", "wP", "wP", "wP", "wP"],
  ["wR", "wN", "wB", "wQ", "wK", "wB", "wN", "wR"],
];

let turn: Color = "white";
let enPassantTarget: Square | null = null;

function pieceColor(code: PieceCode): Color | null {
  if (!code) return null;
  return code[0] === "w" ? "white" : "black";
}

function ownPiece(code: PieceCode, color: Color): boolean {
  return pieceColor(code) === color;
}

function enemyPiece(code: PieceCode, color: Color): boolean {
  const c = pieceColor(code);
  return c !== null && c !== color;
}

function parseSquare(sq: string): Square | null {
  if (!/^[a-h][1-8]$/.test(sq)) return null;
  const col = sq.charCodeAt(0) - "a".charCodeAt(0);
  const row = 8 - parseInt(sq[1]!, 10);
  return { row, col };
}

function renderPiece(code: PieceCode): string {
  if (!code) return " ";
  const symbol = UNICODE_PIECES[code];
  return pieceColor(code) === "white"
    ? chalk.white.bold(symbol)
    : chalk.yellow.bold(symbol);
}

function printBoard(): void {
  console.log("");
  console.log(chalk.gray("    a  b  c  d  e  f  g  h"));
  console.log(chalk.gray("  +------------------------+"));
  for (let r = 0; r < 8; r++) {
    let rowStr = chalk.gray(`${8 - r} | `);
    for (let c = 0; c < 8; c++) {
      rowStr += renderPiece(board[r]![c]!) + "  ";
    }
    rowStr += chalk.gray(`| ${8 - r}`);
    console.log(rowStr);
  }
  console.log(chalk.gray("  +------------------------+"));
  console.log(chalk.gray("    a  b  c  d  e  f  g  h"));
  console.log("");
}

function pathClear(from: Square, to: Square): boolean {
  const rowStep = Math.sign(to.row - from.row);
  const colStep = Math.sign(to.col - from.col);
  let r = from.row + rowStep;
  let c = from.col + colStep;
  while (r !== to.row || c !== to.col) {
    if (board[r]![c] !== null) return false;
    r += rowStep;
    c += colStep;
  }
  return true;
}

function isLegalMove(
  code: PieceCode,
  from: Square,
  to: Square,
  color: Color,
): boolean {
  if (!code) return false;

  const dRow = to.row - from.row;
  const dCol = to.col - from.col;
  const absRow = Math.abs(dRow);
  const absCol = Math.abs(dCol);
  const target = board![to.row]![to.col];

  if (ownPiece(target!, color)) return false;

  const type = code[1]; // K, Q, R, B, N, P

  switch (type) {
    case "P": {
      const dir = color === "white" ? -1 : 1;
      const startRow = color === "white" ? 6 : 1;

      if (dCol === 0 && dRow === dir && target === null) return true;

      if (
        dCol === 0 &&
        dRow === 2 * dir &&
        from.row === startRow &&
        target === null &&
        board[from.row + dir]![from.col] === null
      ) {
        return true;
      }

      if (absCol === 1 && dRow === dir) {
        if (enemyPiece(target!, color)) return true;
        if (
          enPassantTarget &&
          to.row === enPassantTarget.row &&
          to.col === enPassantTarget.col
        ) {
          return true;
        }
      }
      return false;
    }

    case "R":
      if (dRow !== 0 && dCol !== 0) return false;
      return pathClear(from, to);

    case "N":
      return (absRow === 2 && absCol === 1) || (absRow === 1 && absCol === 2);

    case "B":
      if (absRow !== absCol) return false;
      return pathClear(from, to);

    case "Q":
      if (dRow !== 0 && dCol !== 0 && absRow !== absCol) return false;
      return pathClear(from, to);

    case "K":
      return absRow <= 1 && absCol <= 1 && (absRow !== 0 || absCol !== 0);

    default:
      return false;
  }
}

function findKing(color: Color): Square | null {
  const target = color === "white" ? "wK" : "bK";
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r]![c] === target) return { row: r, col: c };
    }
  }
  return null;
}

function isInCheck(color: Color): boolean {
  const king = findKing(color);
  if (!king) return false;
  const enemyColor: Color = color === "white" ? "black" : "white";

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const code = board[r]![c];
      if (!ownPiece(code!, enemyColor)) continue;
      if (isLegalMove(code!, { row: r, col: c }, king, enemyColor)) return true;
    }
  }
  return false;
}

function hasAnyLegalMove(color: Color): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const code = board[r]![c];
      if (!ownPiece(code!, color)) continue;

      for (let tr = 0; tr < 8; tr++) {
        for (let tc = 0; tc < 8; tc++) {
          const from: Square = { row: r, col: c };
          const to: Square = { row: tr, col: tc };
          if (from.row === to.row && from.col === to.col) continue;
          if (!isLegalMove(code!, from, to, color)) continue;

          const backup = board[to.row]![to.col];
          board![to.row]![to.col]! = code!;
          board[from.row]![from.col] = null;
          const stillInCheck = isInCheck(color);
          board[from.row]![from.col] = code!;
          board[to.row]![to.col] = backup!;

          if (!stillInCheck) return true;
        }
      }
    }
  }
  return false;
}

function movePiece(from: Square, to: Square, code: PieceCode): void {
  const type = code![1];
  const isEnPassantCapture =
    type === "P" &&
    enPassantTarget !== null &&
    to.row === enPassantTarget.row &&
    to.col === enPassantTarget.col &&
    from.col !== to.col;

  board[to.row]![to.col] = code!;
  board[from.row]![from.col] = null;

  if (isEnPassantCapture) {
    const capturedRow = code![0] === "w" ? to.row + 1 : to.row - 1;
    board[capturedRow]![to.col] = null;
  }

  if (type === "P" && Math.abs(to.row - from.row) === 2) {
    enPassantTarget = { row: (from.row + to.row) / 2, col: from.col };
  } else {
    enPassantTarget = null;
  }

  if (code === "wP" && to.row === 0) board[to.row]![to.col] = "wQ";
  if (code === "bP" && to.row === 7) board[to.row]![to.col] = "bQ";
}

async function playTurn(): Promise<void> {
  printBoard();
  const colorLabel = turn === "white" ? "Putih" : "Hitam";
  console.log(chalk.bold(`Giliran: ${colorLabel}`));

  const input = await ask("Masukkan gerakan (contoh: e2 e4), atau 'exit': ");

  if (input.toLowerCase() === "exit") {
    console.log(chalk.cyan("Game dihentikan."));
    rl.close();
    return;
  }

  const parts = input.split(/\s+/);
  if (parts.length !== 2) {
    console.log(chalk.red("Format salah! Gunakan contoh: e2 e4\n"));
    return playTurn();
  }

  const from = parseSquare(parts[0]!);
  const to = parseSquare(parts[1]!);

  if (!from || !to) {
    console.log(chalk.red("Kotak tidak valid! Gunakan format a1-h8.\n"));
    return playTurn();
  }

  const code = board[from.row]![from.col];

  if (!code) {
    console.log(chalk.red("Tidak ada bidak di kotak itu!\n"));
    return playTurn();
  }

  if (!ownPiece(code, turn)) {
    console.log(chalk.red("Itu bukan bidakmu!\n"));
    return playTurn();
  }

  if (from.row === to.row && from.col === to.col) {
    console.log(chalk.red("Kamu harus menggerakkan bidak ke kotak lain!\n"));
    return playTurn();
  }

  if (!isLegalMove(code, from, to, turn)) {
    console.log(chalk.red("Gerakan tidak sesuai aturan catur!\n"));
    return playTurn();
  }

  const backupTarget = board[to.row]![to.col];
  board[to.row]![to.col] = code;
  board[from.row]![from.col] = null;
  const selfInCheck = isInCheck(turn);
  board[from.row]![from.col] = code;
  board[to.row]![to.col] = backupTarget!;

  if (selfInCheck) {
    console.log(chalk.red("Gerakan itu membuat rajamu dalam skak!\n"));
    return playTurn();
  }

  movePiece(from, to, code);

  const nextColor: Color = turn === "white" ? "black" : "white";

  if (isInCheck(nextColor)) {
    if (!hasAnyLegalMove(nextColor)) {
      printBoard();
      console.log(
        chalk.green.bold(
          `SKAK MAT! ${turn === "white" ? "Putih" : "Hitam"} menang!`,
        ),
      );
      rl.close();
      return;
    }
    console.log(
      chalk.yellow(`${nextColor === "white" ? "Putih" : "Hitam"} sedang skak!`),
    );
  } else if (!hasAnyLegalMove(nextColor)) {
    printBoard();
    console.log(chalk.blue.bold("STALEMATE! Permainan seri."));
    rl.close();
    return;
  }

  turn = nextColor;
  await playTurn();
}

async function main(): Promise<void> {
  console.log(chalk.magenta.bold("=== CHESS CLI ==="));
  console.log("Format gerakan: <asal> <tujuan>, contoh: e2 e4");
  console.log("Ketik 'exit' untuk keluar kapan saja.\n");
  await playTurn();
}

main();
