# PruCoverage — Next.js (TypeScript)

Kolaborasi dua situs agen: **LivProtektact** (perasa, pelengkap hidup) dan **Liko.beready** (pemikir, pengalih risiko).

| Rute | Halaman | Brand |
|---|---|---|
| `/` | PruCoverage: pintu masuk + kuis "hati atau pikiran?" | Netral (Fraunces + Manrope) |
| `/livprotektact` | Situs agen LivProtektact | Brand Guideline LivProtektact 2026 (Fredoka + Poppins, Indigo/Lavender/Blush) |
| `/liko-beready` | Situs agen Liko.beready | Brand Guideline @liko.beready (DM Serif Display + Plus Jakarta Sans + Caveat, Navy/Toska/Gold) |
| `/admin/visual-polis` | **Admin (pakai password)**: upload PDF RIPLAY → visual ringkasan polis | Netral PruCoverage |

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Deploy ke Netlify atau Vercel langsung dari repo (Netlify otomatis memakai plugin Next.js).

**Saat mengganti isi repo lama:** hapus dulu semua file lama (terutama `*.js`, `jsconfig.json`, `next.config.mjs`, `package-lock.json`) lalu upload isi zip ini.

## Halaman admin: Visual Polis

`/admin/visual-polis` mengubah PDF RIPLAY versi personal PRUCritical Benefit 88 menjadi visual ringkasan polis (lini waktu, kartu manfaat, grafik nilai tunai, poin obrolan). PDF dibaca di browser (pdf.js) dan **tidak diunggah ke server**.

Halaman ini dikunci password. Atur di **Netlify → Site configuration → Environment variables**:

| Variabel | Wajib | Isi |
|---|---|---|
| `ADMIN_PASSWORD` | Ya | Password untuk masuk admin (gunakan yang panjang) |
| `ADMIN_SECRET` | Disarankan | String acak panjang untuk menandatangani sesi (mis. hasil `openssl rand -hex 32`) |

Setelah mengisi variabel, lakukan **Deploy → Trigger deploy** agar terbaca. Untuk lokal, buat `.env.local` berisi kedua variabel itu.

- Masuk: `/admin/login` (otomatis diarahkan ke sini jika belum login). Sesi berlaku 8 jam.
- Keluar: tombol "Keluar" di header admin.
- Mengganti `ADMIN_PASSWORD` atau `ADMIN_SECRET` langsung mengeluarkan semua sesi yang sedang aktif.
- Halaman admin tidak muncul di menu publik dan diberi `noindex` agar tidak masuk Google.
- File terkait: `middleware.ts`, `lib/admin-auth.ts`, `app/admin/`, `app/api/admin/`, `components/visual-polis/`, `lib/visual-polis/`, `scripts/copy-pdf-worker.mjs` (menyalin worker pdf.js ke `public/` saat `npm install`).

## Tampilan HP (Android)

- Header menempel di atas dengan menu hamburger (`components/MobileMenu.tsx`).
- Tombol tetap di bawah layar untuk WhatsApp/aksi utama, aman untuk area gesture (safe-area).
- Ukuran huruf, jarak, dan tombol (min. 44–54 px) menyesuaikan layar kecil; tombol hero jadi lebar penuh.
- Warna address bar Chrome mengikuti brand tiap halaman (`viewport.themeColor`).
- Bisa "Tambahkan ke layar utama" seperti aplikasi (`app/manifest.ts` + ikon).
- Input 16 px supaya Android/iOS tidak zoom otomatis saat mengetik.

## Yang perlu diisi

- `lib/site.ts`: nama agen LivProtektact, nomor lisensi AAJI kedua agen, nomor WhatsApp LivProtektact.
- Foto agen: ganti kotak "Foto agen" di `app/livprotektact/page.tsx` dan "Foto atau avatar Liko" di `app/liko-beready/page.tsx`.
- Teks bertanda `[SESUAIKAN]` / `[...]`: ganti dengan cerita asli.
- Logo LivProtektact di `public/` dipotong dari PDF guideline. Ganti dengan file master logo agar lebih tajam.

## Struktur

```
app/
  layout.tsx            font (next/font/google), metadata, viewport
  manifest.ts           PWA manifest
  icon.png, apple-icon.png
  globals.css           menu HP + tombol bawah (dipakai semua halaman)
  page.tsx              PruCoverage
  livprotektact/        page.tsx + liv.module.css
  liko-beready/         page.tsx + liko.module.css
components/             MobileMenu, Chooser, Faq, ConsultForm, Checklist, LikoLogo (.tsx)
lib/site.ts             data kontak
public/                 logo & ikon
```

Formulir tidak menyimpan data di server; isinya disusun jadi pesan WhatsApp ke nomor agen.
