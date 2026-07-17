export function kingMove(sr,sc,tr,tc){
  return Math.abs(tr-sr)<=1 && Math.abs(tc-sc)<=1;
}