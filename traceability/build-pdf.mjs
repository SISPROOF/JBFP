#!/usr/bin/env node
/**
 * Executive Submission PDF Generator (Docs-as-Code Single Source of Truth)
 * Reads locked docs/01..05.md + traceability/matrix.md (READ-ONLY),
 * applies submission-grade filtering, BiDi/RTL isolation, Landscape pages
 * for wide vector SVG diagrams & traceability matrix, and renders to PDF
 * via local headless Chrome.
 *
 * Usage: node traceability/build-pdf.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const PORTAL_URL = 'https://sisproof.github.io/JBFP/';
const PROTOTYPE_URL = 'https://sisproof.github.io/JBFP/prototypes/index.html';
const REPO_URL = 'https://github.com/SISPROOF/JBFP';

const OUT_DIR = path.join(ROOT, 'submission');
const OUT_PDF = path.join(OUT_DIR, 'garage-hakochav-system-spec.pdf');
const TMP_HTML = path.join(OUT_DIR, '_print_source.html');

const CHAPTERS = [
  {
    id: 'ch-01',
    num: '01',
    title: 'ייזום ומצב קיים (Initiation & As-Is)',
    subtitle: 'תקציר ארגוני, ניתוח פערי מצב קיים, מטרות ויעדי SMART, עץ תהליכים ותרשים הקשר',
    file: 'docs/01-initiation-and-as-is.md'
  },
  {
    id: 'ch-02',
    num: '02',
    title: 'מסמך חקר דרישות (SRS)',
    subtitle: 'גבולות תכולה (FFU), 11 ערסלים, 87 דרישות פונקציונליות אטומיות, דרישות איכות (NFR) וחוקים עסקיים',
    file: 'docs/02-srs-requirements.md'
  },
  {
    id: 'ch-03',
    num: '03',
    title: 'אפיון תהליכי והתנהגותי (Use Cases & Activity)',
    subtitle: 'ארכיטקטורת 11 מארזים, קטלוג 87 תרחישי שימוש + 6 הפשטות, 4 תרשימי UCD, 7 תסריטים מפורטים ו-3 תרשימי פעילות',
    file: 'docs/03-behavioral-use-cases.md'
  },
  {
    id: 'ch-04',
    num: '04',
    title: 'מודל נתונים מושגי (Barker ERD)',
    subtitle: '33 ישויות ליבה + 2 תתי-ישויות Box-in-Box, 11 טבלאות Lookup, הגנה ארכיטקטונית, הנחות עבודה ושאלות פתוחות',
    file: 'docs/04-data-model-erd.md'
  },
  {
    id: 'ch-05',
    num: '05',
    title: 'מוקאפים פונקציונליים וזרימת מסכים (UI/UX)',
    subtitle: 'ארכיטקטורת מידע, נגישות WCAG AA ו-6 מסכי ליבה באב-טיפוס פונקציונלי חי',
    file: 'docs/05-ui-ux-prototypes.md'
  }
];

const LANDSCAPE_DIAGRAMS = new Set([
  'ch01-process-tree',
  'ch01-context-diagram',
  'ch03-packages',
  'ch03-ucd-01-appointments-intake',
  'ch03-ucd-02-service-and-quotes',
  'ch03-ucd-03-inventory-procurement',
  'ch03-ucd-04-finance-pricing-hr',
  'ch03-activity-01-booking-and-override',
  'ch03-activity-02-parts-issuance',
  'ch03-activity-03-billing-and-release',
  'ch04-erd-barker'
]);

const SCREEN_LINKS = {
  'scr-01-appointments-calendar':    { code: 'SCR-01', query: '?screen=SCR-01&role=rep' },
  'scr-02-service-ticket-hub':       { code: 'SCR-02', query: '?screen=SCR-02&role=foreman' },
  'scr-03-quotes-and-approval':      { code: 'SCR-03', query: '?screen=SCR-03&role=rep' },
  'scr-04-warehouse-parts-issuance': { code: 'SCR-04', query: '?screen=SCR-04&role=storekeeper' },
  'scr-05-billing-and-release':      { code: 'SCR-05', query: '?screen=SCR-05&role=rep&ticket=TK-2026-1044' },
  'scr-06-customers-fleet-and-bi':   { code: 'SCR-06', query: '?screen=SCR-06&role=manager&tab=bi' }
};

function escHtml(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fileUri(relPath, baseDir) {
  const abs = path.resolve(baseDir, relPath);
  return 'file:///' + abs.replace(/\\/g, '/').replace(/ /g, '%20');
}

function resolveDocLink(href) {
  if (/^https?:\/\//i.test(href)) return href;
  if (href.includes('01-initiation-and-as-is.md')) return '#ch-01';
  if (href.includes('02-srs-requirements.md')) return '#ch-02';
  if (href.includes('03-behavioral-use-cases.md')) return '#ch-03';
  if (href.includes('04-data-model-erd.md')) return '#ch-04';
  if (href.includes('05-ui-ux-prototypes.md')) return '#ch-05';
  if (href.includes('matrix.md')) return '#appendix-traceability';
  if (href.includes('prototypes/index.html')) return PROTOTYPE_URL;
  if (href.includes('diagrams/rendered/')) {
    const slug = path.basename(href, path.extname(href));
    return `${PORTAL_URL}#diagram=${slug}`;
  }
  const clean = href.replace(/^\.\.\//, '').replace(/^\.\//, '');
  return `${REPO_URL}/blob/main/${clean}`;
}

function renderInline(text, sharedTokens = null) {
  const isRoot = !sharedTokens;
  const tokens = sharedTokens || [];

  // Preserve inline code spans first so BiDi isolation wraps them cleanly
  let s = text.replace(/`([^`]+)`/g, (_, code) => {
    const idx = tokens.length;
    const isAsciiId = /^[A-Za-z0-9_./:+<> -]+$/.test(code) || /^(?:FR|NFR|BR|UC|GAP|GOAL|OBJ|HAM|PKG|SCR|AD|E\d|FFU|XOR|OCP|DRY|SQL|RTL|WCAG)/.test(code);
    const cls = isAsciiId ? 'code-ltr' : 'code-he';
    const dirAttr = isAsciiId ? ' dir="ltr"' : ' dir="rtl"';
    tokens.push(`<code class="${cls}"${dirAttr}>${escHtml(code)}</code>`);
    return `\u0000T${idx}\u0000`;
  });

  // Markdown links [label](href) — pass shared tokens so nested code spans never become undefined
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const idx = tokens.length;
    const target = resolveDocLink(href.trim());
    const ext = target.startsWith('#') ? '' : ' target="_blank" rel="noopener"';
    tokens.push(`<a href="${escHtml(target)}"${ext}>${renderInline(label, tokens)}</a>`);
    return `\u0000T${idx}\u0000`;
  });

  s = escHtml(s);

  // Bold & Italic
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*]+?)\*(?=[\s).,;:]|$)/g, '$1<em>$2</em>');

  // Isolate bare English acronyms/IDs/parenthetical Latin phrases for spotless RTL
  s = s.replace(/\(([A-Za-z0-9 &+:/.,'"—–-]{2,})\)/g, '<span class="ltr-iso" dir="ltr">($1)</span>');

  if (isRoot) {
    // Iteratively restore nested tokens (e.g. code inside link)
    let prev;
    do {
      prev = s;
      s = s.replace(/\u0000T(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
    } while (s !== prev);
  }
  return s;
}

function stripMdForWidth(s = '') {
  return String(s)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .trim();
}

function computeColWidths(headers, rows, isWide) {
  const n = headers.length;
  const minPct = isWide ? 5.8 : (n >= 6 ? 8.5 : 10);
  const maxPct = isWide ? 16 : (n >= 6 ? 28 : 42);

  const weights = headers.map((h, idx) => {
    const hLen = stripMdForWidth(h).length;
    const lengths = rows.map(r => stripMdForWidth(r[idx] || '').length).sort((a, b) => a - b);
    const p75 = lengths.length ? lengths[Math.floor(lengths.length * 0.75)] : hLen;
    const basis = Math.max(hLen * 1.15, p75);
    return Math.pow(Math.max(basis, 4), 0.58);
  });

  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  let pcts = weights.map(w => Math.max(minPct, Math.min(maxPct, (w / sum) * 100)));
  const norm = pcts.reduce((a, b) => a + b, 0) || 100;
  pcts = pcts.map(p => Number(((p / norm) * 100).toFixed(2)));
  return pcts;
}

/**
 * Submission-mode cleaner: keeps 100% of substantive content while stripping
 * internal working callouts, raw-file notes, and redundant walkthrough sections.
 */
