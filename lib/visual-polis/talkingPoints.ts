import { type PolicyData, ratio, rupiah } from "./riplay";

export type Point = { title: string; detail: string };

export function talkingPoints(d: PolicyData): { plus: Point[]; minus: Point[] } {
  const P = d.payYears ?? 0;
  const A = d.age ?? 0;
  const E = d.endAge ?? 0;
  const total = d.premium * P;
  const accTotal = d.sumAssured + (d.sumAssured * (d.accidentPct ?? 0)) / 100;
  const breakEven = d.cashValues.find((r) => r.value >= total);
  const atPay = d.cashValues.find((r) => r.year === P);

  const plus: (Point | null)[] = [
    { title: `Bayar ${P} tahun, terlindungi sampai usia ${E}`, detail: `Premi selesai di usia ${A + P - 1}, sebelum masa pensiun.` },
    {
      title: `Manfaat minimal ${rupiah(d.sumAssured)}`,
      detail: `Sekitar ${ratio(d.sumAssured, total)}x total premi ${rupiah(total)}, pasti cair dalam semua skenario.`,
    },
    { title: "Uang tunai bebas pakai", detail: "Bukan penggantian kuitansi: bisa untuk berobat, pengganti penghasilan, atau menjaga usaha." },
    d.conditions ? { title: `${d.conditions} kondisi kritis ditanggung`, detail: "Termasuk kanker, serangan jantung, stroke, dan gagal ginjal." } : null,
    d.accidentPct && d.accidentAge
      ? { title: `Proteksi kecelakaan sampai ${rupiah(accTotal)}`, detail: `Berlaku sebelum usia ${d.accidentAge}, di usia paling aktif.` }
      : null,
    breakEven ? { title: `Nilai tunai menyamai total premi di usia ${breakEven.age}`, detail: "Setelah itu terus tumbuh dan dijamin." } : null,
  ];

  const minus: (Point | null)[] = [
    {
      title: `Premi per tahun ${rupiah(d.premium)}`,
      detail: d.coverYears
        ? `Dipadatkan ${P} tahun. Jika dirata-rata atas ${d.coverYears} tahun perlindungan, hanya sekitar ${rupiah(total / d.coverYears)} per tahun.`
        : `Dipadatkan hanya ${P} tahun.`,
    },
    atPay
      ? {
          title: `Nilai tunai awal masih kecil (${rupiah(atPay.value)} di tahun ke-${P})`,
          detail: `Polis proteksi jangka panjang: makin lama dipertahankan, makin besar nilainya${breakEven ? `, menyamai premi di usia ${breakEven.age}` : ""}.`,
        }
      : null,
    d.waitDays
      ? {
          title: `Masa tunggu ${d.waitDays} hari untuk sakit kritis`,
          detail: "Standar industri yang menjaga premi tetap wajar. Manfaat meninggal dunia tidak terkena masa tunggu ini.",
        }
      : null,
    {
      title: "Polis selesai setelah klaim kritis atau meninggal dibayar",
      detail: `Karena dibayar 100% sekaligus, dana penuh diterima saat paling dibutuhkan${d.angioPct ? ". Klaim angioplasti tidak menghentikan polis" : ""}.`,
    },
    d.accidentAge
      ? { title: `Tambahan kecelakaan hanya sampai usia ${d.accidentAge}`, detail: `Perlindungan utama ${rupiah(d.sumAssured)} tetap berjalan sampai usia ${E}.` }
      : null,
    { title: "Riwayat kesehatan wajib diisi jujur di SPAJ", detail: "Justru melindungi nasabah: klaim berjalan lancar tanpa sengketa." },
  ];

  return { plus: plus.filter(Boolean) as Point[], minus: minus.filter(Boolean) as Point[] };
}
