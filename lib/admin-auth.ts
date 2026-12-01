// Sesi admin sederhana: cookie berisi "<kedaluwarsa>.<tanda tangan HMAC>".
// Dipakai di middleware (Edge) dan route handler (Node), jadi hanya memakai Web Crypto.

export const ADMIN_COOKIE = 'pc_admin';
export const SESSION_HOURS = 8;

const enc = new TextEncoder();

function secret(): string {
  // ADMIN_SECRET opsional; jika kosong, dipakai password itu sendiri.
  // Mengganti ADMIN_PASSWORD/ADMIN_SECRET otomatis membatalkan semua sesi lama.
  return `${process.env.ADMIN_SECRET ?? ''}|${process.env.ADMIN_PASSWORD ?? ''}`;
}

async function hmac(message: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

/** Bandingkan password tanpa membocorkan panjang/isi lewat waktu proses. */
export async function checkPassword(input: string): Promise<boolean> {
  if (!adminConfigured()) return false;
  const [a, b] = await Promise.all([hmac(`pw:${input}`), hmac(`pw:${process.env.ADMIN_PASSWORD}`)]);
  return safeEqual(a, b);
}

export async function createSession(): Promise<{ value: string; maxAge: number }> {
  const maxAge = SESSION_HOURS * 60 * 60;
  const exp = Math.floor(Date.now() / 1000) + maxAge;
  return { value: `${exp}.${await hmac(`session:${exp}`)}`, maxAge };
}

export async function verifySession(value: string | undefined): Promise<boolean> {
  if (!value || !adminConfigured()) return false;
  const [expStr, sig] = value.split('.');
  const exp = Number(expStr);
  if (!exp || !sig || exp < Date.now() / 1000) return false;
  return safeEqual(sig, await hmac(`session:${exp}`));
}

/** Hanya izinkan redirect ke halaman admin internal (mencegah open redirect). */
export function safeNext(next: string | null | undefined): string {
  return next && /^\/admin(\/[A-Za-z0-9\-/]*)?$/.test(next) && !next.startsWith('/admin/login') ? next : '/admin/visual-polis';
}
