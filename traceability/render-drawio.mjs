#!/usr/bin/env node
/**
 * Deterministic Draw.io XML (.drawio) -> Clean SVG Renderer (RTL Hebrew aware)
 * Usage: node traceability/render-drawio.mjs [file1.drawio ...]
 * If no args provided, renders all diagrams/src/*.drawio to diagrams/rendered/*.svg
 */
import fs from 'node:fs';
import path from 'node:path';

function decodeXml(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#xa;/gi, '\n');
}

function escapeXml(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseAttrs(tag) {
  const attrs = {};
  const re = /([a-zA-Z0-9_:-]+)="([^"]*)"/g;
  let m;
  while ((m = re.exec(tag)) !== null) {
    attrs[m[1]] = m[2];
  }
  return attrs;
}

function parseStyle(styleStr = '') {
  const style = {};
  for (const part of styleStr.split(';')) {
    if (!part) continue;
    const eq = part.indexOf('=');
    if (eq === -1) style[part] = true;
    else style[part.slice(0, eq)] = part.slice(eq + 1);
  }
  return style;
}

function extractLines(rawVal = '') {
  let text = decodeXml(rawVal);
  // Decode second level when Draw.io stores HTML-encoded entities inside value="..."
  if (text.includes('&quot;') || text.includes('&lt;') || text.includes('&amp;')) {
    text = decodeXml(text);
  }
  const hasBold = /<b>/i.test(text);
  const hasItalic = /<i>/i.test(text);
  text = text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  return { lines, hasBold, hasItalic };
}

function parseDrawio(xml) {
  // Hard XML check: forbid -- inside comments
  const commentRe = /<!--([\s\S]*?)-->/g;
  let cm;
  while ((cm = commentRe.exec(xml)) !== null) {
    if (cm[1].includes('--')) {
      throw new Error('Invalid XML comment containing "--": ' + cm[0].slice(0, 60));
    }
  }

  const cells = [];
  const cellRe = /<mxCell\b([^>]*?)(?:\/>|>([\s\S]*?)<\/mxCell>)/g;
  let m;
  while ((m = cellRe.exec(xml)) !== null) {
    const attrs = parseAttrs(m[1]);
    const inner = m[2] || '';
    const geomMatch = inner.match(/<mxGeometry\b([^>]*?)(?:\/>|>([\s\S]*?)<\/mxGeometry>)/);
    let geom = null;
    const points = [];
    if (geomMatch) {
      const ga = parseAttrs(geomMatch[1]);
      geom = {
        x: parseFloat(ga.x || '0'),
        y: parseFloat(ga.y || '0'),
        w: parseFloat(ga.width || '0'),
        h: parseFloat(ga.height || '0'),
        relative: ga.relative === '1',
      };
      const gi = geomMatch[2] || '';
      const ptRe = /<mxPoint\b([^>]*?)\/>/g;
      let pm;
      while ((pm = ptRe.exec(gi)) !== null) {
        const pa = parseAttrs(pm[1]);
        if (pa.x !== undefined && pa.y !== undefined && !pa.as) {
          points.push({ x: parseFloat(pa.x), y: parseFloat(pa.y) });
        }
      }
    }
    cells.push({
      id: attrs.id,
      parent: attrs.parent,
      value: attrs.value || '',
      style: parseStyle(attrs.style || ''),
      vertex: attrs.vertex === '1',
      edge: attrs.edge === '1',
      source: attrs.source,
      target: attrs.target,
      geom,
      points,
    });
  }
  return cells;
}

function computeAnchor(node, targetPt, exitX, exitY) {
  const { x, y, w, h } = node.geom;
  if (exitX !== undefined && exitY !== undefined) {
    const px = x + w * parseFloat(exitX);
    const py = y + h * parseFloat(exitY);
    if (node.style.ellipse) {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const rx = w / 2;
      const ry = h / 2;
      const clampedY = Math.max(y + 12, Math.min(y + h - 12, py));
      const normY = (clampedY - cy) / ry;
      const xOff = rx * Math.sqrt(Math.max(0, 1 - normY * normY));
      return { x: px >= cx ? cx + xOff : cx - xOff, y: clampedY };
    }
    return { x: px, y: py };
  }
  const cx = x + w / 2;
  const cy = y + h / 2;
  const dx = targetPt.x - cx;
  const dy = targetPt.y - cy;

  if (node.style.ellipse) {
    // Intersect horizontal/vertical ray cleanly with ellipse boundary
    const rx = w / 2;
    const ry = h / 2;
    const clampedY = Math.max(y + 12, Math.min(y + h - 12, targetPt.y));
    const normY = (clampedY - cy) / ry;
    const xOff = rx * Math.sqrt(Math.max(0, 1 - normY * normY));
    return { x: dx >= 0 ? cx + xOff : cx - xOff, y: clampedY };
  }

  if (Math.abs(dx) > Math.abs(dy)) {
    return { x: dx >= 0 ? x + w : x, y: Math.max(y + 8, Math.min(y + h - 8, targetPt.y)) };
  }
  return { x: Math.max(x + 8, Math.min(x + w - 8, targetPt.x)), y: dy >= 0 ? y + h : y };
}

