import chalk from 'chalk';

export const board = [
  ['♜','♞','♝','♛','♚','♝','♞','♜'],
  ['♟','♟','♟','♟','♟','♟','♟','♟'],
  [' ',' ',' ',' ',' ',' ',' ',' '],
  [' ',' ',' ',' ',' ',' ',' ',' '],
  [' ',' ',' ',' ',' ',' ',' ',' '],
  [' ',' ',' ',' ',' ',' ',' ',' '],
  ['♙','♙','♙','♙','♙','♙','♙','♙'],
  ['♖','♘','♗','♕','♔','♗','♘','♖']
];

export function printBoard(){
  console.clear();
  console.log(chalk.gray('    a b c d e f g h'));
  console.log(chalk.gray('  -------------------'));
  for(let i=0;i<8;i++){
    let row = chalk.gray(`${8-i} | `);
    for(let j=0;j<8;j++){
      const p = board[i][j];
      if('♙♖♘♗♕♔'.includes(p)) row += chalk.white(p)+' ';
      else if('♟♜♞♝♛♚'.includes(p)) row += chalk.yellow(p)+' ';
      else row += chalk.gray('· ') ;
    }
    row += chalk.gray(`| ${8-i}`);
    console.log(row);
  }
  console.log(chalk.gray('  -------------------'));
  console.log(chalk.gray('    a b c d e f g h'));
}

export function movePiece(sr,sc,tr,tc){
  board[tr][tc] = board[sr][sc];
  board[sr][sc] = ' ';
}