function cleanForSubmission(md, chapterId) {
  let lines = md.replace(/\r\n/g, '\n').split('\n');

  // Remove top H1 (we render an executive chapter cover header instead)
  if (lines[0]?.startsWith('# ')) lines.shift();

  // Remove working callout blockquotes right after H1 (`> **מיקום במחזור האפיון:** ...`)
  const out = [];
  let skipSection = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Skip top working metadata blockquotes
    if (line.startsWith('> **מיקום במחזור האפיון:') ||
        line.startsWith('> **מבנה המסמך:') ||
        line.startsWith('> **עקרונות מודולציה:') ||
        line.startsWith('> **עקרון הפרדת הרשויות') ||
        line.startsWith('> **הפעלת האב-טיפוס המתפקד:') ||
        line.startsWith('> **הערה מתודולוגית:')) {
      continue;
    }

    // Skip local Draw.io source notes (replaced by live interactive Zoom & Pan portal links under each figure!)
    if (/^\*קובץ מקור עריך \(Draw\.io XML\):/.test(line.trim())) {
      continue;
    }

    // In Chapter 3, keep §2.ב concise (skip verbose 3-cuts textbook explanation paragraph if redundant? Actually keep it? Wait: user asked for maximum cleanliness — only essentials! Let's trim §2.ב "יישום 3 מבחני הקיטוע" and Ch.5 §4 "זרימת מסכים מקצה לקצה" interactive script!)
    if (chapterId === 'ch-03' && /^### ב\. יישום 3 מבחני הקיטוע/.test(line)) {
      skipSection = true;
      continue;
    }
    if (chapterId === 'ch-05' && /^## 4\. זרימת מסכים מקצה לקצה/.test(line)) {
      skipSection = true;
      continue;
    }
    if (skipSection) {
      if (/^##\s/.test(line) || /^---\s*$/.test(line)) {
        skipSection = false;
        if (/^---\s*$/.test(line)) continue;
      } else {
        continue;
      }
    }

    out.push(line);
  }

  return out.join('\n').trim();
}

