"use client";

/**
 * Membaca PDF di browser dan mengembalikan teks per baris
 * (item teks dikelompokkan berdasarkan posisi vertikal, lalu diurutkan kiri ke kanan).
 */
export async function readPdfLines(buffer: ArrayBuffer): Promise<string[]> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer), isEvalSupported: false }).promise;
  const lines: string[] = [];

  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    const rows = new Map<number, [number, string][]>();

    for (const item of content.items) {
      if (!("str" in item) || !item.str.trim()) continue;
      const y = Math.round(item.transform[5] / 2) * 2;
      if (!rows.has(y)) rows.set(y, []);
      rows.get(y)!.push([item.transform[4], item.str]);
    }

    [...rows.keys()]
      .sort((a, b) => b - a)
      .forEach((y) =>
        lines.push(
          rows
            .get(y)!
            .sort((a, b) => a[0] - b[0])
            .map((x) => x[1])
            .join(" ")
            .replace(/\s+/g, " ")
            .trim(),
        ),
      );
  }

  await doc.destroy();
  return lines;
}
