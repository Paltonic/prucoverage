"use client";

import { useEffect, useRef, useState } from "react";
import { type CashValueRow, rupiah } from "../../lib/visual-polis/riplay";
import s from "../../app/admin/visual-polis/vp.module.css";

type Props = { rows: CashValueRow[]; premium: number; payYears: number };

export default function CashValueChart({ rows, premium, payYears }: Props) {
  const total = premium * payYears;
  const breakEvenIdx = rows.findIndex((r) => r.value >= total);
  const [idx, setIdx] = useState(breakEvenIdx > -1 ? breakEvenIdx : Math.min(payYears - 1, rows.length - 1));
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 640, h: 300 });

  useEffect(() => {
    setIdx(breakEvenIdx > -1 ? breakEvenIdx : Math.min(payYears - 1, rows.length - 1));
  }, [rows, breakEvenIdx, payYears]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (rows.length < 2) return null;

  const { w: W, h: H } = size;
  const narrow = W < 520;
  const L = narrow ? 44 : 66, R = 12, T = 14, B = 30;
  const a0 = rows[0].age, a1 = rows[rows.length - 1].age;
  const vmax = Math.max(...rows.map((r) => r.value), total) * 1.08;
  const x = (a: number) => L + ((a - a0) / (a1 - a0)) * (W - L - R);
  const y = (v: number) => T + (1 - v / vmax) * (H - T - B);
  const premiumLine = rows.map((r) => Math.min(r.year, payYears) * premium);
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(rows[i].age).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const values = rows.map((r) => r.value);
  const area = `${path(values)} L${x(a1)} ${y(0)} L${x(a0)} ${y(0)} Z`;
  const step = vmax > 4e8 ? 1e8 : 5e7;
  const ticks: number[] = [];
  for (let v = 0; v <= vmax; v += step) ticks.push(v);
  const xTicks = rows.filter((r, i) => i === 0 || r.age % 5 === 0 || i === rows.length - 1);
  const cur = rows[Math.min(idx, rows.length - 1)];
  const pct = total ? Math.round((cur.value / total) * 100) : 0;

  return (
    <>
      <div className={s.slider}>
        <input
          type="range"
          min={0}
          max={rows.length - 1}
          step={1}
          value={idx}
          onChange={(e) => setIdx(Number(e.target.value))}
          aria-label="Pilih usia"
        />
        <span className={s.readout}>
          Usia {cur.age} (tahun ke-{cur.year}): {rupiah(cur.value)}, {pct}% dari total premi
        </span>
      </div>
      <div className={s.fig} ref={boxRef}>
        <svg role="img" aria-label="Grafik nilai tunai dijamin dibanding total premi">
          {ticks.map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" />
              <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="var(--mut)">
                {v / 1e6}
                {narrow ? "" : " jt"}
              </text>
            </g>
          ))}
          {xTicks.map((r) => (
            <text key={r.age} x={x(r.age)} y={H - 8} textAnchor="middle" fontSize="12" fill="var(--mut)">
              {r.age}
            </text>
          ))}
          <path d={area} fill="var(--teal)" opacity={0.1} />
          <path d={path(premiumLine)} fill="none" stroke="var(--accent)" strokeWidth={2} strokeDasharray="6 5" />
          <path d={path(values)} fill="none" stroke="var(--teal)" strokeWidth={2.5} strokeLinejoin="round" />
          <line x1={x(cur.age)} x2={x(cur.age)} y1={T} y2={y(0)} stroke="var(--ink)" opacity={0.35} />
          <circle cx={x(cur.age)} cy={y(cur.value)} r={6} fill="var(--teal)" stroke="var(--paper)" strokeWidth={2} />
        </svg>
      </div>
      <div className={s.legend}>
        <span><i style={{ borderColor: "var(--teal)" }} />Nilai tunai dijamin</span>
        <span><i style={{ borderColor: "var(--accent)", borderTopStyle: "dashed" }} />Total premi dibayar</span>
      </div>
    </>
  );
}
