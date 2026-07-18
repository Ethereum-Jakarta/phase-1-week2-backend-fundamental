import readline from "readline";
import chalk from "chalk";

import { board, printBoard, movePiece } from "./board.js";
import { posToIdx } from "./utils.js";

import { isValidMove, isKingInCheck, isCheckMate } from "./rules.js";

let turn = "white";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function simulateMove(sr, sc, tr, tc) {
  const movingPiece = board[sr][sc];
  const capturedPiece = board[tr][tc];

  board[tr][tc] = movingPiece;
  board[sr][sc] = " ";

  return () => {
    board[sr][sc] = movingPiece;
    board[tr][tc] = capturedPiece;
  };
}

function gameLoop() {
  printBoard();

  console.log(chalk.cyan(`\nTurn: ${turn.toUpperCase()}`));

  rl.question("Move (e.g. e2 e4) or exit: ", (input) => {
    input = input.trim();

    if (input === "exit") {
      console.log(chalk.yellow("Game selesai."));

      rl.close();
      return;
    }

    const regex = /^[a-h][1-8] [a-h][1-8]$/;

    if (!regex.test(input)) {
      console.log(chalk.red("Format salah! Gunakan contoh: e2 e4"));

      return setTimeout(gameLoop, 800);
    }

    const [from, to] = input.split(" ");

    const { row: sr, col: sc } = posToIdx(from);

    const { row: tr, col: tc } = posToIdx(to);

    if (!isValidMove(board, sr, sc, tr, tc, turn)) {
      console.log(chalk.red("Move tidak valid!"));

      return setTimeout(gameLoop, 800);
    }

    const undo = simulateMove(sr, sc, tr, tc);

    if (isKingInCheck(board, turn)) {
      undo();

      console.log(chalk.red("Tidak bisa! Raja kamu sedang terancam."));

      return setTimeout(gameLoop, 800);
    }

    undo();

    movePiece(sr, sc, tr, tc);

    const enemy = turn === "white" ? "black" : "white";

    if (isCheckMate(board, enemy)) {
      printBoard();

      console.log(chalk.green(`\nCHECKMATE! ${turn.toUpperCase()} MENANG`));

      rl.close();
      return;
    }

    if (isKingInCheck(board, enemy)) {
      console.log(
        chalk.yellow(`CHECK! Raja ${enemy.toUpperCase()} sedang diserang`),
      );
    }

    turn = enemy;

    gameLoop();
  });
}

console.clear();

console.log(chalk.green("=== CLI CHESS GAME ==="));

console.log("Command: e2 e4");

console.log("Exit: exit");

setTimeout(gameLoop, 1000);
