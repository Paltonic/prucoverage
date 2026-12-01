export type CashValueRow = { year: number; age: number; value: number };

export type PolicyData = {
  name: string | null;
  gender: string | null;
  age: number | null;
  smoker: string | null;
  job: string | null;
  product: string | null;
  premium: number;
  payYears: number | null;
  sumAssured: number;
  coverYears: number | null;
  endAge: number | null;
  accidentAge: number | null;
  accidentPct: number | null;
  angioPct: number | null;
  angioMax: number;
  conditions: number | null;
  waitDays: number | null;
  maturity: number;
  cashValues: CashValueRow[];
  /** Detail tambahan dari bagian Informasi Tambahan RIPLAY (null jika tidak ditemukan). */
  freeLookDays: number | null;
  claimSubmitDays: number | null;
  claimPayDays: number | null;
  contestYears: number | null;
  reinstateMonths: number | null;
  annualModalFactor: number | null;
  payOptions: string | null;
};

/** "32.670.000" -> 32670000 */
export const toNumber = (s: string | null | undefined): number =>
  s ? Number(String(s).replace(/\./g, "").replace(",", ".")) || 0 : 0;

export function rupiah(n: number): string {
  if (n >= 1e9) return "Rp" + (n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 2 }) + " M";
  return "Rp" + (n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 2 }) + " jt";
}

export const ratio = (a: number, b: number) =>
  b ? (a / b).toLocaleString("id-ID", { maximumFractionDigits: 1 }) : "-";

/** Mengurai baris-baris teks dari RIPLAY versi personal PRUCritical Benefit 88. */
export function parseRiplay(lines: string[]): PolicyData {
  const flat = lines.join(" ").replace(/\s+/g, " ");
  const m = (re: RegExp): string | null => {
    const r = flat.match(re);
    return r ? r[1].trim() : null;
  };
  const n = (re: RegExp): number | null => {
    const v = m(re);
    return v ? Number(v) : null;
  };

  let product =
    m(/Nama produk\s*:\s*Asuransi Jiwa\s*(PRU\s?[A-Za-z ]+?\d+)/i) || m(/(PRU\s?Critical Benefit \d+)/i);
  if (product) product = product.replace(/PRU\s+/, "PRU");

  const accidentPct =
    n(/tambahan Manfaat\s*Asuransi sebesar (\d+)%/i) ??
    ([...flat.matchAll(/(\d+)%\s*\([a-z ]+ persen\)/gi)].map((x) => Number(x[1])).find((v) => v > 100) ?? null);

  const age = n(/Usia Masuk\s*:\s*(\d+)/i);
  const coverYears = n(/Masa pertanggungan\s*:\s*(\d+)\s*tahun/i);
  let endAge = n(/Hingga usia (\d+)/i) ?? n(/sebelum Tertanggung berusia\s*(\d+)/i);
  if (!endAge && age && coverYears) endAge = age + coverYears - 1;

  const sumAssured = toNumber(m(/Uang Pertanggungan\s*:\s*Rp\s*([\d.]+)/i));
  const maturityRaw = m(/Total Manfaat Pada Tanggal Akhir Pertanggungan[^)]*\)\s*([\d.]+)/i);

  // Tabel nilai tunai: baris angka 4-5 kolom antara judul "NILAI TUNAI" dan "Total Manfaat"
  const cashValues: CashValueRow[] = [];
  const start = lines.findIndex((l) => /NILAI TUNAI/i.test(l) && l.length < 30);
  if (start > -1) {
    const endIdx = lines.findIndex((l, i) => i > start && /Total Manfaat/i.test(l));
    for (const l of lines.slice(start, endIdx > -1 ? endIdx : start + 80)) {
      const t = l.split(" ");
      if ((t.length === 4 || t.length === 5) && t.every((x) => /^[\d.]+$/.test(x))) {
        const year = Number(t[0]);
        const a = Number(t[1]);
        if (year > 0 && year < 100 && a > 0 && a < 120)
          cashValues.push({ year, age: a, value: toNumber(t[t.length - 1]) * 1000 });
      }
    }
  }

  return {
    name: m(/Nama\s*:\s*(.+?)\s+Jenis Kelamin/i),
    gender: m(/Jenis Kelamin\s*:\s*(Wanita|Pria|Laki-laki)/i),
    age,
    smoker: m(/Status Merokok\s*:\s*(Bukan Perokok|Perokok)/i),
    job: m(/Pekerjaan\s+(?:[A-Z]{2,6}\s+)?([A-Z][^()]{2,40}\([^)]+\))/),
    product,
    premium: toNumber(m(/Premi \(Tahunan\)\s*:\s*Rp\s*([\d.]+)/i)),
    payYears: n(/Masa Pembayaran Premi\s*:\s*(\d+)/i),
    sumAssured,
    coverYears,
    endAge,
    accidentAge: n(/Kecelakaan sebelum berusia (\d+)/i),
    accidentPct,
    angioPct: n(/membayarkan sebesar (\d+)% dari Uang Pertanggungan/i),
    angioMax: toNumber(m(/maksimum adalah Rp\s*([\d.]+)/i)),
    conditions: n(/Tabel Pertanggungan (\d+) Kondisi Kritis/i),
    waitDays: n(/Masa Tunggu (\d+) hari/i),
    maturity: maturityRaw ? toNumber(maturityRaw) * 1000 : sumAssured,
    cashValues,
    freeLookDays: n(/mempelajari Polis selama (\d+)/i),
    claimSubmitDays: n(/paling lama (\d+)\s*\([a-z ]+\)\s*hari terhitung/i),
    claimPayDays: n(/paling lambat (\d+)\s*\([a-z ]+\)\s*hari kalender sejak pengajuan klaim/i),
    contestYears: n(/Dalam jangka waktu (\d+)\s*\([a-z]+\)\s*tahun sejak Tanggal Mulai/i),
    reinstateMonths: n(/dalam kurun waktu (\d+)\s*\([a-z ]+\)\s*bulan/i),
    annualModalFactor: n(/Premi Bulanan\s+Tahunan\s+(\d+(?:,\d+)?)/i),
    payOptions: m(/Masa Pembayaran Premi ([\d, ]+(?:atau \d+)?) tahun/i),
  };
}

