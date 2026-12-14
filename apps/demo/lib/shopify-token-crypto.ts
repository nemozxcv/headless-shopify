import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

function getEncryptionKey(): Buffer {
  const encoded = process.env.SHOPIFY_TOKEN_ENCRYPTION_KEY;
  if (!encoded) throw new Error("SHOPIFY_TOKEN_ENCRYPTION_KEY is not configured.");
  const key = /^[a-f0-9]{64}$/i.test(encoded) ? Buffer.from(encoded, "hex") : Buffer.from(encoded, "base64");
  if (key.length !== 32) throw new Error("SHOPIFY_TOKEN_ENCRYPTION_KEY must decode to exactly 32 bytes (base64 or 64-character hex).");
  return key;
}

export function encryptShopifyToken(token: string): { ciphertext: string; iv: string; tag: string } {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return { ciphertext: ciphertext.toString("base64"), iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64") };
}

export function decryptShopifyToken(record: { ciphertext: string; iv: string; tag: string }): string {
  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), Buffer.from(record.iv, "base64"));
  decipher.setAuthTag(Buffer.from(record.tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(record.ciphertext, "base64")), decipher.final()]).toString("utf8");
}

export function hashOAuthState(state: string): string {
  return createHash("sha256").update(state).digest("hex");
}

export function isValidShopDomain(value: string): boolean {
  return /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(value);
}

export function normalizeShopDomain(value: string): string {
  return value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export function verifyShopifyOAuthHmac(params: URLSearchParams, secret: string): boolean {
  const supplied = params.get("hmac");
  if (!supplied || !/^[a-f0-9]{64}$/i.test(supplied)) return false;
  const message = [...params.entries()]
    .filter(([key]) => key !== "hmac" && key !== "signature")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  const expected = createHmac("sha256", secret).update(message).digest();
  const provided = Buffer.from(supplied, "hex");
  return expected.length === provided.length && timingSafeEqual(expected, provided);
}

export function createOAuthState(): string {
  return randomBytes(32).toString("hex");
}
