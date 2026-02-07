// Client-side encryption utilities using Web Crypto API (AES-256-GCM)

const ALGORITHM = "AES-GCM";
const KEY_LENGTH = 256;
const IV_LENGTH = 12; // 96 bits for GCM

export async function generateEncryptionKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey(
    { name: ALGORITHM, length: KEY_LENGTH },
    true, // extractable
    ["encrypt", "decrypt"]
  );
}

export async function exportKeyToBase64(key: CryptoKey): Promise<string> {
  const rawKey = await crypto.subtle.exportKey("raw", key);
  const bytes = new Uint8Array(rawKey);
  // URL-safe base64 encoding
  const base64 = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
  return base64;
}

export async function importKeyFromBase64(base64: string): Promise<CryptoKey> {
  // Restore standard base64
  let standardBase64 = base64.replace(/-/g, "+").replace(/_/g, "/");
  // Add padding if needed
  while (standardBase64.length % 4) {
    standardBase64 += "=";
  }
  const binaryString = atob(standardBase64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return crypto.subtle.importKey(
    "raw",
    bytes,
    { name: ALGORITHM, length: KEY_LENGTH },
    false,
    ["decrypt"]
  );
}

export async function encryptImage(
  file: File,
  key: CryptoKey
): Promise<ArrayBuffer> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const fileBuffer = await file.arrayBuffer();

  const encryptedContent = await crypto.subtle.encrypt(
    { name: ALGORITHM, iv },
    key,
    fileBuffer
  );

  // Prepend IV to encrypted data
  const result = new Uint8Array(IV_LENGTH + encryptedContent.byteLength);
  result.set(iv, 0);
  result.set(new Uint8Array(encryptedContent), IV_LENGTH);

  return result.buffer;
}

export async function decryptImage(
  encryptedData: ArrayBuffer,
  key: CryptoKey
): Promise<ArrayBuffer> {
  const dataArray = new Uint8Array(encryptedData);
  const iv = dataArray.slice(0, IV_LENGTH);
  const ciphertext = dataArray.slice(IV_LENGTH);

  return crypto.subtle.decrypt({ name: ALGORITHM, iv }, key, ciphertext);
}