function renderSvg(cells) {
  const byId = new Map(cells.map(c => [c.id, c]));
  // Compute absolute coordinates for child vertices
  const absGeom = new Map();
  function getAbs(cell) {
    if (absGeom.has(cell.id)) return absGeom.get(cell.id);
    if (!cell.geom) return null;
    let { x, y, w, h } = cell.geom;
    const parent = byId.get(cell.parent);
    if (parent && parent.vertex && parent.geom) {
      const pg = getAbs(parent);
      if (pg) {
        x += pg.x;
        y += pg.y;
      }
    }
    const res = { x, y, w, h };
    absGeom.set(cell.id, res);
    return res;
  }

  const vertices = cells.filter(c => c.vertex && c.geom);
  const edges = cells.filter(c => c.edge);

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const v of vertices) {
    const g = getAbs(v);
    minX = Math.min(minX, g.x);
    minY = Math.min(minY, g.y);
    maxX = Math.max(maxX, g.x + g.w);
    maxY = Math.max(maxY, g.y + g.h);
  }
  for (const e of edges) {
    for (const p of e.points) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
  }

  const pad = 28;
  const vbX = Math.floor(minX - pad);
  const vbY = Math.floor(minY - pad);
  const vbW = Math.ceil(maxX - minX + pad * 2);
  const vbH = Math.ceil(maxY - minY + pad * 2);

  const svgParts = [];
  svgParts.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  svgParts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${vbW}" height="${vbH}" viewBox="${vbX} ${vbY} ${vbW} ${vbH}" style="background:#ffffff;font-family:Arial,'Segoe UI',Tahoma,sans-serif;">`);
  svgParts.push(`<defs>
    <marker id="arrow-classic" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="context-stroke" />
    </marker>
    <marker id="arrow-open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="context-stroke" stroke-width="1.5" />
    </marker>
    <marker id="arrow-gen" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="10" markerHeight="10" orient="auto">
      <path d="M 1 1 L 11 6 L 1 11 z" fill="#ffffff" stroke="context-stroke" stroke-width="1.4" />
    </marker>
  </defs>`);
  svgParts.push(`<rect x="${vbX}" y="${vbY}" width="${vbW}" height="${vbH}" fill="#ffffff" />`);

  // Draw edges first (behind nodes)
  for (const e of edges) {
    const src = byId.get(e.source);
    const tgt = byId.get(e.target);
    if (!src || !tgt) continue;
    const sg = getAbs(src);
    const tg = getAbs(tgt);
    const srcNode = { ...src, geom: sg };
    const tgtNode = { ...tgt, geom: tg };

    const firstTarget = e.points.length ? e.points[0] : { x: tg.x + tg.w / 2, y: tg.y + tg.h / 2 };
    const lastSource = e.points.length ? e.points[e.points.length - 1] : { x: sg.x + sg.w / 2, y: sg.y + sg.h / 2 };

    const pStart = computeAnchor(srcNode, firstTarget, e.style.exitX, e.style.exitY);
    const pEnd = computeAnchor(tgtNode, lastSource, e.style.entryX, e.style.entryY);
    const pts = [pStart, ...e.points, pEnd];

    const stroke = e.style.strokeColor || '#334155';
    const sw = e.style.strokeWidth || '1.4';
    const dash = e.style.dashed === '1' ? ' stroke-dasharray="6,4"' : '';
    let marker = '';
    if (e.style.endArrow === 'classic') marker = ' marker-end="url(#arrow-classic)"';
    else if (e.style.endArrow === 'open') marker = ' marker-end="url(#arrow-open)"';
    else if (e.style.endArrow === 'block' && e.style.endFill === '0') marker = ' marker-end="url(#arrow-gen)"';

    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    svgParts.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}"${dash}${marker} />`);

    if (e.value) {
      const { lines } = extractLines(e.value);
      // Place label at midpoint of the longest horizontal segment
      let bestSeg = { p1: pts[0], p2: pts[pts.length - 1], len: 0 };
      for (let i = 0; i < pts.length - 1; i++) {
        const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
        if (len > bestSeg.len) bestSeg = { p1: pts[i], p2: pts[i + 1], len };
      }
      const lx = (bestSeg.p1.x + bestSeg.p2.x) / 2;
      const ly = (bestSeg.p1.y + bestSeg.p2.y) / 2 - 8;
      const fs = parseFloat(e.style.fontSize || '11');
      const labelText = lines.join(' ');
      const estW = Math.max(80, labelText.length * (fs * 0.56) + 14);
      svgParts.push(`<rect x="${(lx - estW / 2).toFixed(1)}" y="${(ly - fs + 1).toFixed(1)}" width="${estW.toFixed(1)}" height="${(fs + 5).toFixed(1)}" rx="3" fill="#ffffff" fill-opacity="0.94" />`);
      svgParts.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" font-size="${fs}" fill="#1f2937">${escapeXml(labelText)}</text>`);
    }
  }

  // Draw vertices
  for (const v of vertices) {
    const g = getAbs(v);
    const fill = v.style.fillColor === 'none' ? 'none' : (v.style.fillColor || '#ffffff');
    const stroke = v.style.strokeColor || '#334155';
    const sw = v.style.strokeWidth || '1.4';
    const dash = v.style.dashed === '1' ? ' stroke-dasharray="6,4"' : '';

    if (v.style.ellipse) {
      svgParts.push(`<ellipse cx="${(g.x + g.w / 2).toFixed(1)}" cy="${(g.y + g.h / 2).toFixed(1)}" rx="${(g.w / 2).toFixed(1)}" ry="${(g.h / 2).toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash} />`);
    } else if (v.style.rhombus) {
      const cx = g.x + g.w / 2, cy = g.y + g.h / 2;
      svgParts.push(`<polygon points="${cx},${g.y} ${g.x + g.w},${cy} ${cx},${g.y + g.h} ${g.x},${cy}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash} />`);
    } else {
      const rx = v.style.rounded === '1' ? '8' : '0';
      svgParts.push(`<rect x="${g.x.toFixed(1)}" y="${g.y.toFixed(1)}" width="${g.w.toFixed(1)}" height="${g.h.toFixed(1)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash} />`);
    }

    if (v.value) {
      const { lines, hasBold, hasItalic } = extractLines(v.value);
      const fs = parseFloat(v.style.fontSize || '12');
      const fontColor = v.style.fontColor || '#111827';
      const fw = (v.style.fontStyle === '1' || hasBold) ? 'bold' : 'normal';
      const fi = (v.style.fontStyle === '2') ? 'italic' : 'normal';
      const lh = fs * 1.35;
      const totalH = lines.length * lh;
      const startY = g.y + (g.h - totalH) / 2 + fs * 0.88;
      const cx = g.x + g.w / 2;
      lines.forEach((line, idx) => {
        const lineItalic = (idx > 0 && hasItalic) ? 'italic' : fi;
        const lineWeight = (idx > 0 && hasItalic && !v.style.fontStyle) ? 'normal' : fw;
        svgParts.push(`<text x="${cx.toFixed(1)}" y="${(startY + idx * lh).toFixed(1)}" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" font-size="${fs}" font-weight="${lineWeight}" font-style="${lineItalic}" fill="${fontColor}">${escapeXml(line)}</text>`);
      });
    }
  }

  svgParts.push('</svg>');
  return svgParts.join('\n');
}

const args = process.argv.slice(2);
const srcDir = path.resolve('diagrams/src');
const outDir = path.resolve('diagrams/rendered');
fs.mkdirSync(outDir, { recursive: true });

const targets = args.length
  ? args.map(a => path.resolve(a))
  : fs.readdirSync(srcDir).filter(f => f.endsWith('.drawio')).map(f => path.join(srcDir, f));

for (const file of targets) {
  const xml = fs.readFileSync(file, 'utf8');
  const cells = parseDrawio(xml);
  const svg = renderSvg(cells);
  const base = path.basename(file, '.drawio');
  const outPath = path.join(outDir, `${base}.svg`);
  fs.writeFileSync(outPath, svg, 'utf8');
  console.log(`Rendered: ${path.relative(process.cwd(), outPath)} (${cells.length} cells)`);
}