/** Field wajib; jika ada yang kosong, PDF dianggap bukan RIPLAY yang didukung. */
export function missingFields(d: PolicyData): string[] {
  const out: string[] = [];
  if (!d.premium) out.push("premi");
  if (!d.payYears) out.push("masa pembayaran");
  if (!d.sumAssured) out.push("uang pertanggungan");
  if (!d.age) out.push("usia masuk");
  if (!d.endAge) out.push("usia akhir pertanggungan");
  return out;
}

/** Contoh data dummy. */
export const SAMPLE: PolicyData = {
  name: "Erick",
  gender: "Pria",
  age: 45,
  smoker: "Bukan Perokok",
  job: "Pemilik Usaha (Lainnya)",
  product: "PRUCritical Benefit 88",
  premium: 32_670_000,
  payYears: 5,
  sumAssured: 500_000_000,
  coverYears: 44,
  endAge: 88,
  accidentAge: 70,
  accidentPct: 200,
  angioPct: 10,
  angioMax: 200_000_000,
  conditions: 61,
  waitDays: 90,
  maturity: 500_000_000,
  freeLookDays: 14,
  claimSubmitDays: 180,
  claimPayDays: 30,
  contestYears: 2,
  reinstateMonths: 24,
  annualModalFactor: 11,
  payOptions: "5, 10, atau 15",
  cashValues: (
    [
      [1, 45, 6807], [2, 46, 14327], [3, 47, 22560], [4, 48, 31648], [5, 49, 42055],
      [6, 50, 46154], [7, 51, 50965], [8, 52, 55955], [9, 53, 61657], [10, 54, 67894],
      [11, 55, 74844], [12, 56, 82328], [13, 57, 90704], [14, 58, 99970], [15, 59, 110128],
      [16, 60, 121176], [17, 61, 133472], [18, 62, 147015], [19, 63, 161806], [20, 64, 163350],
      [21, 65, 191565], [22, 66, 204930], [23, 67, 218473], [24, 68, 231838], [25, 69, 245203],
      [31, 75, 325750], [41, 85, 459756],
    ] as const
  ).map(([year, age, v]) => ({ year, age, value: v * 1000 })),
};
