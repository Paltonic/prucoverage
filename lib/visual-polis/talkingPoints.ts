import { type PolicyData, ratio, rupiah } from "./riplay";

/** Penjelasan lengkap untuk tampilan "Detail". */
export type PointMore = {
  /** Penjelasan untuk agen: apa artinya dan kenapa penting. */
  explain: string;
  /** Angka/ketentuan pendukung yang diambil dari RIPLAY. */
  facts: string[];
  /** Contoh kalimat yang bisa diucapkan ke nasabah. */
  script: string;
  /** Bagian RIPLAY yang jadi rujukan. */
  source: string;
};

/** title + detail = versi ringkas (tidak berubah); more = versi detail. */
export type Point = { title: string; detail: string; more: PointMore };

const rpFull = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "-");
const isDef = <T,>(v: T | null | undefined | false | ""): v is T => Boolean(v);

export function talkingPoints(d: PolicyData): { plus: Point[]; minus: Point[] } {
  const P = d.payYears ?? 0;
  const A = d.age ?? 0;
  const E = d.endAge ?? 0;
  const total = d.premium * P;
  const accExtra = (d.sumAssured * (d.accidentPct ?? 0)) / 100;
  const accTotal = d.sumAssured + accExtra;
  const breakEven = d.cashValues.find((r) => r.value >= total);
  const atPay = d.cashValues.find((r) => r.year === P);
  const lastCv = d.cashValues[d.cashValues.length - 1];
  const female = /wanita/i.test(d.gender ?? "");
  const male = /pria|laki/i.test(d.gender ?? "");
  /** Sapaan (vokatif) dan kata ganti orang kedua. */
  const sapa = female ? "Bu" : male ? "Pak" : "Bapak/Ibu";
  const anda = female ? "Ibu" : male ? "Bapak" : "Bapak/Ibu";
  const angio = d.angioPct ? Math.min((d.sumAssured * d.angioPct) / 100, d.angioMax || Infinity) : 0;
  const cvAt = (years: number[]) =>
    years
      .map((y) => d.cashValues.find((r) => r.year === y))
      .filter(isDef)
      .map((r) => `Tahun ke-${r.year} (usia ${r.age}): ${rupiah(r.value)}, ${pct(r.value, total)} dari total premi`);

  const plus: (Point | null)[] = [
    {
      title: `Bayar ${P} tahun, terlindungi sampai usia ${E}`,
      detail: `Premi selesai di usia ${A + P - 1}, sebelum masa pensiun.`,
      more: {
        explain: `Premi hanya dibayar ${P} kali (usia ${A} sampai ${A + P - 1}), tetapi perlindungannya berjalan${d.coverYears ? ` ${d.coverYears} tahun` : ""} sampai usia ${E}. Setelah premi lunas, nasabah tidak perlu membayar apa pun lagi dan polis tetap aktif. Ini cocok untuk nasabah yang penghasilannya sedang tinggi sekarang dan tidak ingin punya kewajiban bayar saat pensiun.`,
        facts: [
          `Premi tahunan: ${rupiah(d.premium)}`,
          `Masa pembayaran premi: ${P} tahun, total ${rupiah(total)}`,
          `Masa perlindungan: sampai usia ${E}${d.coverYears ? ` (${d.coverYears} tahun)` : ""}`,
          d.payOptions ? `Pilihan masa bayar produk ini: ${d.payOptions} tahun` : null,
        ].filter(isDef),
        script: `"${sapa}, cukup ${P} kali bayar, lunas di usia ${A + P - 1}. Setelah itu ${anda} tetap terlindungi sampai usia ${E} tanpa bayar premi lagi."`,
        source: "RIPLAY hal. 1 (Fitur Utama) dan hal. 5 (Ilustrasi)",
      },
    },
    {
      title: `Manfaat minimal ${rupiah(d.sumAssured)}`,
      detail: `Sekitar ${ratio(d.sumAssured, total)}x total premi ${rupiah(total)}, pasti cair dalam semua skenario.`,
      more: {
        explain: `Selama polis aktif, uang pertanggungan dibayar dalam salah satu dari tiga kejadian, mana yang lebih dulu: didiagnosis kondisi kritis, meninggal dunia, atau hidup sampai usia ${E}. Karena salah satunya pasti terjadi, manfaat ${rupiah(d.sumAssured)} pasti cair selama premi dibayar sesuai jadwal dan polis tidak ditebus.`,
        facts: [
          `Kondisi kritis atau meninggal dunia sebelum usia ${E}: 100% UP = ${rupiah(d.sumAssured)}`,
          `Hidup sampai akhir pertanggungan (usia ${E}): ${rupiah(d.maturity)} dibayar sekaligus`,
          `Total premi yang dibayar: ${rupiah(total)}, manfaat = ${ratio(d.sumAssured, total)}x premi`,
          "Tidak ada pengembalian premi terpisah; yang dibayar adalah UP penuh",
        ],
        script: `"Uang ${rupiah(d.sumAssured)} ini pasti cair, ${sapa}. Kalau sakit kritis untuk berobat, kalau terjadi sesuatu untuk keluarga, dan kalau sehat sampai ${E} untuk ${anda} nikmati sendiri."`,
        source: "RIPLAY hal. 1–2 (Manfaat Risiko dan Manfaat Akhir Pertanggungan)",
      },
    },
    {
      title: "Uang tunai bebas pakai",
      detail: "Bukan penggantian kuitansi: bisa untuk berobat, pengganti penghasilan, atau menjaga usaha.",
      more: {
        explain: `Jumlah yang dibayar tetap sebesar UP, tidak bergantung pada besar tagihan rumah sakit. Uangnya diterima sekaligus dan bebas dipakai untuk apa saja: biaya pengobatan yang tidak ditanggung asuransi kesehatan, pengganti penghasilan selama pemulihan, operasional usaha, atau kebutuhan keluarga. Klaim tetap perlu formulir dan dokumen sesuai ketentuan polis.`,
        facts: [
          d.claimSubmitDays ? `Klaim diajukan paling lama ${d.claimSubmitDays} hari setelah kejadian atau diagnosis pertama` : null,
          d.claimPayDays ? `Manfaat dibayar paling lambat ${d.claimPayDays} hari kalender setelah klaim disetujui` : null,
          "Formulir dan daftar dokumen klaim tersedia di prudential.co.id/id/claims-and-services/",
        ].filter(isDef),
        script: `"Ini bukan sistem kuitansi, ${sapa}. Kalau klaim disetujui, ${rupiah(d.sumAssured)} dibayar sekaligus${d.claimPayDays ? ` paling lambat ${d.claimPayDays} hari` : ""}, mau dipakai berobat ke mana pun atau untuk menjaga usaha, terserah ${anda}."`,
        source: "RIPLAY hal. 1 (Manfaat Risiko) dan hal. 10 (Cara Pengajuan Klaim)",
      },
    },
    d.conditions
      ? {
          title: `${d.conditions} kondisi kritis ditanggung`,
          detail: "Termasuk kanker, serangan jantung, stroke, dan gagal ginjal.",
          more: {
            explain: `Daftar ${d.conditions} kondisi kritis mencakup penyakit yang paling sering terjadi di usia produktif dan lanjut, termasuk kanker, serangan jantung, stroke, gagal ginjal, penyakit hati dan paru kronis, Alzheimer, Parkinson, dan kehilangan kemampuan hidup mandiri. Setiap kondisi punya definisi medis tersendiri di polis.`,
            facts: [
              d.waitDays ? `Berlaku setelah masa tunggu ${d.waitDays} hari sejak polis mulai atau dipulihkan` : null,
              angio
                ? `Angioplasti (pasang ring jantung): dibayar ${d.angioPct}% UP = ${rupiah(angio)}, tidak mengurangi UP dan polis tetap berjalan`
                : null,
              "Kondisi yang sudah ada atau sudah bergejala sebelum polis mulai tidak ditanggung",
            ].filter(isDef),
            script: `"Penyakit-penyakit besar yang paling kita khawatirkan, seperti kanker, jantung, dan stroke, semuanya masuk daftar. Bahkan pasang ring jantung pun dapat ${rupiah(angio)} tanpa memotong ${rupiah(d.sumAssured)}-nya."`,
            source: `RIPLAY hal. 7 (Tabel Pertanggungan ${d.conditions} Kondisi Kritis)`,
          },
        }
      : null,
    d.accidentPct && d.accidentAge
      ? {
          title: `Proteksi kecelakaan sampai ${rupiah(accTotal)}`,
          detail: `Berlaku sebelum usia ${d.accidentAge}, di usia paling aktif.`,
          more: {
            explain: `Jika meninggal dunia karena kecelakaan sebelum usia ${d.accidentAge}, keluarga menerima UP ditambah manfaat ${d.accidentPct}% UP. Usia sebelum ${d.accidentAge} adalah masa paling banyak bepergian dan bekerja, jadi risikonya paling tinggi di sini.`,
            facts: [
              `UP ${rupiah(d.sumAssured)} + tambahan ${d.accidentPct}% (${rupiah(accExtra)}) = ${rupiah(accTotal)}`,
              `Berlaku sampai sebelum usia ${d.accidentAge}`,
              "Tidak berlaku antara lain untuk olahraga berbahaya tanpa persetujuan tertulis, perkelahian bukan membela diri, dan tugas dinas militer/kepolisian",
            ],
            script: `"Kalau sampai terjadi kecelakaan sebelum usia ${d.accidentAge}, keluarga ${anda} menerima ${rupiah(accTotal)}, bukan hanya ${rupiah(d.sumAssured)}."`,
            source: "RIPLAY hal. 1–2 (Manfaat Meninggal Dunia Akibat Kecelakaan) dan hal. 3 (Pengecualian)",
          },
        }
      : null,
    breakEven
      ? {
          title: `Nilai tunai menyamai total premi di usia ${breakEven.age}`,
          detail: "Setelah itu terus tumbuh dan dijamin.",
          more: {
            explain: `Nilai tunai adalah uang yang bisa diambil jika polis ditebus (dihentikan) sebelum usia ${E}. Nilainya dijamin, artinya tidak bergantung pada kondisi pasar. Di tahun ke-${breakEven.year} nilai tunai sudah sama dengan semua premi yang dibayar, dan setelah itu terus naik melebihi premi.`,
            facts: cvAt([P, 10, breakEven.year, 25, lastCv?.year ?? 0].filter((v, i, a) => v && a.indexOf(v) === i)),
            script: `"Seandainya di usia ${breakEven.age} ${anda} perlu dana dan memilih menebus polis, semua premi yang dibayar sudah kembali penuh lewat nilai tunai. Kalau tidak ditebus, nilainya terus bertambah dan perlindungan tetap jalan."`,
            source: "RIPLAY hal. 6 (Ilustrasi Nilai Tunai)",
          },
        }
      : null,
  ];

  const monthly = d.annualModalFactor ? d.premium / d.annualModalFactor : 0;
  const minus: (Point | null)[] = [
    {
      title: `Premi per tahun ${rupiah(d.premium)}`,
      detail: d.coverYears
        ? `Dipadatkan ${P} tahun. Jika dirata-rata atas ${d.coverYears} tahun perlindungan, hanya sekitar ${rupiah(total / d.coverYears)} per tahun.`
        : `Dipadatkan hanya ${P} tahun.`,
      more: {
        explain: `Premi terasa besar karena seluruh biaya perlindungan dipadatkan dalam ${P} tahun. Bandingkan dengan lamanya perlindungan: biayanya jadi kecil per tahun. Jika arus kas nasabah lebih nyaman dicicil, ada pilihan frekuensi bayar lain dan masa bayar yang lebih panjang, tetapi total premi akan berbeda.`,
        facts: [
          d.coverYears ? `Rata-rata atas ${d.coverYears} tahun perlindungan: sekitar ${rupiah(total / d.coverYears)} per tahun` : null,
          `Setara sekitar ${rpFull(d.premium / 12)} per bulan atau ${rpFull(d.premium / 365)} per hari selama ${P} tahun`,
          monthly
            ? `Jika bayar bulanan: premi bulanan sekitar ${rupiah(monthly)} (premi tahunan = ${d.annualModalFactor}× premi bulanan), jadi total setahun lebih besar daripada bayar tahunan`
            : null,
          d.payOptions ? `Masa bayar bisa dipilih ${d.payOptions} tahun (premi akan dihitung ulang)` : null,
          "Disarankan autodebit agar tidak terlewat jatuh tempo; ada masa leluasa sekitar 1 bulan setelah jatuh tempo",
          d.reinstateMonths ? `Jika sempat lapsed, polis bisa dipulihkan dalam ${d.reinstateMonths} bulan (dengan syarat underwriting)` : null,
        ].filter(isDef),
        script: `"Memang terasa besar karena dipadatkan ${P} tahun, ${sapa}. Tapi kalau dibagi ke ${d.coverYears ?? "seluruh"} tahun perlindungannya, cuma sekitar ${rupiah(total / (d.coverYears || P))} setahun."`,
        source: "RIPLAY hal. 1 (Fitur Utama) dan hal. 8 (Premi, tabel modal faktor)",
      },
    },
    atPay
      ? {
          title: `Nilai tunai awal masih kecil (${rupiah(atPay.value)} di tahun ke-${P})`,
          detail: `Polis proteksi jangka panjang: makin lama dipertahankan, makin besar nilainya${breakEven ? `, menyamai premi di usia ${breakEven.age}` : ""}.`,
          more: {
            explain: `Di tahun-tahun awal, sebagian besar premi dipakai untuk membiayai perlindungan dan biaya penerbitan polis, jadi nilai tunainya masih di bawah premi yang dibayar. Jika polis ditebus di awal, nasabah akan menerima lebih kecil dari premi dan perlindungannya berhenti. Karena itu produk ini paling tepat untuk dana yang tidak akan dipakai dalam waktu dekat.`,
            facts: cvAt([1, 2, 3, 4, 5, P].filter((v, i, a) => v <= P && a.indexOf(v) === i)).concat(
              breakEven ? [`Menyamai total premi di tahun ke-${breakEven.year} (usia ${breakEven.age})`] : [],
            ),
            script: `"Polis ini untuk perlindungan jangka panjang, ${sapa}, bukan tabungan jangka pendek. Kalau dipertahankan, nilai tunainya dijamin terus naik${breakEven ? ` dan di usia ${breakEven.age} sudah menyamai semua premi` : ""}."`,
            source: "RIPLAY hal. 6 (Ilustrasi Nilai Tunai dan rumus penebusan)",
          },
        }
      : null,
    d.waitDays
      ? {
          title: `Masa tunggu ${d.waitDays} hari untuk sakit kritis`,
          detail: "Standar industri yang menjaga premi tetap wajar. Manfaat meninggal dunia tidak terkena masa tunggu ini.",
          more: {
            explain: `Selama ${d.waitDays} hari pertama sejak polis mulai (atau sejak polis dipulihkan), kondisi kritis belum bisa diklaim. Aturan ini mencegah orang baru membeli asuransi setelah merasa sakit, sehingga premi semua nasabah tetap wajar. Manfaat meninggal dunia dan kecelakaan tidak memakai masa tunggu ini.`,
            facts: [
              `Masa tunggu: ${d.waitDays} hari sejak tanggal mulai pertanggungan atau pemulihan, mana yang terakhir`,
              `Kondisi kritis yang gejalanya diketahui, didiagnosis, atau diobati selama masa tunggu tidak ditanggung`,
              "Berlaku lagi dari awal jika polis sempat lapsed lalu dipulihkan",
            ],
            script: `"Ada masa tunggu ${d.waitDays} hari untuk sakit kritis, ${sapa}. Aturan seperti ini umum di asuransi penyakit kritis supaya premi tetap adil untuk semua nasabah. Untuk risiko meninggal dunia, perlindungan sudah berjalan sejak polis aktif."`,
            source: "RIPLAY hal. 1 (Manfaat Risiko) dan hal. 2 (Pengecualian poin 1a)",
          },
        }
      : null,
    {
      title: "Polis selesai setelah klaim kritis atau meninggal dibayar",
      detail: `Karena dibayar 100% sekaligus, dana penuh diterima saat paling dibutuhkan${d.angioPct ? ". Klaim angioplasti tidak menghentikan polis" : ""}.`,
      more: {
        explain: `Produk ini membayar UP penuh satu kali. Setelah klaim kondisi kritis atau meninggal dunia disetujui, polis berakhir. Kelebihannya, nasabah langsung menerima dana terbesar di saat paling dibutuhkan, bukan dicicil sedikit-sedikit. Untuk biaya rawat inap rutin, produk ini sebaiknya dipasangkan dengan asuransi kesehatan.`,
        facts: [
          `Klaim kondisi kritis atau meninggal dunia: 100% UP (${rupiah(d.sumAssured)}), lalu polis berakhir`,
          angio ? `Pengecualian: klaim angioplasti ${rupiah(angio)} tidak mengakhiri polis dan tidak mengurangi UP` : null,
          "Angioplasti hanya bisa diklaim selama klaim kritis atau meninggal dunia belum diajukan",
        ].filter(isDef),
        script: `"Kalau terjadi, ${anda} menerima ${rupiah(d.sumAssured)} penuh sekaligus, tidak dicicil, tepat saat sedang butuh-butuhnya."`,
        source: "RIPLAY hal. 1 (Manfaat Risiko) dan hal. 10 (Hal yang Menyebabkan Pertanggungan Berakhir)",
      },
    },
    d.accidentAge
      ? {
          title: `Tambahan kecelakaan hanya sampai usia ${d.accidentAge}`,
          detail: `Perlindungan utama ${rupiah(d.sumAssured)} tetap berjalan sampai usia ${E}.`,
          more: {
            explain: `Tambahan ${d.accidentPct ?? ""}% UP untuk meninggal karena kecelakaan hanya berlaku sebelum usia ${d.accidentAge}, saat aktivitas dan perjalanan paling tinggi. Setelah usia ${d.accidentAge}, meninggal karena kecelakaan tetap dibayar sebagai manfaat meninggal dunia biasa sebesar UP.`,
            facts: [
              `Sebelum usia ${d.accidentAge}: ${rupiah(accTotal)} jika meninggal karena kecelakaan`,
              `Usia ${d.accidentAge} sampai ${E}: tetap ${rupiah(d.sumAssured)} untuk kondisi kritis atau meninggal dunia`,
            ],
            script: `"Tambahan kecelakaannya memang sampai usia ${d.accidentAge}, ${sapa}, karena itu masa paling aktif. Setelah itu ${rupiah(d.sumAssured)}-nya tetap melindungi sampai ${E}."`,
            source: "RIPLAY hal. 1–2 (Manfaat Meninggal Dunia Akibat Kecelakaan)",
          },
        }
      : null,
    {
      title: "Riwayat kesehatan wajib diisi jujur di SPAJ",
      detail: "Justru melindungi nasabah: klaim berjalan lancar tanpa sengketa.",
      more: {
        explain: `Data kesehatan, pekerjaan, hobi, dan status merokok di SPAJ menjadi dasar penerbitan polis. Jika kelak ditemukan data yang tidak sesuai, meskipun tidak disengaja, perusahaan bisa menolak klaim, menyesuaikan premi, atau mengakhiri polis. Mengisi dengan lengkap dan jujur sejak awal adalah cara paling aman supaya klaim nanti tidak dipersoalkan.`,
        facts: [
          d.contestYears ? `Masa peninjauan (contestable period): ${d.contestYears} tahun sejak polis mulai atau dipulihkan` : null,
          "Kondisi kritis yang sudah dialami sebelum polis mulai tidak ditanggung",
          "Mungkin ada pemeriksaan kesehatan di rumah sakit atau laboratorium yang ditunjuk",
          d.freeLookDays ? `Masa mempelajari polis ${d.freeLookDays} hari: polis bisa dibatalkan dan premi dikembalikan (dikurangi biaya, jika ada)` : null,
        ].filter(isDef),
        script: `"Isi riwayat kesehatannya selengkap mungkin ya, ${sapa}. Ini justru melindungi ${anda}, supaya nanti waktu klaim tidak ada yang dipersoalkan."`,
        source: "RIPLAY hal. 2 (Pengecualian), hal. 9 (Polis Dapat Dibatalkan) dan hal. 11 (Catatan Penting)",
      },
    },
  ];

  return { plus: plus.filter(isDef), minus: minus.filter(isDef) };
}
