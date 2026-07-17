export const files = ['a','b','c','d','e','f','g','h'];

export function posToIdx(pos){
  const file = pos[0];
  const rank = pos[1];
  return {
    col: files.indexOf(file),
    row: 8 - parseInt(rank)
  }
}

export function inBounds(r,c){ return r>=0 && r<8 && c>=0 && c<8 }

export function isWhite(p){ return '♙♖♘♗♕♔'.includes(p) }
export function isBlack(p){ return '♟♜♞♝♛♚'.includes(p) }