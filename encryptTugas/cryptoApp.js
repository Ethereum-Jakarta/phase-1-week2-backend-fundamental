const CryptoJS = require('crypto-js');

function encrypt(text, key) {
  //code
  const ciphertext = CryptoJS.AES.encrypt(text, key).toString();
  return ciphertext;
}

function decrypt(encryptedText, key) {
   //code
    const bytes = CryptoJS.AES.decrypt(encryptedText, key);
    const decryptedData = bytes.toString(CryptoJS.enc.Utf8);
    return decryptedData;
}

module.exports = { encrypt, decrypt };