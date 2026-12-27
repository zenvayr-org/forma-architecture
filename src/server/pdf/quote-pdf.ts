import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
export function quotePdfToken(reference: string) {
  const secret = process.env.AUTH_SECRET ?? "dev-secret";
  return createHmac("sha256", secret).update(`quote-pdf:${reference}`).digest("hex").slice(0, 32);
}
export function verifyQuotePdfToken(reference: string, token: string) {
  const expected = Buffer.from(quotePdfToken(reference));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
// Minimal server PDF (same visual language as the client generator).
export function buildQuotePdf(lines: string[]): Buffer {
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7E]/g, "-");
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += 42) pages.push(lines.slice(i, i + 42));
  if (!pages.length) pages.push([]);
  const objects: string[] = [];
  const pageIds: number[] = [];
  let nextId = 3;
  const contentIds: number[] = [];
  for (const page of pages) {
    let y = 800;
    let stream = "0.85 0.85 0.83 rg 0 820 595 22 re f\n1 0.54 0 rg 0 818 595 3 re f\n";
    for (const line of page) {
      if (line.startsWith("## ")) {
        stream += `BT /F2 15 Tf 0.1 0.1 0.1 rg 48 ${y} Td (${esc(line.slice(3))}) Tj ET\n`;
        y -= 24;
      } else if (line === "") y -= 12;
      else {
        stream += `BT /F1 11 Tf 0.16 0.16 0.16 rg 48 ${y} Td (${esc(line)}) Tj ET\n`;
        y -= 17;
      }
    }
    stream += `BT /F1 8 Tf 0.4 0.4 0.4 rg 48 36 Td (Forma Architecture - concept demonstration by ZENVAYR. Preliminary illustrative estimate.) Tj ET\n`;
    contentIds.push(nextId++);
    pageIds.push(nextId++);
    objects[contentIds[contentIds.length - 1]] = `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}endstream`;
  }
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  pageIds.forEach((id, i) => {
    objects[id] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${contentIds[i]} 0 R /Resources << /Font << /F1 ${nextId} 0 R /F2 ${nextId + 1} 0 R >> >> >>`;
  });
  objects[nextId] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  objects[nextId + 1] = "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold >>";
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (let id = 1; id < objects.length; id++) {
    if (!objects[id]) continue;
    offsets[id] = Buffer.byteLength(pdf);
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id++) {
    pdf += `${String(offsets[id] ?? 0).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, "utf8");
}
