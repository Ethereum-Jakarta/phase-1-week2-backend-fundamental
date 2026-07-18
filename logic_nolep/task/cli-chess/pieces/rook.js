export function rookMove(board,sr,sc,tr,tc){
  if(sr!==tr && sc!==tc) return false;
  const dr = Math.sign(tr-sr);
  const dc = Math.sign(tc-sc);
  let r=sr+dr, c=sc+dc;
  while(r!==tr || c!==tc){
    if(board[r][c]!==' ') return false;
    r+=dr; c+=dc;
  }
  return true;
}