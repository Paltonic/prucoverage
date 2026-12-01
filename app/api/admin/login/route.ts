import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_COOKIE, adminConfigured, checkPassword, createSession, safeNext } from '../../../../lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const password = String(form.get('password') ?? '');
  const next = safeNext(String(form.get('next') ?? ''));
  const back = (err: string) => {
    const url = new URL('/admin/login', req.url);
    url.searchParams.set('e', err);
    url.searchParams.set('next', next);
    return NextResponse.redirect(url, 303);
  };

  if (!adminConfigured()) return back('config');

  if (!(await checkPassword(password))) {
    // Jeda singkat untuk memperlambat tebak-tebakan password
    await new Promise((r) => setTimeout(r, 800));
    return back('salah');
  }

  const { value, maxAge } = await createSession();
  const res = NextResponse.redirect(new URL(next, req.url), 303);
  res.cookies.set(ADMIN_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  });
  return res;
}