function parseMarkdownToHtml(md, baseDir, options = {}) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal rules — keep subtle spacing instead of heavy lines
    if (/^---+$/.test(trimmed)) {
      i++;
      continue;
    }

    // Headings
    const hm = trimmed.match(/^(#{2,4})\s+(.*)$/);
    if (hm) {
      const level = hm[1].length;
      html.push(`<h${level}>${renderInline(hm[2])}</h${level}>`);
      i++;
      continue;
    }

    // Standalone image line: ![alt](path)
    const im = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (im) {
      const alt = im[1];
      const rel = im[2];
      const slug = path.basename(rel, path.extname(rel));
      const src = fileUri(rel, baseDir);
      const isDiagram = LANDSCAPE_DIAGRAMS.has(slug);
      const scrInfo = SCREEN_LINKS[slug];

      if (isDiagram) {
        const deepLink = `${PORTAL_URL}#diagram=${slug}`;
        const isErd = slug === 'ch04-erd-barker';

        // Absorb immediately preceding heading(s) + optional short intro paragraph into the Landscape figure
        // so Chrome never leaves an orphan half-blank Portrait page before a Landscape diagram!
        const absorbed = [];
        if (html.length && /^<p>/.test(html[html.length - 1])) {
          const plain = html[html.length - 1].replace(/<[^>]+>/g, '');
          if (plain.length <= 380 && html.length >= 2 && /^<h[234]>/.test(html[html.length - 2])) {
            absorbed.unshift(html.pop());
          }
        }
        while (html.length && /^<h[234]>/.test(html[html.length - 1]) && absorbed.length < 3) {
          absorbed.unshift(html.pop());
        }

        const absorbedHeading = absorbed.filter(x => /^<h[234]>/.test(x)).join('');
        const absorbedIntro = absorbed.filter(x => /^<p>/.test(x)).join('');
        const headingText = absorbedHeading
          ? `<div class="fig-absorbed-headings">${absorbedHeading}</div>`
          : `<span class="fig-title">${escHtml(alt)}</span>`;

        html.push(`
          <div class="landscape-figure${isErd ? ' erd-figure' : ''}${absorbedIntro ? ' has-intro' : ''}">
            <div class="fig-header">
              <div class="fig-title-col">
                ${headingText}
                ${absorbedIntro ? `<div class="fig-intro">${absorbedIntro}</div>` : ''}
              </div>
              <a class="fig-link" href="${escHtml(deepLink)}" target="_blank" rel="noopener">לפתיחת התרשים בהגדלה אינטראקטיבית (Zoom &amp; Pan) ↗</a>
            </div>
            <div class="fig-frame">
              <img src="${src}" alt="${escHtml(alt)}" class="diagram-img" />
            </div>
          </div>
        `);
      } else if (scrInfo) {
        const liveUrl = `${PROTOTYPE_URL}${scrInfo.query}`;
        const figHtml = `
          <figure class="screen-figure">
            <img src="${src}" alt="${escHtml(alt)}" class="screen-img" />
            <figcaption>
              <span>${escHtml(alt)}</span>
              <a class="fig-link" href="${escHtml(liveUrl)}" target="_blank" rel="noopener">להפעלת מסך ${scrInfo.code} החי באב-טיפוס ↗</a>
            </figcaption>
          </figure>
        `;

        // Group preceding SCR-0X heading + concise bullets with its screenshot on one page
        let h3Idx = -1;
        for (let k = html.length - 1; k >= Math.max(0, html.length - 6); k--) {
          if (/^<h3>/.test(html[k])) {
            h3Idx = k;
            break;
          }
          if (/^<h2>|^<div class="(?:landscape-figure|screen-block)/.test(html[k])) break;
        }
        if (h3Idx !== -1) {
          const lead = html.splice(h3Idx);
          html.push(`<div class="screen-block">${lead.join('\n')}${figHtml}</div>`);
        } else {
          html.push(figHtml);
        }
      } else {
        html.push(`<figure class="screen-figure"><img src="${src}" alt="${escHtml(alt)}" /><figcaption>${escHtml(alt)}</figcaption></figure>`);
      }
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const bq = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        bq.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      html.push(`<blockquote class="callout">${renderInline(bq.join(' '))}</blockquote>`);
      continue;
    }

    // Markdown Table (handles escaped pipes `\|` cleanly without splitting cell contents)
    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
      const splitRow = r => r
        .trim()
        .replace(/\\\|/g, '\u0001PIPE\u0001')
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map(c => c.replace(/\u0001PIPE\u0001/g, '|').trim());
      const headers = splitRow(trimmed);
      const aligns = splitRow(lines[i + 1]).map(c => {
        if (c.startsWith(':') && c.endsWith(':')) return 'center';
        if (c.endsWith(':')) return 'left';
        return 'right';
      });
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      const isCompact = Boolean(options.wideTable) || headers.length >= 7;
      const isMid = !isCompact && headers.length === 6;
      const sizeClass = isCompact ? ' compact-table' : (isMid ? ' mid-table' : '');
      const colWidths = computeColWidths(headers, rows, isCompact);
      const colgroup = `<colgroup>${colWidths.map(w => `<col style="width:${w}%" />`).join('')}</colgroup>`;

      html.push(`<div class="table-wrap"><table class="spec-table${sizeClass}">${colgroup}<thead><tr>${
        headers.map((h, idx) => `<th style="text-align:${aligns[idx] || 'right'}">${renderInline(h)}</th>`).join('')
      }</tr></thead><tbody>${
        rows.map(r => `<tr>${
          headers.map((_, idx) => `<td style="text-align:${aligns[idx] || 'right'}">${renderInline(r[idx] || '')}</td>`).join('')
        }</tr>`).join('')
      }</tbody></table></div>`);
      continue;
    }

    // Unordered / Ordered Lists (supports nested indentation cleanly)
    if (/^(\s*)([-*]|\d+\.)\s+/.test(line)) {
      const listHtml = [];
      const stack = []; // { indent, tag }
      while (i < lines.length && /^(\s*)([-*]|\d+\.)\s+/.test(lines[i])) {
        const lm = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
        const indent = lm[1].length;
        const tag = /^\d+\./.test(lm[2]) ? 'ol' : 'ul';
        const content = lm[3];

        while (stack.length && indent < stack[stack.length - 1].indent) {
          listHtml.push(`</li></${stack.pop().tag}>`);
        }
        if (!stack.length || indent > stack[stack.length - 1].indent) {
          listHtml.push(`<${tag}><li>${renderInline(content)}`);
          stack.push({ indent, tag });
        } else {
          listHtml.push(`</li><li>${renderInline(content)}`);
        }
        i++;
      }
      while (stack.length) {
        listHtml.push(`</li></${stack.pop().tag}>`);
      }
      html.push(listHtml.join(''));
      continue;
    }

    // Paragraph (join contiguous non-special lines)
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{2,4}\s/.test(lines[i].trim()) &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^!\[/.test(lines[i].trim()) &&
      !/^>/.test(lines[i].trim()) &&
      !/^\|/.test(lines[i].trim()) &&
      !/^(\s*)([-*]|\d+\.)\s+/.test(lines[i])
    ) {
      para.push(lines[i].trim());
      i++;
    }
    html.push(`<p>${renderInline(para.join(' '))}</p>`);
  }

  return html.join('\n');
}

