const OFFLINE_KEY = 'noorpath_offline_reading_v1';

export interface OfflineEntry {
  key: string;
  title: string;
  route: string;
  savedAt: string;
  html: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const PRINT_STYLES = `
  @page { size: A4; margin: 18mm 16mm 20mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Noto Serif Bengali', 'Hind Siliguri', Georgia, serif; color: #1F2937; line-height: 1.9; font-size: 12.5pt; }
  h1 { font-size: 21pt; color: #0C4A3A; margin: 0 0 6px; }
  h2 { font-size: 15pt; color: #0C4A3A; margin: 22px 0 8px; border-bottom: 1px solid #D7AE62; padding-bottom: 4px; }
  h3 { font-size: 13pt; color: #1A4D2E; margin: 16px 0 6px; }
  p { margin: 0 0 10px; text-align: justify; }
  .np-print-sub { color: #8A6A2F; font-size: 11pt; margin-bottom: 14px; }
  .np-print-meta { border-top: 1px solid #E5E7EB; margin-top: 26px; padding-top: 8px; font-size: 9.5pt; color: #6B7280; }
  .arabic { font-family: 'Noto Naskh Arabic', 'Amiri', serif; direction: rtl; text-align: right; font-size: 17pt; line-height: 2.1; }
  blockquote { border-left: 3px solid #D7AE62; margin: 10px 0; padding: 6px 12px; background: #FAF8F4; }
  ul, ol { padding-left: 22px; margin: 0 0 10px; }
  li { margin-bottom: 5px; }
  .ref { font-size: 9.5pt; color: #6B7280; }
`;

export function buildPrintDocument(title: string, bodyHtml: string, subtitle = ''): string {
  const safeTitle = escapeHtml(title);
  return `<!doctype html>
<html lang="bn"><head><meta charset="utf-8" />
<title>${safeTitle} — নূরপথ</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600&family=Noto+Naskh+Arabic:wght@400;700&family=Noto+Serif+Bengali:wght@400;600;700&display=swap" rel="stylesheet" />
<style>${PRINT_STYLES}</style></head>
<body>
  <h1>${safeTitle}</h1>
  ${subtitle ? `<div class="np-print-sub">${escapeHtml(subtitle)}</div>` : ''}
  ${bodyHtml}
  <div class="np-print-meta">নূরপথ (NoorPath) — noorpath-eight.vercel.app · তথ্যসূত্রসহ ইসলামিক জ্ঞান</div>
</body></html>`;
}

export function printAsPdf(title: string, bodyHtml: string, subtitle = ''): void {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc) {
    frame.remove();
    return;
  }
  doc.open();
  doc.write(buildPrintDocument(title, bodyHtml, subtitle));
  doc.close();
  const trigger = () => {
    try {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
    } finally {
      window.setTimeout(() => frame.remove(), 1500);
    }
  };
  if (doc.readyState === 'complete') window.setTimeout(trigger, 250);
  else frame.onload = () => window.setTimeout(trigger, 250);
}

