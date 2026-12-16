#!/usr/bin/env node
/**
 * Repository Integrity Validator (Docs-as-Code Gate)
 * Checks:
 *  1. Zero bare [[Wikilinks]] outside code blocks/inline code in all .md files (excluding _raw/)
 *  2. Zero broken relative links or directory-only links in all .md files (excluding _raw/)
 *  3. 1:1 parity between diagrams/src/*.drawio and diagrams/rendered/*.{svg,png}
 *  4. XML validity check on all diagrams/src/*.drawio (forbids "--" inside XML comments)
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
let errors = 0;

function walk(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === '.obsidian' || entry.name === '_raw' || entry.name === 'node_modules') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, results);
    else results.push(full);
  }
  return results;
}

const allFiles = walk(root);
const mdFiles = allFiles.filter(f => f.endsWith('.md'));

for (const file of mdFiles) {
  const raw = fs.readFileSync(file, 'utf8');
  const stripped = raw
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]*`/g, '');

  if (/\[\[.+?\]\]/.test(stripped)) {
    console.error(`[WIKILINK] ${path.relative(root, file)}`);
    errors++;
  }

  const linkRe = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let m;
  while ((m = linkRe.exec(stripped)) !== null) {
    const target = m[1].split('#')[0].trim();
    if (!target || /^(https?:\/\/|mailto:)/i.test(target)) continue;
    const resolved = path.resolve(path.dirname(file), decodeURIComponent(target));
    if (!fs.existsSync(resolved)) {
      console.error(`[BROKEN LINK] ${path.relative(root, file)} -> ${target}`);
      errors++;
    } else if (fs.statSync(resolved).isDirectory()) {
      console.error(`[DIR LINK] ${path.relative(root, file)} -> ${target}`);
      errors++;
    }
  }
}

const srcDir = path.join(root, 'diagrams', 'src');
const renDir = path.join(root, 'diagrams', 'rendered');
const drawioFiles = fs.existsSync(srcDir) ? fs.readdirSync(srcDir).filter(f => f.endsWith('.drawio')) : [];
const renderedFiles = fs.existsSync(renDir) ? fs.readdirSync(renDir).filter(f => f.endsWith('.svg') || f.endsWith('.png')) : [];

for (const df of drawioFiles) {
  const base = path.basename(df, '.drawio');
  const full = path.join(srcDir, df);
  const xml = fs.readFileSync(full, 'utf8');
  const commentRe = /<!--([\s\S]*?)-->/g;
  let cm;
  while ((cm = commentRe.exec(xml)) !== null) {
    if (cm[1].includes('--')) {
      console.error(`[XML COMMENT ERROR] ${df} contains "--" inside XML comment`);
      errors++;
    }
  }
  const hasRender = renderedFiles.includes(`${base}.svg`) || renderedFiles.includes(`${base}.png`);
  if (!hasRender) {
    console.error(`[MISSING RENDER] diagrams/src/${df} has no matching SVG/PNG in diagrams/rendered/`);
    errors++;
  }
}

for (const rf of renderedFiles) {
  const base = rf.replace(/\.(svg|png)$/i, '');
  if (!drawioFiles.includes(`${base}.drawio`)) {
    console.error(`[ORPHAN RENDER] diagrams/rendered/${rf} has no matching .drawio in diagrams/src/`);
    errors++;
  }
}

console.log(`Validated ${mdFiles.length} Markdown files and ${drawioFiles.length} Draw.io diagrams. Errors: ${errors}`);
if (errors > 0) process.exit(1);
