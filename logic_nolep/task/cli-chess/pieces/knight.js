export function knightMove(sr,sc,tr,tc){
  const dr=Math.abs(tr-sr), dc=Math.abs(tc-sc);
  return (dr===2&&dc===1)||(dr===1&&dc===2);
}