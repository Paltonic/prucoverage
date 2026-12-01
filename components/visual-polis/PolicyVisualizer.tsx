"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { type PolicyData, SAMPLE, missingFields, parseRiplay } from "../../lib/visual-polis/riplay";
import { readPdfLines } from "../../lib/visual-polis/readPdf";
import PolicyView from "./PolicyView";
import s from "../../app/admin/visual-polis/vp.module.css";

export default function PolicyVisualizer() {
  const [data, setData] = useState<PolicyData>(SAMPLE);
  const [displayName, setDisplayName] = useState("");
  const [status, setStatus] = useState({ text: "Menampilkan contoh data dummy (Ibu Kiyoku). Upload PDF untuk mengganti.", error: false });
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file?: File | null) {
    if (!file) return;
    if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
      setStatus({ text: "File harus berformat PDF.", error: true });
      return;
    }
    setBusy(true);
    setStatus({ text: `Membaca ${file.name}…`, error: false });
    try {
      const parsed = parseRiplay(await readPdfLines(await file.arrayBuffer()));
      const missing = missingFields(parsed);
      if (missing.length) {
        setStatus({
          text: `Data utama tidak ditemukan (${missing.join(", ")}). Pastikan file adalah RIPLAY versi personal, bukan hasil scan.`,
          error: true,
        });
        return;
      }
      setData(parsed);
      setDisplayName("");
      setStatus({
        text: `Terbaca: ${parsed.product ?? "produk"}, ${parsed.cashValues.length} baris nilai tunai.${parsed.cashValues.length ? "" : " Grafik nilai tunai disembunyikan."}`,
        error: false,
      });
    } catch (e) {
      setStatus({ text: `PDF tidak bisa dibaca: ${e instanceof Error ? e.message : String(e)}`, error: true });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className={s.root}>
      <header className={s.header}>
        <div className={`${s.wrap} ${s.headerIn}`}>
          <Link href="/" className={s.brand}>
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
              <path d="M16 2.5 5 7v8.2c0 7 4.7 12.6 11 14.3 6.3-1.7 11-7.3 11-14.3V7z" fill="none" stroke="#14282b" strokeWidth="1.6" />
              <path d="M16 7v18c-4.2-1.4-7-5.3-7-9.8V10z" fill="#BE95D1" />
              <path d="M16 7v18c4.2-1.4 7-5.3 7-9.8V10z" fill="#3CC4B2" />
            </svg>
            PruCoverage
            <small>Visual polis</small>
          </Link>
          <div className={s.headerRight}>
            <span className={s.badge}>Admin</span>
            <form action="/api/admin/logout" method="post">
              <button type="submit" className={s.ghost}>Keluar</button>
            </form>
          </div>
        </div>
      </header>
      <section className={`${s.wrap} ${s.hero}`}>
        <div className={s.eyebrow}><span />Alat bantu agen<span /></div>
        <h1>Ubah RIPLAY jadi cerita yang <em>mudah dipahami</em></h1>
        <p className={s.lead}>
          Upload PDF RIPLAY versi personal PRUCritical Benefit 88. File dibaca langsung di browser dan tidak dikirim ke server.
        </p>
        <div className={s.up}>
          <label
            className={dragOver ? `${s.drop} ${s.on}` : s.drop}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileRef.current?.click();
              }
            }}
            onDragEnter={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={(e) => { e.preventDefault(); setDragOver(false); }}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M14 3v4a1 1 0 0 0 1 1h4" />
              <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z" />
              <path d="M12 11v6M9 14l3-3 3 3" />
            </svg>
            <span>
              <b>{busy ? "Membaca PDF…" : "Pilih atau tarik file PDF ke sini"}</b>
              <small>RIPLAY versi personal, format teks (bukan hasil scan)</small>
            </span>
            <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
          </label>
          <div className={s.side}>
            <label className={s.f} htmlFor="nm">Nama yang ditampilkan (opsional)</label>
            <input id="nm" type="text" placeholder="Kiyoku" autoComplete="off" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            <button
              type="button"
              className={s.btn}
              onClick={() => {
                setData(SAMPLE);
                setDisplayName("");
                setStatus({ text: "Menampilkan contoh data dummy (Ibu Kiyoku).", error: false });
              }}
            >
              Pakai contoh data
            </button>
          </div>
        </div>
        <p className={status.error ? `${s.status} ${s.err}` : s.status} role="status">{status.text}</p>
      </section>
      <PolicyView data={data} displayName={displayName} />
      <footer className={s.footer}>
        <div className={s.wrap}>
          <span className={s.footerLogo}>PruCoverage</span>
          <p>Ringkasan visual ini alat bantu penjelasan agen, bukan polis. Ketentuan lengkap mengikuti RIPLAY dan polis yang terbit.</p>
        </div>
      </footer>
    </div>
  );
}
