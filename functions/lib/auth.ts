import { Env } from './types';

interface VerifiedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

interface GoogleJwk extends JsonWebKey {
  kid?: string;
  alg?: string;
  use?: string;
}

let cachedJwks: { keys: GoogleJwk[]; expiresAt: number } | null = null;

const FIREBASE_JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const DEFAULT_PROJECT_ID = 'gen-lang-client-0921307243';
const DEFAULT_ADMIN_EMAILS = ['nusacart@gmail.com'];

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{2,80}$/;
const SAFE_SLUG_REGEX = /^[a-z0-9-]{2,100}$/;
const SAFE_MEDIA_KEY_REGEX = /^(products|categories|articles|settings|proofs)\/[a-zA-Z0-9/_-]+\.(jpg|jpeg|png|webp)$/;

function base64UrlToUint8Array(input: string): Uint8Array<ArrayBuffer> {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    '='
  );
  const binary = atob(padded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeJwtJson<T>(segment: string): T {
  const bytes = base64UrlToUint8Array(segment);
  const text = new TextDecoder().decode(bytes);
  return JSON.parse(text) as T;
}

async function getFirebaseJwks(): Promise<GoogleJwk[]> {
  const now = Date.now();
  if (cachedJwks && cachedJwks.expiresAt > now) {
    return cachedJwks.keys;
  }

  const res = await fetch(FIREBASE_JWKS_URL, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error('Gagal memuat kunci verifikasi autentikasi.');
  }

  const body = (await res.json()) as { keys?: GoogleJwk[] };
  if (!Array.isArray(body.keys) || body.keys.length === 0) {
    throw new Error('Daftar kunci autentikasi kosong.');
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlMs = maxAgeMatch
    ? Math.max(60, Math.min(3600, Number(maxAgeMatch[1]))) * 1000
    : 3600 * 1000;

  cachedJwks = {
    keys: body.keys,
    expiresAt: now + ttlMs,
  };
  return body.keys;
}

export function getAdminAllowlist(env: Env): string[] {
  const raw = (env.ADMIN_EMAILS || '').trim();
  if (!raw) return DEFAULT_ADMIN_EMAILS;
  const parsed = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : DEFAULT_ADMIN_EMAILS;
}

export async function verifyFirebaseBearerToken(
  request: Request,
  env: Env
): Promise<VerifiedUser | null> {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  try {
    const header = decodeJwtJson<{ alg?: string; kid?: string }>(parts[0]);
    if (header.alg !== 'RS256' || !header.kid) {
      return null;
    }

    const keys = await getFirebaseJwks();
    const jwk = keys.find((k) => k.kid === header.kid);
    if (!jwk) {
      return null;
    }

    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const signingInput = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const signature = base64UrlToUint8Array(parts[2]);
    const validSignature = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      signature,
      signingInput
    );
    if (!validSignature) {
      return null;
    }

    const payload = decodeJwtJson<{
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      email?: string;
      email_verified?: boolean;
    }>(parts[1]);

    const projectId = (env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID).trim();
    const nowSec = Math.floor(Date.now() / 1000);

    if (
      payload.aud !== projectId ||
      payload.iss !== `https://securetoken.google.com/${projectId}` ||
      typeof payload.sub !== 'string' ||
      payload.sub.length === 0 ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec ||
      typeof payload.iat !== 'number' ||
      payload.iat > nowSec + 300
    ) {
      return null;
    }

    return {
      uid: payload.sub,
      email: typeof payload.email === 'string' ? payload.email.toLowerCase() : '',
      emailVerified: Boolean(payload.email_verified),
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(
  request: Request,
  env: Env
): Promise<VerifiedUser | null> {
  const user = await verifyFirebaseBearerToken(request, env);
  if (!user || !user.emailVerified || !user.email) {
    return null;
  }
  const allowlist = getAdminAllowlist(env);
  if (!allowlist.includes(user.email.toLowerCase())) {
    return null;
  }
  return user;
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) {
    return false;
  }
  const encoder = new TextEncoder();
  const ab = encoder.encode(a);
  const bb = encoder.encode(b);
  let diff = 0;
  for (let i = 0; i < ab.length; i += 1) {
    diff |= ab[i] ^ bb[i];
  }
  return diff === 0;
}

export function jsonResponse(
  data: unknown,
  status = 200,
  request?: Request
): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  });

  if (request) {
    const reqOrigin = request.headers.get('Origin');
    if (reqOrigin) {
      try {
        const selfOrigin = new URL(request.url).origin;
        if (reqOrigin === selfOrigin) {
          headers.set('Access-Control-Allow-Origin', reqOrigin);
          headers.set('Vary', 'Origin');
        }
      } catch {
        // Ignore malformed URL
      }
    }
  }

  return new Response(JSON.stringify(data), { status, headers });
}

export function isSafeId(id: string): boolean {
  return SAFE_ID_REGEX.test(id);
}

export function isSafeSlug(slug: string): boolean {
  return SAFE_SLUG_REGEX.test(slug);
}

export function isSafeMediaKey(key: string): boolean {
  if (!key || key.includes('..') || key.includes('//') || key.startsWith('/')) {
    return false;
  }
  return SAFE_MEDIA_KEY_REGEX.test(key);
}

export function isSafePublicUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (
    trimmed.startsWith('/api/media/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/images/')
  ) {
    return true;
  }
  if (trimmed.startsWith('data:image/')) {
    return /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function detectAllowedImageMime(
  bytes: Uint8Array
): { mime: 'image/jpeg' | 'image/png' | 'image/webp'; ext: 'jpg' | 'png' | 'webp' } | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }

  return null;
}

export function parseJsonArray<T = string>(raw: unknown, fallback: T[] = []): T[] {
  if (typeof raw !== 'string') return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function generateRandomHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getParamString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value.join('/');
  return typeof value === 'string' ? value : '';
}
