import { rookMove } from './rook.js';
import { bishopMove } from './bishop.js';

export function queenMove(board,sr,sc,tr,tc){
  return rookMove(board,sr,sc,tr,tc) || bishopMove(board,sr,sc,tr,tc);
}