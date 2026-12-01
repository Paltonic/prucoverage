"use client";

import { type PolicyData, ratio, rupiah } from "../../lib/visual-polis/riplay";
import { useState } from "react";
import { type Point, talkingPoints } from "../../lib/visual-polis/talkingPoints";
import CashValueChart from "./CashValueChart";
import s from "../../app/admin/visual-polis/vp.module.css";

export default function PolicyView({ data: d, displayName }: { data: PolicyData; displayName: string }) {
  const name = displayName.trim() || d.name || "Nasabah";
  const honor = /wanita/i.test(d.gender ?? "") ? "Ibu" : /pria|laki/i.test(d.gender ?? "") ? "Bapak" : "";
  const A = d.age ?? 0;
  const E = d.endAge ?? 0;
  const P = d.payYears ?? 0;
  const total = d.premium * P;
  const accTotal = d.sumAssured + (d.sumAssured * (d.accidentPct ?? 0)) / 100;
  const span = Math.max(E - A, 1);
  const pos = (a: number) => Math.max(0, Math.min(100, ((a - A) / span) * 100));
  const { plus, minus } = talkingPoints(d);
  const [detailed, setDetailed] = useState(false);

  const marks = [A, A + P, d.accidentAge, E].filter((v): v is number => !!v);
  const kpis: [string, string, boolean?][] = [
    ["Premi per tahun", rupiah(d.premium)],
    ["Lama bayar", `${P} tahun`],
    ["Total premi", rupiah(total)],
    ["Uang pertanggungan", rupiah(d.sumAssured), true],
  ];

  const cards = [
    { t: "Sakit kritis", v: rupiah(d.sumAssured), p: `${d.conditions ?? "Daftar"} kondisi kritis, dibayar tunai sekaligus` },
    { t: "Meninggal dunia", v: rupiah(d.sumAssured), p: "Untuk keluarga yang ditinggalkan" },
    d.accidentPct ? { t: `Kecelakaan, sebelum ${d.accidentAge}`, v: rupiah(accTotal), p: `Uang pertanggungan + ${d.accidentPct}% tambahan` } : null,
    { t: `Sehat sampai usia ${E}`, v: rupiah(d.maturity), p: `Sekitar ${ratio(d.maturity, total)}x total premi` },
  ].filter(Boolean) as { t: string; v: string; p: string }[];
  const angio = d.angioPct ? Math.min((d.sumAssured * d.angioPct) / 100, d.angioMax || Infinity) : 0;

  const barMax = Math.max(total, d.sumAssured, accTotal);
  const bars = [
    { l: "Total premi", v: total, c: "var(--accent)" },
    { l: "Manfaat dasar", v: d.sumAssured, c: "var(--teal)" },
    d.accidentPct ? { l: `Kecelakaan < ${d.accidentAge}`, v: accTotal, c: "var(--ink)" } : null,
  ].filter(Boolean) as { l: string; v: number; c: string }[];

  return (
    <main>
      <section className={`${s.band} ${s.profile}`}>
        <div className={s.wrap}>
        <div className={s.who}>
          <span className={s.nm}>{honor ? `${honor} ${name}` : name}</span>
          <span className={s.meta}>{[d.gender, A ? `${A} tahun` : null, d.smoker, d.job].filter(Boolean).join(" · ")}</span>
          <span className={s.tag}>{d.product ?? "Produk"}</span>
        </div>
        <div className={s.kpi}>
          {kpis.map(([l, v, hi]) => (
            <div key={l} className={hi ? s.hi : undefined}>
              <span>{l}</span>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
        </div>
      </section>

      <section className={`${s.band} ${s.wrap}`}>
        <h2>Bayar sebentar, <em>terlindungi lama</em></h2>
        <div className={s.track}>
          <div className={s.pay} style={{ flexGrow: P }}>Bayar {P} th</div>
          <div className={s.cov} style={{ flexGrow: Math.max(span - P, 1) }}>Terlindungi sampai usia {E}, tanpa bayar premi lagi</div>
        </div>
        <div className={s.ages}>
          {marks.map((a) => {
            const p = pos(a);
            return (
              <span key={a} style={{ left: `${p}%`, transform: p === 0 ? "none" : p === 100 ? "translateX(-100%)" : undefined }}>
                {a}
              </span>
            );
          })}
        </div>
        {d.accidentAge && d.accidentPct ? (
          <>
            <div className={s.acc} style={{ width: `${pos(d.accidentAge)}%` }} />
            <p className={s.note}>
              Garis gelap: tambahan proteksi kecelakaan {rupiah((d.sumAssured * d.accidentPct) / 100)} sampai usia {d.accidentAge}
            </p>
          </>
        ) : null}
      </section>

      <section className={`${s.band} ${s.wrap}`}>
        <h2>Kapan uang pertanggungan <em>cair?</em></h2>
        <div className={s.cards}>
          {cards.map((c) => (
            <div className={s.card} key={c.t}>
              <b>{c.t}</b>
              <div className={s.v}>{c.v}</div>
              <p>{c.p}</p>
            </div>
          ))}
          {angio ? (
            <div className={`${s.card} ${s.bonus}`}>
              <b>Bonus pasang ring jantung (angioplasti): {rupiah(angio)}</b>
              <p>Tidak mengurangi uang pertanggungan, polis tetap berjalan.</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className={`${s.band} ${s.wrap}`}>
        <h2>Premi dibanding <em>manfaat</em></h2>
        <div className={s.bars}>
          {bars.map((b) => (
            <div className={s.barrow} key={b.l}>
              <span className={s.bl}>{b.l}</span>
              <div className={s.bv}>
                <div className={s.bar} style={{ width: `${((b.v / barMax) * 80).toFixed(1)}%`, background: b.c }} />
                {rupiah(b.v)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {d.cashValues.length > 1 ? (
        <section className={`${s.band} ${s.wrap}`}>
          <h2>Nilai tunai dijamin <em>terus tumbuh</em></h2>
          <div className={s.chartBox}>
            <CashValueChart rows={d.cashValues} premium={d.premium} payYears={P} />
          </div>
        </section>
      ) : null}

      <section className={`${s.band} ${s.talk}`}>
        <div className={s.wrap}>
        <div className={s.talkHead}>
          <h2>Bahan obrolan dengan <em>nasabah</em></h2>
          <div className={s.seg} role="group" aria-label="Tingkat detail">
            <button type="button" aria-pressed={!detailed} onClick={() => setDetailed(false)}>Ringkas</button>
            <button type="button" aria-pressed={detailed} onClick={() => setDetailed(true)}>Detail</button>
          </div>
        </div>
        {detailed ? (
          <div className={s.detailList}>
            <h3 className={s.plus}>Poin plus</h3>
            {plus.map((p, i) => <DetailCard key={p.title} n={i + 1} point={p} tone="plus" />)}
            <h3 className={s.minus}>Perlu diketahui, dan sisi baiknya</h3>
            {minus.map((p, i) => <DetailCard key={p.title} n={i + 1} point={p} tone="minus" />)}
          </div>
        ) : (
        <div className={s.two}>
          <div>
            <h3 className={s.plus}>Poin plus</h3>
            <ul className={s.pts}>
              {plus.map((p) => (
                <li key={p.title}><b>{p.title}</b><span>{p.detail}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={s.minus}>Perlu diketahui, dan sisi baiknya</h3>
            <ul className={s.pts}>
              {minus.map((p) => (
                <li key={p.title}><b>{p.title}</b><span>{p.detail}</span></li>
              ))}
            </ul>
          </div>
        </div>
        )}
        <p className={`${s.note} ${s.disclaimer}`}>
          Ringkasan ini alat bantu penjelasan, bukan polis. Ketentuan lengkap mengikuti RIPLAY dan polis yang terbit. Poin
          &quot;perlu diketahui&quot; tetap wajib disampaikan dengan jelas kepada nasabah.
        </p>
        </div>
      </section>
    </main>
  );
}

function DetailCard({ n, point, tone }: { n: number; point: Point; tone: "plus" | "minus" }) {
  const m = point.more;
  return (
    <article className={`${s.dcard} ${tone === "plus" ? s.dplus : s.dminus}`}>
      <header className={s.dhead}>
        <span className={s.dnum}>{n}</span>
        <div>
          <b>{point.title}</b>
          <p>{point.detail}</p>
        </div>
      </header>
      <div className={s.dbody}>
        <div>
          <h4>Penjelasan</h4>
          <p>{m.explain}</p>
        </div>
        {m.facts.length ? (
          <div>
            <h4>Angka dan ketentuan dari RIPLAY</h4>
            <ul>{m.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
        ) : null}
        <div className={s.script}>
          <h4>Contoh kalimat ke nasabah</h4>
          <p>{m.script}</p>
        </div>
        <p className={s.source}>Rujukan: {m.source}</p>
      </div>
    </article>
  );
}