function escapeXml(raw: string): string {
  return (raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function plainTextToHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeXml(block.trim()).replace(/\n/g, '<br />')}</p>`)
    .join('\n');
}

export interface EpubChapter {
  title: string;
  html: string;
}

export interface EpubBook {
  title: string;
  author?: string;
  subtitle?: string;
  chapters: EpubChapter[];
}

/** Builds a valid EPUB 3 archive (mimetype, container, OPF, NAV, XHTML chapters). */
export async function buildEpub(book: EpubBook): Promise<Blob> {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const id = `urn:uuid:${crypto.randomUUID()}`;
  const slug = (book.title || 'noorpath').toLowerCase().replace(/[^a-z0-9\u0980-\u09ff]+/g, '-').replace(/^-|-$/g, '') || 'noorpath';

  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
  zip.file(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml" /></rootfiles>
</container>`
  );

  const chapterFiles = book.chapters.map((ch, i) => ({
    id: `ch${i + 1}`,
    href: `chapter${i + 1}.xhtml`,
    title: ch.title,
    html: ch.html,
  }));

  zip.file(
    'OEBPS/content.opf',
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="bn">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">${id}</dc:identifier>
    <dc:title>${escapeXml(book.title)}</dc:title>
    <dc:language>bn</dc:language>
    <dc:creator>${escapeXml(book.author || 'নূরপথ (NoorPath)')}</dc:creator>
    <meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav" />
    <item id="style" href="style.css" media-type="text/css" />
    ${chapterFiles.map((c) => `<item id="${c.id}" href="${c.href}" media-type="application/xhtml+xml" />`).join('\n    ')}
  </manifest>
  <spine>
    ${chapterFiles.map((c) => `<itemref idref="${c.id}" />`).join('\n    ')}
  </spine>
</package>`
  );

  zip.file(
    'OEBPS/style.css',
    `body { font-family: serif; line-height: 1.8; margin: 1.2em; }
h1 { color: #0C4A3A; font-size: 1.5em; }
h2 { color: #1A4D2E; font-size: 1.2em; margin-top: 1.4em; }
.arabic { direction: rtl; text-align: right; font-size: 1.4em; line-height: 2; }
.ref { color: #6B7280; font-size: 0.85em; }
p { text-align: justify; }`
  );

  zip.file(
    'OEBPS/nav.xhtml',
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="bn">
<head><title>${escapeXml(book.title)}</title><link rel="stylesheet" href="style.css" /></head>
<body>
  <nav epub:type="toc" id="toc"><h1>সূচিপত্র</h1><ol>
    ${chapterFiles.map((c) => `<li><a href="${c.href}">${escapeXml(c.title)}</a></li>`).join('\n    ')}
  </ol></nav>
</body></html>`
  );

  chapterFiles.forEach((c) => {
    zip.file(
      `OEBPS/${c.href}`,
      `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="bn">
<head><title>${escapeXml(c.title)}</title><link rel="stylesheet" href="style.css" /></head>
<body>${c.html}</body></html>`
    );
  });

  return zip.generateAsync({ type: 'blob', mimeType: 'application/epub+zip', compression: 'DEFLATE' });
}

export async function downloadEpub(book: EpubBook): Promise<void> {
  const blob = await buildEpub(book);
  const safe = (book.title || 'noorpath').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 80);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safe}.epub`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function htmlToEpubChapter(title: string, html: string): EpubChapter {
  return { title, html: plainTextToHtml(html.replace(/<[^>]+>/g, ' ').replace(/[ \t]+/g, ' ')) };
}

export function readOfflineEntries(): OfflineEntry[] {
  try {
    const raw = localStorage.getItem(OFFLINE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as OfflineEntry[];
    return Array.isArray(parsed) ? parsed.sort((a, b) => b.savedAt.localeCompare(a.savedAt)) : [];
  } catch {
    return [];
  }
}

export function isSavedOffline(key: string): boolean {
  return readOfflineEntries().some((e) => e.key === key);
}

export function saveOffline(entry: Omit<OfflineEntry, 'savedAt'>): boolean {
  try {
    const list = readOfflineEntries().filter((e) => e.key !== entry.key);
    list.unshift({ ...entry, savedAt: new Date().toISOString() });
    localStorage.setItem(OFFLINE_KEY, JSON.stringify(list.slice(0, 60)));
    return true;
  } catch {
    return false;
  }
}

export function removeOffline(key: string): void {
  try {
    const list = readOfflineEntries().filter((e) => e.key !== key);
    localStorage.setItem(OFFLINE_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

export function toggleOffline(entry: Omit<OfflineEntry, 'savedAt'>): boolean {
  if (isSavedOffline(entry.key)) {
    removeOffline(entry.key);
    return false;
  }
  return saveOffline(entry);
}

export function getOfflineEntry(key: string): OfflineEntry | undefined {
  return readOfflineEntries().find((e) => e.key === key);
}

export interface ShareResult {
  ok: boolean;
  method: 'native' | 'clipboard' | 'none';
}

export async function shareContent(title: string, text: string, url: string): Promise<ShareResult> {
  const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> };
  if (typeof nav.share === 'function') {
    try {
      await nav.share({ title, text, url });
      return { ok: true, method: 'native' };
    } catch {
      // user cancelled or unsupported payload — fall through to clipboard
    }
  }
  try {
    await navigator.clipboard.writeText(`${title}\n${text}\n${url}`);
    return { ok: true, method: 'clipboard' };
  } catch {
    return { ok: false, method: 'none' };
  }
}
