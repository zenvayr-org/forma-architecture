// Minimal client-side PDF writer (no dependency): Helvetica, orange accents,
// automatic pagination. Text is wrapped by the caller into lines.
export function generatePdf(title: string, lines: string[]): Blob {
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)").replace(/[^\x20-\x7E]/g, "-");
  const perPage = 42;
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += perPage) pages.push(lines.slice(i, i + perPage));
  if (!pages.length) pages.push([]);
  const objects: string[] = [];
  const add = (body: string) => { objects.push(body); return objects.length; };
  const fontId = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const boldId = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const serifId = add("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >>");
  const pageIds: number[] = [];
  const contentIds: number[] = [];
  pages.forEach((pageLines, pi) => {
    let stream = "";
    stream += "1 0.54 0 rg 0 792 612 6 re f\n"; // orange top rule
    if (pi === 0) {
      stream += `BT /F3 34 Tf 0.08 0.08 0.08 rg 56 724 Td (${esc("Forma")}) Tj ET\n`;
      stream += `BT /F2 15 Tf 0.1 0.1 0.1 rg 56 694 Td (${esc(title)}) Tj ET\n`;
    }
    let y = pi === 0 ? 662 : 740;
    for (const line of pageLines) {
      const isHeading = line.startsWith("## ");
      const text = isHeading ? line.slice(3) : line;
      if (isHeading) y -= 8;
      stream += `BT /${isHeading ? "F2" : "F1"} ${isHeading ? 12 : 10.5} Tf ${isHeading ? "0.1 0.1 0.1" : "0.25 0.25 0.25"} rg 56 ${y} Td (${esc(text)}) Tj ET\n`;
      y -= isHeading ? 20 : 16;
    }
    stream += `BT /F1 8.5 Tf 0.45 0.45 0.45 rg 56 40 Td (${esc("Forma Architecture - concept demonstration by ZENVAYR. Preliminary estimate only.")}) Tj ET\n`;
    stream += `BT /F1 8.5 Tf 0.45 0.45 0.45 rg 520 40 Td (${pi + 1} / ${pages.length}) Tj ET\n`;
    contentIds.push(add(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`));
  });
  const pagesId = objects.length + pages.length + 1;
  pages.forEach((_, pi) => {
    pageIds.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] /Contents ${contentIds[pi]} 0 R /Resources << /Font << /F1 ${fontId} 0 R /F2 ${boldId} 0 R /F3 ${serifId} 0 R >> >> >>`));
  });
  add(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`);
  const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((body, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${body}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((o) => { pdf += `${String(o).padStart(10, "0")} 00000 n \n`; });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}
export function downloadPdf(filename: string, title: string, lines: string[]) {
  const url = URL.createObjectURL(generatePdf(title, lines));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