function buildHtmlDocument() {
  const chapterSections = CHAPTERS.map(ch => {
    const raw = fs.readFileSync(path.join(ROOT, ch.file), 'utf8');
    const cleaned = cleanForSubmission(raw, ch.id);
    const bodyHtml = parseMarkdownToHtml(cleaned, path.dirname(path.join(ROOT, ch.file)));
    const bannerHtml = `
        <div class="chapter-banner">
          <div class="chapter-num">פרק ${ch.num}</div>
          <h1 class="chapter-title">${renderInline(ch.title)}</h1>
          <p class="chapter-sub">${renderInline(ch.subtitle)}</p>
        </div>`;

    // If a chapter opens directly with a Landscape diagram (Ch.3 Packages, Ch.4 ERD),
    // place the compact chapter banner directly inside the top of that Landscape figure
    // to eliminate an otherwise empty Portrait page!
    if (bodyHtml.trimStart().startsWith('<div class="landscape-figure')) {
      const compactBanner = `
        <div class="chapter-banner compact-banner">
          <div class="chapter-banner-row">
            <span class="chapter-num">פרק ${ch.num}</span>
            <h1 class="chapter-title">${renderInline(ch.title)}</h1>
          </div>
          <p class="chapter-sub">${renderInline(ch.subtitle)}</p>
        </div>`;
      const merged = bodyHtml.replace(
        /<div class="landscape-figure([^"]*)">/,
        `<div class="landscape-figure$1 has-chapter-banner">${compactBanner}`
      );
      return `
      <section id="${ch.id}" class="chapter starts-landscape">
        ${merged}
      </section>
    `;
    }

    return `
      <section id="${ch.id}" class="chapter">
        ${bannerHtml}
        ${bodyHtml}
      </section>
    `;
  }).join('\n');

  // Traceability Matrix Appendix (Landscape)
  const matrixRaw = fs.readFileSync(path.join(ROOT, 'traceability/matrix.md'), 'utf8');
  const matrixCleaned = matrixRaw
    .replace(/^# .*$/m, '')
    .split('## בדיקת כיסוי')[0]
    .trim();
  const matrixHtml = parseMarkdownToHtml(matrixCleaned, path.join(ROOT, 'traceability'), { wideTable: true });

  return `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>מסמך אפיון מערכת מידע — מוסך "הכוכב" (קצרין) | אמיר סיסו</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 18mm 15mm 18mm 15mm;
      @top-right {
        content: 'אפיון מערכת ניהול מוסך "הכוכב" (קצרין)';
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 8.5pt;
        color: #64748b;
        border-bottom: 0.5pt solid #cbd5e1;
        padding-bottom: 3mm;
        margin-bottom: 4mm;
      }
      @top-left {
        content: 'אמיר סיסו · ג\'ון ברייס';
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 8.5pt;
        color: #64748b;
        border-bottom: 0.5pt solid #cbd5e1;
        padding-bottom: 3mm;
        margin-bottom: 4mm;
      }
      @bottom-right {
        content: 'דצמבר 2026 · sisproof.github.io/JBFP';
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 8.5pt;
        color: #64748b;
        border-top: 0.5pt solid #e2e8f0;
        padding-top: 2.5mm;
      }
      @bottom-left {
        content: 'עמוד ' counter(page) ' מתוך ' counter(pages);
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 8.5pt;
        font-weight: 600;
        color: #334155;
        border-top: 0.5pt solid #e2e8f0;
        padding-top: 2.5mm;
      }
    }

    @page cover {
      margin: 0;
      @top-right { content: none; }
      @top-left { content: none; }
      @bottom-right { content: none; }
      @bottom-left { content: none; }
    }

    @page wide {
      size: A4 landscape;
      margin: 11mm 13mm 13mm 13mm;
      @top-right {
        content: 'אפיון מערכת ניהול מוסך "הכוכב" — תרשימים ועקיבות';
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 8pt;
        color: #64748b;
      }
      @top-left {
        content: 'אמיר סיסו · דצמבר 2026';
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 8pt;
        color: #64748b;
      }
      @bottom-right {
        content: 'תצוגה אינטראקטיבית מוגדלת: sisproof.github.io/JBFP';
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 8pt;
        color: #64748b;
      }
      @bottom-left {
        content: 'עמוד ' counter(page) ' מתוך ' counter(pages);
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 8pt;
        font-weight: 600;
        color: #334155;
      }
    }

    * { box-sizing: border-box; }

    html, body {
      margin: 0;
      padding: 0;
      direction: rtl;
      text-align: right;
      font-family: 'Segoe UI', 'Arial', 'Tahoma', sans-serif;
      font-size: 9.8pt;
      line-height: 1.55;
      color: #0f172a;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    a {
      color: #1e40af;
      text-decoration: none;
    }

    /* Spotless BiDi Isolation for English IDs & Code */
    .code-ltr, .ltr-iso {
      direction: ltr;
      unicode-bidi: isolate;
      display: inline-block;
    }

    .code-ltr {
      font-family: 'Consolas', 'Segoe UI', monospace;
      font-size: 8.4pt;
      background: #f1f5f9;
      color: #1e3a8a;
      padding: 0.5px 4px;
      border-radius: 3px;
      border: 0.5pt solid #dbeafe;
      vertical-align: baseline;
    }

    .code-he {
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 8.8pt;
      font-weight: 700;
      background: #f8fafc;
      color: #0f172a;
      padding: 0.5px 4px;
      border-radius: 3px;
      border: 0.5pt solid #e2e8f0;
    }

    /* ==================== COVER PAGE ==================== */
    .cover-page {
      page: cover;
      width: 210mm;
      height: 297mm;
      display: flex;
      flex-direction: column;
      background: #ffffff;
      position: relative;
      overflow: hidden;
      break-after: page;
    }

    .cover-accent-top {
      height: 14mm;
      background: linear-gradient(90deg, #1e40af 0%, #0f172a 100%);
    }

    .cover-accent-side {
      position: absolute;
      top: 14mm;
      right: 0;
      width: 5mm;
      bottom: 0;
      background: #eff6ff;
      border-left: 1pt solid #bfdbfe;
    }

    .cover-body {
      flex: 1;
      padding: 26mm 24mm 20mm 22mm;
      display: flex;
      flex-direction: column;
    }

    .cover-org {
      font-size: 11pt;
      font-weight: 700;
      color: #1e40af;
      letter-spacing: 0.3px;
      margin-bottom: 6mm;
    }

    .cover-badge {
      display: inline-block;
      align-self: flex-start;
      background: #eff6ff;
      border: 1pt solid #bfdbfe;
      color: #1e3a8a;
      font-size: 9.5pt;
      font-weight: 700;
      padding: 4px 14px;
      border-radius: 999px;
      margin-bottom: 10mm;
    }

    .cover-title {
      font-size: 31pt;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.2;
      margin: 0 0 5mm;
    }

    .cover-subtitle {
      font-size: 16pt;
      font-weight: 600;
      color: #334155;
      margin: 0 0 8mm;
    }

    .cover-rule {
      width: 48mm;
      height: 2.5pt;
      background: #2563eb;
      border-radius: 2px;
      margin-bottom: 10mm;
    }

    .cover-summary {
      font-size: 10.5pt;
      color: #475569;
      line-height: 1.7;
      max-width: 155mm;
      margin: 0 0 14mm;
    }

    .cover-kpi-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 4mm;
      margin-bottom: 16mm;
    }

    .cover-kpi {
      border: 0.8pt solid #e2e8f0;
      border-top: 2.5pt solid #1e40af;
      border-radius: 6px;
      padding: 4mm 3.5mm;
      background: #f8fafc;
    }

    .cover-kpi strong {
      display: block;
      font-size: 16pt;
      color: #0f172a;
      line-height: 1.2;
    }

    .cover-kpi span {
      font-size: 8.5pt;
      color: #475569;
    }

    .cover-cta-box {
      background: #eff6ff;
      border: 1.2pt solid #93c5fd;
      border-right: 4.5pt solid #1e40af;
      border-radius: 8px;
      padding: 5.5mm 6.5mm;
      margin-bottom: auto;
    }

    .cover-cta-label {
      font-size: 9pt;
      font-weight: 700;
      color: #1e3a8a;
      margin-bottom: 2mm;
    }

    .cover-cta-link {
      display: inline-block;
      font-size: 12.5pt;
      font-weight: 800;
      color: #1d4ed8;
      text-decoration: underline;
    }

    .cover-cta-note {
      font-size: 8.8pt;
      color: #475569;
      margin-top: 2mm;
    }

    .cover-meta-table {
      width: 100%;
      border-collapse: collapse;
      border-top: 1.5pt solid #0f172a;
      margin-top: 10mm;
    }

    .cover-meta-table td {
      padding: 3.2mm 2mm;
      border-bottom: 0.5pt solid #e2e8f0;
      font-size: 10.5pt;
    }

    .cover-meta-table td:first-child {
      width: 34%;
      font-weight: 700;
      color: #334155;
    }

    /* ==================== TOC PAGE ==================== */
    .toc-page {
      break-after: page;
    }

    .toc-title {
      font-size: 18pt;
      font-weight: 800;
      color: #0f172a;
      border-bottom: 2pt solid #1e40af;
      padding-bottom: 3mm;
      margin: 0 0 7mm;
    }

    .toc-list {
      list-style: none;
      margin: 0 0 10mm;
      padding: 0;
    }

    .toc-item {
      display: flex;
      align-items: baseline;
      gap: 4mm;
      padding: 3.5mm 3mm;
      border-bottom: 0.6pt dashed #cbd5e1;
    }

    .toc-num {
      font-size: 10pt;
      font-weight: 800;
      color: #1e40af;
      background: #eff6ff;
      border: 0.6pt solid #bfdbfe;
      padding: 1px 8px;
      border-radius: 999px;
      white-space: nowrap;
    }

    .toc-main a {
      font-size: 11.5pt;
      font-weight: 700;
      color: #0f172a;
    }

    .toc-sub {
      display: block;
      font-size: 8.8pt;
      color: #475569;
      margin-top: 1mm;
    }

    .toc-web-card {
      background: #f8fafc;
      border: 0.8pt solid #cbd5e1;
      border-right: 3.5pt solid #1e40af;
      border-radius: 8px;
      padding: 4.5mm 5.5mm;
      font-size: 9.2pt;
    }

    .toc-web-card h3 {
      margin: 0 0 2.5mm;
      font-size: 10.5pt;
      color: #0f172a;
    }

    .toc-web-links {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2.5mm 6mm;
    }

    /* ==================== CHAPTERS & TYPOGRAPHY ==================== */
    .chapter {
      break-before: page;
    }

    .chapter-banner {
      border-top: 3pt solid #1e40af;
      border-bottom: 0.8pt solid #cbd5e1;
      background: #f8fafc;
      padding: 4.5mm 5.5mm;
      margin-bottom: 6mm;
      border-radius: 4px;
      break-after: avoid;
    }

    .chapter-num {
      font-size: 9pt;
      font-weight: 800;
      color: #1e40af;
      margin-bottom: 1mm;
    }

    .chapter-title {
      margin: 0 0 1.5mm;
      font-size: 17pt;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.25;
    }

    .chapter-sub {
      margin: 0;
      font-size: 9.2pt;
      color: #475569;
    }

    h2 {
      font-size: 12.8pt;
      font-weight: 800;
      color: #0f172a;
      margin: 6.5mm 0 3mm;
      padding-bottom: 1.5mm;
      border-bottom: 1pt solid #dbeafe;
      break-after: avoid;
    }

    h3 {
      font-size: 10.8pt;
      font-weight: 700;
      color: #1e3a8a;
      margin: 5mm 0 2mm;
      break-after: avoid;
    }

    h4 {
      font-size: 9.8pt;
      font-weight: 700;
      color: #334155;
      margin: 3.5mm 0 1.5mm;
      break-after: avoid;
    }

    p {
      margin: 0 0 2.8mm;
      orphans: 3;
      widows: 3;
    }

    ul, ol {
      margin: 0 0 3mm;
      padding-right: 6mm;
      padding-left: 0;
    }

    li {
      margin-bottom: 1.2mm;
    }

    ul ul, ol ul, ul ol {
      margin-top: 1mm;
      margin-bottom: 1mm;
    }

    .callout {
      margin: 3mm 0 4mm;
      padding: 3mm 4mm;
      background: #f8fafc;
      border-right: 3pt solid #2563eb;
      border-radius: 4px;
      font-size: 9.2pt;
      color: #334155;
      break-inside: avoid;
    }

    /* ==================== TABLES ==================== */
    .table-wrap {
      margin: 2.5mm 0 4.5mm;
    }

    table.spec-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.2pt;
      line-height: 1.38;
      table-layout: fixed;
    }

    table.spec-table.mid-table {
      font-size: 7.5pt;
      line-height: 1.34;
    }

    table.spec-table.compact-table {
      font-size: 6.7pt;
      line-height: 1.28;
    }

    table.spec-table thead {
      display: table-header-group;
    }

    table.spec-table tr {
      break-inside: avoid;
    }

    table.spec-table th {
      background: #0f172a;
      color: #ffffff;
      font-weight: 700;
      padding: 2mm 1.8mm;
      border: 0.5pt solid #1e293b;
      overflow-wrap: break-word;
      vertical-align: middle;
    }

    table.spec-table th .code-ltr,
    table.spec-table th .code-he {
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.3);
      font-size: 0.9em;
      padding: 0 3px;
    }

    table.spec-table td {
      padding: 1.7mm 1.8mm;
      border: 0.5pt solid #cbd5e1;
      vertical-align: top;
      overflow-wrap: break-word;
      word-break: break-word;
    }

    table.spec-table.mid-table th,
    table.spec-table.mid-table td {
      padding: 1.4mm 1.5mm;
    }

    table.spec-table.compact-table th,
    table.spec-table.compact-table td {
      padding: 1.2mm 1.3mm;
    }

    table.spec-table td .code-ltr {
      display: inline;
      font-size: 0.92em;
      padding: 0 2.5px;
      overflow-wrap: anywhere;
    }

    table.spec-table.compact-table td .code-ltr {
      font-size: 0.9em;
      padding: 0 2px;
    }

    table.spec-table tbody tr:nth-child(even) {
      background: #f8fafc;
    }

    /* ==================== LANDSCAPE DIAGRAMS ==================== */
    .landscape-figure {
      page: wide;
      break-before: page;
      break-after: page;
      display: flex;
      flex-direction: column;
      height: 179mm;
    }

    .fig-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 4mm;
      margin-bottom: 2.2mm;
      padding-bottom: 1.5mm;
      border-bottom: 1pt solid #cbd5e1;
    }

    .fig-title-col {
      flex: 1;
      min-width: 0;
    }

    .fig-absorbed-headings h2 {
      margin: 0;
      padding: 0;
      border: none;
      font-size: 11.8pt;
      color: #0f172a;
    }

    .fig-absorbed-headings h3,
    .fig-absorbed-headings h4 {
      margin: 0.5mm 0 0;
      font-size: 10.2pt;
      color: #1e3a8a;
    }

    .fig-intro p {
      margin: 0.8mm 0 0;
      font-size: 8.2pt;
      color: #475569;
      line-height: 1.35;
    }

    .fig-title {
      font-size: 11pt;
      font-weight: 800;
      color: #0f172a;
    }

    .fig-link {
      font-size: 8.4pt;
      font-weight: 700;
      color: #1d4ed8;
      background: #eff6ff;
      border: 0.6pt solid #93c5fd;
      padding: 2px 9px;
      border-radius: 999px;
      text-decoration: none;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .fig-frame {
      flex: 1;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 0.7pt solid #e2e8f0;
      border-radius: 6px;
      background: #ffffff;
      padding: 2mm;
      overflow: hidden;
    }

    .diagram-img {
      max-width: 100%;
      max-height: 158mm;
      width: auto;
      height: auto;
      object-fit: contain;
    }

    .chapter.starts-landscape {
      break-before: auto;
    }

    .chapter-banner.compact-banner {
      padding: 2.2mm 3.5mm;
      margin-bottom: 2.2mm;
    }

    .chapter-banner.compact-banner .chapter-banner-row {
      display: flex;
      align-items: baseline;
      gap: 3mm;
    }

    .chapter-banner.compact-banner .chapter-num {
      margin: 0;
      font-size: 8.5pt;
      white-space: nowrap;
    }

    .chapter-banner.compact-banner .chapter-title {
      font-size: 13pt;
      margin: 0;
    }

    .chapter-banner.compact-banner .chapter-sub {
      font-size: 8pt;
      margin-top: 0.6mm;
    }

    .landscape-figure.has-intro .diagram-img {
      max-height: 150mm;
    }

    .landscape-figure.has-chapter-banner .diagram-img {
      max-height: 136mm;
    }

    table.spec-table td .code-he {
      font-size: 7.7pt;
      padding: 0 2.5px;
    }

    /* ==================== SCREENSHOT FIGURES ==================== */
    .screen-block {
      break-inside: avoid;
      margin: 3.5mm 0 5.5mm;
    }

    .screen-block h3 {
      margin-top: 0;
    }

    .screen-figure {
      margin: 2.5mm 0 1mm;
      border: 0.8pt solid #cbd5e1;
      border-radius: 6px;
      overflow: hidden;
      background: #ffffff;
      break-inside: avoid;
    }

    .screen-img {
      display: block;
      width: 100%;
      max-height: 118mm;
      object-fit: contain;
      background: #f8fafc;
      border-bottom: 0.6pt solid #e2e8f0;
    }

    .screen-figure figcaption {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 3mm;
      padding: 2mm 3.2mm;
      background: #f8fafc;
      font-size: 8.4pt;
      font-weight: 700;
      color: #334155;
    }

    /* ==================== LANDSCAPE APPENDIX ==================== */
    .appendix-landscape {
      page: wide;
      break-before: page;
    }
  </style>
</head>
<body>

  <!-- EXECUTIVE COVER PAGE -->
  <section class="cover-page">
    <div class="cover-accent-top"></div>
    <div class="cover-accent-side"></div>
    <div class="cover-body">
      <div class="cover-org">מכללת ג'ון ברייס · קורס ניתוח מערכות מידע ו-AI</div>
      <div class="cover-badge">פרויקט סיום מקיף בניתוח מערכות מידע</div>

      <h1 class="cover-title">מסמך אפיון מערכת מידע</h1>
      <div class="cover-subtitle">מערכת ניהול מוסך "הכוכב" (קצרין)</div>
      <div class="cover-rule"></div>

      <p class="cover-summary">
        מסמך זה מציג אפיון מערכת מידע שלם מקצה לקצה עבור מוסך השירות המורשה "הכוכב" בקצרין — מחקר מצב קיים וניתוח פערי ליבה, דרך מסמך דרישות <span class="ltr-iso" dir="ltr">(SRS)</span>, אפיון תהליכי והתנהגותי <span class="ltr-iso" dir="ltr">(Use Cases &amp; Activity)</span>, מודל נתונים מושגי <span class="ltr-iso" dir="ltr">(Barker ERD)</span>, ועד אב-טיפוס פונקציונלי חי ומטריצת עקיבות מלאה.
      </p>

      <div class="cover-kpi-row">
        <div class="cover-kpi"><strong>7 פערים</strong><span>9 יעדי SMART מדידים</span></div>
        <div class="cover-kpi"><strong>87</strong><span>דרישות FR ו-UC אטומיות</span></div>
        <div class="cover-kpi"><strong>35</strong><span>ישויות Barker ERD</span></div>
        <div class="cover-kpi"><strong>11 · 6</strong><span>דיאגרמות ומסכים חיים</span></div>
      </div>

      <div class="cover-cta-box">
        <div class="cover-cta-label">סביבת הדגמה אינטראקטיבית חיה (אב-טיפוס מתפקד + סטודיו דיאגרמות Zoom &amp; Pan)</div>
        <a class="cover-cta-link" href="${PORTAL_URL}" target="_blank" rel="noopener">
          למעבר לסביבת הדגמת הפרויקט — לחץ כאן ↗
        </a>
        <div class="cover-cta-note">
          כולל הפעלת 6 מסכי המערכת עם בקרת תפקידים, צפייה חדה בהגדלה בכל 11 הדיאגרמות ותיעוד מלא של תהליך ה-Docs-as-Code.
        </div>
      </div>

      <table class="cover-meta-table">
        <tr><td>שם המגיש</td><td><strong>אמיר סיסו</strong></td></tr>
        <tr><td>מרצה הקורס</td><td>אייל שניידר</td></tr>
        <tr><td>מועד הגשה</td><td>דצמבר 2026</td></tr>
        <tr><td>סביבת הדגמה ומאגר</td><td><a href="${PORTAL_URL}" target="_blank" rel="noopener"><span class="ltr-iso" dir="ltr">sisproof.github.io/JBFP</span></a> &nbsp;·&nbsp; <a href="${REPO_URL}" target="_blank" rel="noopener"><span class="ltr-iso" dir="ltr">github.com/SISPROOF/JBFP</span></a></td></tr>
      </table>
    </div>
  </section>

  <!-- TABLE OF CONTENTS -->
  <section class="toc-page">
    <h1 class="toc-title">תוכן עניינים</h1>
    <ul class="toc-list">
      ${CHAPTERS.map(ch => `
        <li class="toc-item">
          <span class="toc-num">פרק ${ch.num}</span>
          <div class="toc-main">
            <a href="#${ch.id}">${renderInline(ch.title)}</a>
            <span class="toc-sub">${renderInline(ch.subtitle)}</span>
          </div>
        </li>
      `).join('')}
      <li class="toc-item">
        <span class="toc-num">נספח</span>
        <div class="toc-main">
          <a href="#appendix-traceability">מטריצת עקיבות דו-כיוונית מלאה (<span class="ltr-iso" dir="ltr">GAP → FR/NFR → UC/AD → ERD → SCR</span>)</a>
          <span class="toc-sub">כיסוי מלא 100% של כל 7 הפערים העסקיים לאורך כלל 5 פרקי הפרויקט</span>
        </div>
      </li>
    </ul>

    <div class="toc-web-card">
      <h3>קישורים מהירים לסביבת ההדגמה החיה</h3>
      <div class="toc-web-links">
        <div><strong>פורטל הפרויקט הראשי:</strong> <a href="${PORTAL_URL}" target="_blank" rel="noopener">למעבר לפורטל ↗</a></div>
        <div><strong>אב-טיפוס חי (6 מסכים):</strong> <a href="${PROTOTYPE_URL}" target="_blank" rel="noopener">להפעלת האב-טיפוס ↗</a></div>
        <div><strong>מודל Barker ERD בהגדלה:</strong> <a href="${PORTAL_URL}#diagram=ch04-erd-barker" target="_blank" rel="noopener">לפתיחה ב-Zoom &amp; Pan ↗</a></div>
        <div><strong>מאגר Docs-as-Code ויומני בקרה:</strong> <a href="${REPO_URL}" target="_blank" rel="noopener">למאגר GitHub ↗</a></div>
      </div>
    </div>
  </section>

  <!-- CHAPTERS 1..5 -->
  ${chapterSections}

  <!-- TRACEABILITY APPENDIX (LANDSCAPE) -->
  <section id="appendix-traceability" class="appendix-landscape">
    <div class="chapter-banner" style="margin-bottom:4mm;padding:3.5mm 4.5mm;">
      <div class="chapter-num">נספח עקיבות</div>
      <h1 class="chapter-title" style="font-size:14.5pt;">מטריצת עקיבות דו-כיוונית מלאה (פרקים 1–5)</h1>
      <p class="chapter-sub">מיפוי מלא מכל פער עסקי (GAP) אל יעדי SMART, ערסלים/מארזים, דרישות FR/NFR, תרחישי UC/AD, ישויות Barker ERD ומסכי האב-טיפוס (SCR)</p>
    </div>
    ${matrixHtml}
  </section>

</body>
</html>`;
}

function findChrome() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Could not find local Chrome/Edge executable for PDF generation.');
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const html = buildHtmlDocument();
  fs.writeFileSync(TMP_HTML, html, 'utf8');

  const chrome = findChrome();
  const profileDir = path.join(OUT_DIR, '_chrome_pdf_prof');
  const htmlUri = 'file:///' + TMP_HTML.replace(/\\/g, '/').replace(/ /g, '%20');

  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    `--user-data-dir=${profileDir}`,
    '--no-pdf-header-footer',
    '--virtual-time-budget=5000',
    `--print-to-pdf=${OUT_PDF}`,
    htmlUri
  ], { stdio: 'pipe' });

  // Clean temporary build files so submission/ stays spotless
  fs.rmSync(TMP_HTML, { force: true });
  fs.rmSync(profileDir, { recursive: true, force: true });

  const stats = fs.statSync(OUT_PDF);
  console.log(`Generated Submission PDF: ${path.relative(ROOT, OUT_PDF)} (${(stats.size / 1024).toFixed(1)} KB)`);
}

main();
