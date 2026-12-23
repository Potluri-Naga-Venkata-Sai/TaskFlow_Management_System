import crypto from 'node:crypto';

const JWT_FALLBACK_DEV_SECRET = 'taskflow-local-dev-secret-change-in-production';
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getJwtSecret() {
  return process.env.JWT_SECRET || JWT_FALLBACK_DEV_SECRET;
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input) {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

/**
 * Hash a plaintext password using Node's built-in scrypt KDF with a random 16-byte salt.
 * Format: "<saltHex>:<derivedKeyHex>"
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

/**
 * Verify a plaintext password against a stored "<saltHex>:<derivedKeyHex>" hash
 * using timing-safe equality to prevent timing attacks.
 */
export function verifyPassword(password, storedHash) {
  if (!password || !storedHash || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  const expectedKey = Buffer.from(keyHex, 'hex');
  const derivedKey = crypto.scryptSync(password, salt, expectedKey.length);
  if (expectedKey.length !== derivedKey.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedKey, derivedKey);
}

/**
 * Sign a standard HS256 JWT token using Node's built-in crypto module.
 */
export function signAuthToken(payload) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + TOKEN_TTL_SECONDS,
    })
  );
  const signingInput = `${header}.${body}`;
  const signature = crypto
    .createHmac('sha256', getJwtSecret())
    .update(signingInput)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${signingInput}.${signature}`;
}

/**
 * Verify an HS256 JWT token and return its decoded payload, or null if invalid/expired.
 */
export function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const signingInput = `${header}.${body}`;
  const expectedSig = crypto
    .createHmac('sha256', getJwtSecret())
    .update(signingInput)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(base64UrlDecode(body));
    const now = Math.floor(Date.now() / 1000);
    if (!decoded.exp || decoded.exp <= now) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Generate a 6-digit numeric reset code and its SHA-256 hash.
 */
export function generateResetCode() {
  const code = String(crypto.randomInt(100000, 999999));
  const hash = hashResetCode(code);
  return { code, hash };
}

export function hashResetCode(code) {
  return crypto.createHash('sha256').update(String(code).trim()).digest('hex');
}

export function verifyResetCode(inputCode, storedHash) {
  if (!inputCode || !storedHash) return false;
  const candidateBuf = Buffer.from(hashResetCode(inputCode), 'hex');
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (candidateBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(candidateBuf, storedBuf);
}
