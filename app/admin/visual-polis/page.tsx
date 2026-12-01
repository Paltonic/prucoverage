import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import PolicyVisualizer from '../../../components/visual-polis/PolicyVisualizer';
import { ADMIN_COOKIE, verifySession } from '../../../lib/admin-auth';

export const metadata: Metadata = { title: 'Visual Polis — Admin PruCoverage' };

export default async function VisualPolisPage() {
  // Lapisan kedua selain middleware: halaman tetap menolak tanpa sesi yang sah.
  const jar = await cookies();
  if (!(await verifySession(jar.get(ADMIN_COOKIE)?.value))) {
    redirect('/admin/login?next=/admin/visual-polis');
  }
  return <PolicyVisualizer />;
}
