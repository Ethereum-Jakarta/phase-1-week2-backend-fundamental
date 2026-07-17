export function bishopMove(board,sr,sc,tr,tc){
  if(Math.abs(tr-sr)!==Math.abs(tc-sc)) return false;
  const dr=Math.sign(tr-sr), dc=Math.sign(tc-sc);
  let r=sr+dr, c=sc+dc;
  while(r!==tr || c!==tc){
    if(board[r][c]!==' ') return false;
    r+=dr; c+=dc;
  }
  return true;
}