import { DES } from "crypto-js";

export function encrypt(msg: string, key: string): string {
  return DES.encrypt(msg, key).toString();
}

export function decrypt(chiper: string, key: string): string {
  return DES.decrypt(chiper, key).toString();
}
