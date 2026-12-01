import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, safeNext, verifySession } from '../../../lib/admin-auth';
import s from './login.module.css';

export const metadata: Metadata = { title: 'Masuk admin — PruCoverage' };

const ERRORS: Record<string, string> = {
  salah: 'Password salah. Coba lagi.',
  config: 'Password admin belum diatur di server (ADMIN_PASSWORD).',
};

type Props = { searchParams: Promise<{ e?: string; next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { e, next } = await searchParams;
  const target = safeNext(next);

  const jar = await cookies();
  if (await verifySession(jar.get(ADMIN_COOKIE)?.value)) redirect(target);

  return (
    <div className={s.page}>
      <main className={s.card}>
        <Link href="/" className={s.brand}>
          <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M16 2.5 5 7v8.2c0 7 4.7 12.6 11 14.3 6.3-1.7 11-7.3 11-14.3V7z" fill="none" stroke="#14282b" strokeWidth="1.6" />
            <path d="M16 7v18c-4.2-1.4-7-5.3-7-9.8V10z" fill="#BE95D1" />
            <path d="M16 7v18c4.2-1.4 7-5.3 7-9.8V10z" fill="#3CC4B2" />
          </svg>
          PruCoverage
        </Link>
        <div className={s.eyebrow}><span />Khusus admin<span /></div>
        <h1 className={s.h1}>Masuk ke <em>ruang agen</em></h1>
        <p className={s.lead}>Halaman ini hanya untuk agen yang memproses ringkasan polis nasabah.</p>

        <form action="/api/admin/login" method="post" className={s.form}>
          <input type="hidden" name="next" value={target} />
          <label htmlFor="password" className={s.label}>Password admin</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            autoFocus
            className={s.input}
            aria-invalid={e ? true : undefined}
            aria-describedby={e ? 'err' : undefined}
          />
          {e && ERRORS[e] ? <p id="err" className={s.err} role="alert">{ERRORS[e]}</p> : null}
          <button type="submit" className={s.btn}>Masuk</button>
        </form>
        <Link href="/" className={s.back}>← Kembali ke PruCoverage</Link>
      </main>
    </div>
  );
}
