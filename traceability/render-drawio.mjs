#!/usr/bin/env node
/**
 * Deterministic Draw.io XML (.drawio) -> Clean SVG Renderer (RTL Hebrew + UML + Barker ERD aware)
 * Supports: Process Tree, Context Diagram, UML Package (folder), UML Actor (stickman),
 * Use Case (solid/dashed ellipse), Activity Diagram (swimlane, Initial/Final doubleEllipse,
 * Action, Decision rhombus with top label, Fork/Join bar), and Barker ERD (entity boxes,
 * Box-in-Box subtypes, half-dashed/half-solid lines, pure crow's foot without '=' or 'o',
 * Weak Entity reinforcing bar '|', Non-Transferable hollow diamond '◇', and XOR Arcs).
 *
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
  const hasBold = /<b>/i.test(text);
  const hasItalic = /<i>/i.test(text);
  text = text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<\/?(?:b|i|u|div|span|p|font|strong|em)\b[^>]*>/gi, '');
  text = decodeXml(text);
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  return { lines, hasBold, hasItalic };
}

function parseDrawio(xml) {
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
    let srcPt = null;
    let tgtPt = null;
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
        if (pa.x !== undefined && pa.y !== undefined) {
          if (pa.as === 'sourcePoint') srcPt = { x: parseFloat(pa.x), y: parseFloat(pa.y) };
          else if (pa.as === 'targetPoint') tgtPt = { x: parseFloat(pa.x), y: parseFloat(pa.y) };
          else if (!pa.as) points.push({ x: parseFloat(pa.x), y: parseFloat(pa.y) });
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
      srcPt,
      tgtPt,
    });
  }
  return cells;
}

function computeAnchor(node, targetPt, exitX, exitY) {
  const { x, y, w, h } = node.geom;
  const cx = x + w / 2;
  const cy = y + h / 2;

  if (exitX !== undefined && exitY !== undefined) {
    const ex = parseFloat(exitX);
    const ey = parseFloat(exitY);
    const px = x + w * ex;
    const py = y + h * ey;

    if (node.style.ellipse) {
      if (Math.abs(ex - 0.5) < 1e-3 && (ey === 0 || ey === 1)) return { x: cx, y: py };
      if (Math.abs(ey - 0.5) < 1e-3 && (ex === 0 || ex === 1)) return { x: px, y: cy };
      const rx = w / 2;
      const ry = h / 2;
      if (node.style.perimeter === 'ellipsePerimeter' && (ex === 0 || ex === 1)) {
        const clampedY = Math.max(y + 12, Math.min(y + h - 12, py));
        const normY = (clampedY - cy) / ry;
        const xOff = rx * Math.sqrt(Math.max(0, 1 - normY * normY));
        return { x: px >= cx ? cx + xOff : cx - xOff, y: clampedY };
      }
      const angle = Math.atan2((py - cy) / ry, (px - cx) / rx);
      return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) };
    }
    if (node.style.rhombus) {
      if (ex === 0.5 && ey === 0) return { x: cx, y };
      if (ex === 0.5 && ey === 1) return { x: cx, y: y + h };
      if (ex === 0 && ey === 0.5) return { x, y: cy };
      if (ex === 1 && ey === 0.5) return { x: x + w, y: cy };
    }
    return { x: px, y: py };
  }

  const dx = targetPt.x - cx;
  const dy = targetPt.y - cy;

  if (node.style.ellipse) {
    const rx = w / 2;
    const ry = h / 2;
    if (node.style.perimeter === 'ellipsePerimeter') {
      const clampedY = Math.max(y + 12, Math.min(y + h - 12, targetPt.y));
      const normY = (clampedY - cy) / ry;
      const xOff = rx * Math.sqrt(Math.max(0, 1 - normY * normY));
      return { x: dx >= 0 ? cx + xOff : cx - xOff, y: clampedY };
    }
    const angle = Math.atan2(dy / ry, dx / rx);
    return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) };
  }

  if (node.style.rhombus) {
    if (Math.abs(dx) >= Math.abs(dy)) return { x: dx >= 0 ? x + w : x, y: cy };
    return { x: cx, y: dy >= 0 ? y + h : y };
  }

  if (node.style.shape === 'umlActor') {
    return { x: dx >= 0 ? x + w + 4 : x - 4, y: cy - 4 };
  }

  if (Math.abs(dx) > Math.abs(dy)) {
    return { x: dx >= 0 ? x + w : x, y: Math.max(y + 8, Math.min(y + h - 8, targetPt.y)) };
  }
  return { x: Math.max(x + 8, Math.min(x + w - 8, targetPt.x)), y: dy >= 0 ? y + h : y };
}

function splitPolylineAtMidpoint(pts) {
  let total = 0;
  const lens = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    lens.push(l);
    total += l;
  }
  const half = total / 2;
  let acc = 0;
  for (let i = 0; i < lens.length; i++) {
    if (acc + lens[i] >= half || i === lens.length - 1) {
      const t = lens[i] > 0 ? (half - acc) / lens[i] : 0.5;
      const mid = {
        x: pts[i].x + (pts[i + 1].x - pts[i].x) * t,
        y: pts[i].y + (pts[i + 1].y - pts[i].y) * t,
      };
      return [
        [...pts.slice(0, i + 1), mid],
        [mid, ...pts.slice(i + 1)],
      ];
    }
    acc += lens[i];
  }
  return [pts, pts];
}

function pointAlongFromEnd(pts, dist, fromStart) {
  const ordered = fromStart ? pts : [...pts].reverse();
  let rem = dist;
  for (let i = 0; i < ordered.length - 1; i++) {
    const a = ordered[i], b = ordered[i + 1];
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    if (segLen >= rem && segLen > 0) {
      const t = rem / segLen;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
    }
    rem -= segLen;
  }
  return ordered[ordered.length - 1];
}

function isContainerVertex(v) {
  return Boolean(
    (v.style.swimlane && !v.style.barkerEntity) ||
    v.style.barkerSupertype === '1' ||
    v.style.erdZone === '1' ||
    (v.style.fillColor === 'none' && v.style.verticalAlign === 'top')
  );
}

function drawVertex(v, g, svgParts) {
  const fill = v.style.fillColor === 'none' ? 'none' : (v.style.fillColor || '#ffffff');
  const stroke = v.style.strokeColor === 'none' ? 'none' : (v.style.strokeColor || '#334155');
  const sw = v.style.strokeWidth || '1.4';
  const dash = v.style.dashed === '1' ? ' stroke-dasharray="6,4"' : '';

  if (v.style.barkerEntity === '1') {
    const headerH = parseFloat(v.style.startSize || '28');
    const headerFill = v.style.headerFill || '#dbeafe';
    const bodyFill = v.style.fillColor || '#ffffff';
    const rx = v.style.rounded === '0' ? '0' : '8';
    svgParts.push(`<rect x="${g.x.toFixed(1)}" y="${g.y.toFixed(1)}" width="${g.w.toFixed(1)}" height="${g.h.toFixed(1)}" rx="${rx}" fill="${bodyFill}" stroke="${stroke}" stroke-width="${sw}"${dash} />`);
    svgParts.push(`<path d="M ${(g.x + 8).toFixed(1)} ${g.y.toFixed(1)} L ${(g.x + g.w - 8).toFixed(1)} ${g.y.toFixed(1)} Q ${(g.x + g.w).toFixed(1)} ${g.y.toFixed(1)} ${(g.x + g.w).toFixed(1)} ${(g.y + 8).toFixed(1)} L ${(g.x + g.w).toFixed(1)} ${(g.y + headerH).toFixed(1)} L ${g.x.toFixed(1)} ${(g.y + headerH).toFixed(1)} L ${g.x.toFixed(1)} ${(g.y + 8).toFixed(1)} Q ${g.x.toFixed(1)} ${g.y.toFixed(1)} ${(g.x + 8).toFixed(1)} ${g.y.toFixed(1)} Z" fill="${headerFill}" stroke="${stroke}" stroke-width="${sw}" />`);

    const { lines } = extractLines(v.value);
    const title = lines[0] || '';
    const attrs = lines.slice(1);
    const titleFs = parseFloat(v.style.titleFontSize || '12');
    const attrFs = parseFloat(v.style.fontSize || '10.5');
    svgParts.push(`<text x="${(g.x + g.w / 2).toFixed(1)}" y="${(g.y + headerH / 2 + titleFs * 0.36).toFixed(1)}" text-anchor="middle" direction="rtl" unicode-bidi="embed" style="direction:rtl;unicode-bidi:embed;" font-size="${titleFs}" font-weight="bold" fill="#0f172a">${escapeXml(title)}</text>`);
    const lh = attrFs * 1.48;
    const startY = g.y + headerH + 16;
    attrs.forEach((line, idx) => {
      let color = '#1e293b';
      let weight = 'normal';
      let sym = '';
      let body = line;
      const m = line.match(/^([#*o])\s+(.*)$/);
      if (m) {
        sym = m[1];
        body = m[2];
      }
      if (sym === '#') {
        color = '#1e3a8a';
        weight = 'bold';
      } else if (sym === '*') {
        color = '#0f172a';
      } else if (sym === 'o') {
        color = '#475569';
      }
      const y = (startY + idx * lh).toFixed(1);
      if (sym) {
        svgParts.push(`<text x="${(g.x + g.w - 13).toFixed(1)}" y="${y}" text-anchor="middle" font-size="${attrFs}" font-weight="${sym === '#' ? 'bold' : 'normal'}" fill="${color}">${escapeXml(sym)}</text>`);
      }
      svgParts.push(`<text x="${(g.x + g.w - 24).toFixed(1)}" y="${y}" text-anchor="start" direction="rtl" unicode-bidi="embed" style="direction:rtl;unicode-bidi:embed;" font-size="${attrFs}" font-weight="${weight}" fill="${color}">${escapeXml(body)}</text>`);
    });
    return;
  }

  if (v.style.shape === 'umlActor') {
    const cx = g.x + g.w / 2;
    const headR = Math.min(g.w, g.h) * 0.22;
    const headY = g.y + headR + 2;
    const neckY = headY + headR;
    const armY = neckY + g.h * 0.14;
    const hipY = g.y + g.h * 0.68;
    const legY = g.y + g.h - 2;
    const armSpan = g.w * 0.45;
    const legSpan = g.w * 0.38;
    const actorStroke = v.style.strokeColor || '#1e3a8a';
    const actorFill = v.style.fillColor || '#eff6ff';
    svgParts.push(`<circle cx="${cx.toFixed(1)}" cy="${headY.toFixed(1)}" r="${headR.toFixed(1)}" fill="${actorFill}" stroke="${actorStroke}" stroke-width="1.8" />`);
    svgParts.push(`<line x1="${cx.toFixed(1)}" y1="${neckY.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${hipY.toFixed(1)}" stroke="${actorStroke}" stroke-width="1.8" />`);
    svgParts.push(`<line x1="${(cx - armSpan).toFixed(1)}" y1="${armY.toFixed(1)}" x2="${(cx + armSpan).toFixed(1)}" y2="${armY.toFixed(1)}" stroke="${actorStroke}" stroke-width="1.8" />`);
    svgParts.push(`<line x1="${cx.toFixed(1)}" y1="${hipY.toFixed(1)}" x2="${(cx - legSpan).toFixed(1)}" y2="${legY.toFixed(1)}" stroke="${actorStroke}" stroke-width="1.8" />`);
    svgParts.push(`<line x1="${cx.toFixed(1)}" y1="${hipY.toFixed(1)}" x2="${(cx + legSpan).toFixed(1)}" y2="${legY.toFixed(1)}" stroke="${actorStroke}" stroke-width="1.8" />`);
  } else if (v.style.shape === 'folder') {
    const tabW = parseFloat(v.style.tabWidth || '90');
    const tabH = parseFloat(v.style.tabHeight || '22');
    const d = [
      `M ${g.x} ${g.y + tabH}`,
      `L ${g.x} ${g.y}`,
      `L ${g.x + tabW} ${g.y}`,
      `L ${g.x + tabW + 8} ${g.y + tabH}`,
      `L ${g.x + g.w} ${g.y + tabH}`,
      `L ${g.x + g.w} ${g.y + g.h}`,
      `L ${g.x} ${g.y + g.h} Z`
    ].join(' ');
    svgParts.push(`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash} />`);
    svgParts.push(`<line x1="${g.x}" y1="${g.y + tabH}" x2="${g.x + g.w}" y2="${g.y + tabH}" stroke="${stroke}" stroke-width="${sw}" />`);
  } else if (v.style.swimlane) {
    const startSize = parseFloat(v.style.startSize || '34');
    const headerFill = v.style.fillColor || '#e2e8f0';
    const bodyFill = v.style.swimlaneFillColor || '#f8fafc';
    svgParts.push(`<rect x="${g.x.toFixed(1)}" y="${g.y.toFixed(1)}" width="${g.w.toFixed(1)}" height="${g.h.toFixed(1)}" fill="${bodyFill}" stroke="${stroke}" stroke-width="${sw}" />`);
    svgParts.push(`<rect x="${g.x.toFixed(1)}" y="${g.y.toFixed(1)}" width="${g.w.toFixed(1)}" height="${startSize.toFixed(1)}" fill="${headerFill}" stroke="${stroke}" stroke-width="${sw}" />`);
  } else if (v.style.shape === 'doubleEllipse') {
    const cx = g.x + g.w / 2;
    const cy = g.y + g.h / 2;
    const rx = g.w / 2;
    const ry = g.h / 2;
    svgParts.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#ffffff" stroke="${stroke}" stroke-width="2" />`);
    svgParts.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(rx * 0.62).toFixed(1)}" ry="${(ry * 0.62).toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="1" />`);
  } else if (v.style.ellipse) {
    svgParts.push(`<ellipse cx="${(g.x + g.w / 2).toFixed(1)}" cy="${(g.y + g.h / 2).toFixed(1)}" rx="${(g.w / 2).toFixed(1)}" ry="${(g.h / 2).toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash} />`);
  } else if (v.style.rhombus) {
    const cx = g.x + g.w / 2, cy = g.y + g.h / 2;
    svgParts.push(`<polygon points="${cx},${g.y} ${g.x + g.w},${cy} ${cx},${g.y + g.h} ${g.x},${cy}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash} />`);
  } else if (!v.style.text) {
    const rx = v.style.rounded === '1' ? '8' : '0';
    svgParts.push(`<rect x="${g.x.toFixed(1)}" y="${g.y.toFixed(1)}" width="${g.w.toFixed(1)}" height="${g.h.toFixed(1)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash} />`);
  }

  if (v.value) {
    const { lines, hasBold, hasItalic } = extractLines(v.value);
    const fs = parseFloat(v.style.fontSize || '12');
    const fontColor = v.style.fontColor || '#111827';
    const fw = (v.style.fontStyle === '1' || hasBold) ? 'bold' : 'normal';
    const fi = (v.style.fontStyle === '2') ? 'italic' : 'normal';
    const alignRight = v.style.align === 'right';
    const lh = fs * (alignRight ? 1.52 : 1.38);
    const totalH = lines.length * lh;
    const anchor = alignRight ? 'start' : 'middle';
    const textX = alignRight ? g.x + g.w - 16 : g.x + g.w / 2;

    let startY = g.y + (g.h - totalH) / 2 + fs * 0.88;
    if (v.style.shape === 'umlActor' || v.style.verticalLabelPosition === 'bottom') {
      startY = g.y + g.h + fs + 4;
    } else if (v.style.verticalLabelPosition === 'top') {
      startY = g.y - totalH + fs * 0.65 - 6;
      const maxChars = Math.max(...lines.map(l => l.length));
      const pillW = Math.max(70, maxChars * (fs * 0.58) + 14);
      const pillH = totalH + 6;
      svgParts.push(`<rect x="${(g.x + g.w / 2 - pillW / 2).toFixed(1)}" y="${(g.y - pillH - 4).toFixed(1)}" width="${pillW.toFixed(1)}" height="${pillH.toFixed(1)}" rx="4" fill="#ffffff" fill-opacity="0.94" />`);
    } else if (v.style.swimlane) {
      const startSize = parseFloat(v.style.startSize || '34');
      startY = g.y + (startSize - totalH) / 2 + fs * 0.88;
    } else if (v.style.shape === 'folder') {
      const tabH = parseFloat(v.style.tabHeight || '22');
      startY = g.y + tabH + ((g.h - tabH) - totalH) / 2 + fs * 0.88;
    } else if (v.style.verticalAlign === 'top') {
      startY = g.y + fs + (alignRight ? 12 : 10);
    }

    lines.forEach((line, idx) => {
      const lineItalic = (idx > 0 && hasItalic) ? 'italic' : fi;
      const lineWeight = (idx === 0 && (v.style.fontStyle === '1' || hasBold)) ? 'bold' : (idx > 0 && alignRight ? 'normal' : fw);
      const bidi = alignRight ? 'direction="rtl" unicode-bidi="embed" style="direction:rtl;unicode-bidi:embed;"' : 'direction="rtl" unicode-bidi="plaintext"';
      svgParts.push(`<text x="${textX.toFixed(1)}" y="${(startY + idx * lh).toFixed(1)}" text-anchor="${anchor}" ${bidi} font-size="${fs}" font-weight="${lineWeight}" font-style="${lineItalic}" fill="${fontColor}">${escapeXml(line)}</text>`);
    });
  }
}

function markerAttr(arrowType, endFill, isStart) {
  const prop = isStart ? 'marker-start' : 'marker-end';
  if (!arrowType || arrowType === 'none') return '';
  if (arrowType === 'classic') return ` ${prop}="url(#arrow-classic)"`;
  if (arrowType === 'open') return ` ${prop}="url(#arrow-open)"`;
  if (arrowType === 'block' && endFill === '0') return ` ${prop}="url(#arrow-gen)"`;
  if (arrowType === 'ERmany') return ` ${prop}="url(#barker-many)"`;
  if (arrowType === 'ERmanyBar') return ` ${prop}="url(#barker-many-bar)"`;
  return '';
}

function renderSvg(cells) {
  const byId = new Map(cells.map(c => [c.id, c]));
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
    minX = Math.min(minX, g.x - (v.style.shape === 'umlActor' ? 40 : 0));
    minY = Math.min(minY, g.y - (v.style.verticalLabelPosition === 'top' ? 30 : 0));
    maxX = Math.max(maxX, g.x + g.w + (v.style.shape === 'umlActor' ? 40 : 0));
    maxY = Math.max(maxY, g.y + g.h + (v.style.shape === 'umlActor' || v.style.verticalLabelPosition === 'bottom' ? 34 : 0));
  }
  for (const e of edges) {
    for (const p of [...e.points, ...(e.srcPt ? [e.srcPt] : []), ...(e.tgtPt ? [e.tgtPt] : [])]) {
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
    <marker id="arrow-gen" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" orient="auto">
      <path d="M 1 1 L 11 6 L 1 11 z" fill="#ffffff" stroke="context-stroke" stroke-width="1.5" />
    </marker>
    <marker id="barker-many" viewBox="0 0 14 14" refX="13" refY="7" markerWidth="12" markerHeight="12" orient="auto-start-reverse">
      <path d="M 0 7 L 13 7 M 13 1 L 1 7 L 13 13" fill="none" stroke="context-stroke" stroke-width="1.5" />
    </marker>
    <marker id="barker-many-bar" viewBox="0 0 18 16" refX="17" refY="8" markerWidth="15" markerHeight="14" orient="auto-start-reverse">
      <path d="M 0 8 L 17 8 M 17 2 L 5 8 L 17 14 M 3 1 L 3 15" fill="none" stroke="context-stroke" stroke-width="1.6" />
    </marker>
  </defs>`);
  svgParts.push(`<rect x="${vbX}" y="${vbY}" width="${vbW}" height="${vbH}" fill="#ffffff" />`);

  // Layer 1: Containers (swimlanes, zones, system boundaries, Barker Supertypes)
  for (const v of vertices.filter(isContainerVertex)) {
    drawVertex(v, getAbs(v), svgParts);
  }

  // Layer 2: Edge lines (and collect edge labels + Barker overlays for Layer 4)
  const edgeOverlays = [];
  for (const e of edges) {
    let pts = [];
    if (e.source && e.target) {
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
      pts = [pStart, ...e.points, pEnd];
    } else if (e.srcPt && e.tgtPt) {
      pts = [e.srcPt, ...e.points, e.tgtPt];
    } else {
      continue;
    }

    const stroke = e.style.strokeColor || '#334155';
    const sw = e.style.strokeWidth || '1.4';
    const startM = markerAttr(e.style.startArrow, e.style.startFill, true);
    const endM = markerAttr(e.style.endArrow, e.style.endFill, false);

    if (e.style.curved === '1' && pts.length === 3) {
      const d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} Q ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)} ${pts[2].x.toFixed(1)} ${pts[2].y.toFixed(1)}`;
      const dash = e.style.dashed === '1' ? ' stroke-dasharray="6,4"' : '';
      edgeOverlays.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}"${dash}${startM}${endM} />`);
    } else if (e.style.barkerEdge === '1') {
      const [h1, h2] = splitPolylineAtMidpoint(pts);
      const d1 = h1.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
      const d2 = h2.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
      const dash1 = e.style.firstHalfDashed === '1' ? ' stroke-dasharray="6,4"' : '';
      const dash2 = e.style.secondHalfDashed === '1' ? ' stroke-dasharray="6,4"' : '';
      svgParts.push(`<path d="${d1}" fill="none" stroke="${stroke}" stroke-width="${sw}"${dash1}${startM} />`);
      svgParts.push(`<path d="${d2}" fill="none" stroke="${stroke}" stroke-width="${sw}"${dash2}${endM} />`);

      if (e.style.barkerDiamond === 'start' || e.style.barkerDiamond === 'end') {
        const dp = pointAlongFromEnd(pts, 20, e.style.barkerDiamond === 'start');
        const r = 6;
        edgeOverlays.push(`<polygon points="${dp.x.toFixed(1)},${(dp.y - r).toFixed(1)} ${(dp.x + r).toFixed(1)},${dp.y.toFixed(1)} ${dp.x.toFixed(1)},${(dp.y + r).toFixed(1)} ${(dp.x - r).toFixed(1)},${dp.y.toFixed(1)}" fill="#ffffff" stroke="${stroke}" stroke-width="1.6" />`);
      }
    } else {
      const dash = e.style.dashed === '1' ? ' stroke-dasharray="6,4"' : '';
      const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
      svgParts.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}"${dash}${startM}${endM} />`);
    }

    if (e.value) {
      const { lines } = extractLines(e.value);
      let bestSeg = { p1: pts[0], p2: pts[pts.length - 1], len: 0 };
      for (let i = 0; i < pts.length - 1; i++) {
        const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
        if (len > bestSeg.len) bestSeg = { p1: pts[i], p2: pts[i + 1], len };
      }
      const lx = (bestSeg.p1.x + bestSeg.p2.x) / 2 + parseFloat(e.style.labelOffsetX || '0');
      const ly = (bestSeg.p1.y + bestSeg.p2.y) / 2 - 7 + parseFloat(e.style.labelOffsetY || '0');
      const fs = parseFloat(e.style.fontSize || '10.5');
      const labelText = lines.join(' ');
      const estW = Math.max(42, labelText.length * (fs * 0.56) + 12);
      edgeOverlays.push(`<rect x="${(lx - estW / 2).toFixed(1)}" y="${(ly - fs + 1).toFixed(1)}" width="${estW.toFixed(1)}" height="${(fs + 5).toFixed(1)}" rx="3" fill="#ffffff" fill-opacity="0.95" />`);
      edgeOverlays.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" font-size="${fs}" font-weight="${e.style.fontStyle === '1' ? 'bold' : 'normal'}" fill="${e.style.fontColor || '#1f2937'}">${escapeXml(labelText)}</text>`);
    }
  }

  // Layer 3: Regular vertices
  for (const v of vertices.filter(x => !isContainerVertex(x))) {
    drawVertex(v, getAbs(v), svgParts);
  }

  // Layer 4: Edge labels, curved XOR arcs & Barker diamonds on top
  svgParts.push(...edgeOverlays);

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
