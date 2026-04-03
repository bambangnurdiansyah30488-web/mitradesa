import puppeteer from "puppeteer";
import fs from "fs/promises";
import path from "path";

/**
 * Render HTML string → PDF file.
 * Returns absolute file path dari file yang disimpan.
 */
export async function renderPdf(opts: {
  html: string;
  outputDir: string;
  filename: string;
}): Promise<string> {
  const { html, outputDir, filename } = opts;

  // FIX: guard against empty template — surface error immediately before
  // launching Puppeteer rather than silently producing a blank PDF.
  if (!html.trim()) {
    throw new Error("renderPdf: HTML template kosong — tidak dapat generate PDF");
  }

  await fs.mkdir(outputDir, { recursive: true });

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const filePath = path.join(outputDir, filename);
    await page.pdf({
      path: filePath,
      format: "A4",
      margin: { top: "20mm", right: "15mm", bottom: "20mm", left: "15mm" },
      printBackground: true,
    });

    return filePath;
  } finally {
    await browser.close();
  }
}

/**
 * Inject data penduduk + submission.data ke HTML template.
 * Placeholder format: {{FIELD_NAME}}
 */
export function injectTemplate(
  htmlTemplate: string,
  data: Record<string, unknown>
): string {
  return htmlTemplate.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    const val = data[key];
    return val !== undefined ? String(val) : `{{${key}}}`;
  });
}
