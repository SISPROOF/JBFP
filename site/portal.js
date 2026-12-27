/* ==========================================================================
   מוסך "הכוכב" — סטודיו דיאגרמות אינטראקטיבי (Zoom & Pan + Deep Links)
   ========================================================================== */

const DIAGRAMS = [
  {
    id: 'ch04-erd-barker',
    chapter: 'ch04',
    chapterLabel: 'פרק 4 · מודל נתונים',
    title: 'מודל נתונים מושגי — Barker ERD מלא',
    subtitle: '33 ישויות ליבה + 2 תתי-ישויות Box-in-Box, 8 חלשות, 6 קשרי ◇, 2 קשתות XOR ו-11 טבלאות Lookup',
    svg: './diagrams/rendered/ch04-erd-barker.svg',
    src: 'https://github.com/SISPROOF/JBFP/blob/main/diagrams/src/ch04-erd-barker.drawio'
  },
  {
    id: 'ch01-process-tree',
    chapter: 'ch01',
    chapterLabel: 'פרק 1 · ייזום ומצב קיים',
    title: 'עץ תהליכים עסקיים (Process Tree)',
    subtitle: '7 עולמות תוכן ו-28 עלי תהליך במצב הקיים (ללא שחקנים וללא סדר כרונולוגי)',
    svg: './diagrams/rendered/ch01-process-tree.svg',
    src: 'https://github.com/SISPROOF/JBFP/blob/main/diagrams/src/ch01-process-tree.drawio'
  },
  {
    id: 'ch01-context-diagram',
    chapter: 'ch01',
    chapterLabel: 'פרק 1 · ייזום ומצב קיים',
    title: 'תרשים הקשר וגבולות מערכת (Context Diagram)',
    subtitle: 'ישויות חיצוניות וזרימות המידע הנכנסות והיוצאות מגבולות מערכת מוסך "הכוכב"',
    svg: './diagrams/rendered/ch01-context-diagram.svg',
    src: 'https://github.com/SISPROOF/JBFP/blob/main/diagrams/src/ch01-context-diagram.drawio'
  },
  {
    id: 'ch03-packages',
    chapter: 'ch03-ucd',
    chapterLabel: 'פרק 3 · ארכיטקטורת מארזים',
    title: 'תרשים מארזים (Packages Diagram)',
    subtitle: '11 מארזים עסקיים עצמאיים (PKG-01..PKG-11) בקורלציה 1:1 לערסלי ה-SRS',
    svg: './diagrams/rendered/ch03-packages.svg',
    src: 'https://github.com/SISPROOF/JBFP/blob/main/diagrams/src/ch03-packages.drawio'
  },
  {
    id: 'ch03-ucd-01-appointments-intake',
    chapter: 'ch03-ucd',
    chapterLabel: 'פרק 3 · UCD-01',
    title: 'UCD-01: לקוחות, רכבים, תורים וקליטה',
    subtitle: 'כולל דפוס Include + Gen (OCP) להפצת הודעות (SMS / דוא"ל / WhatsApp) ובדיקת קיבולת',
    svg: './diagrams/rendered/ch03-ucd-01-appointments-intake.svg',
    src: 'https://github.com/SISPROOF/JBFP/blob/main/diagrams/src/ch03-ucd-01-appointments-intake.drawio'
  },
  {
    id: 'ch03-ucd-02-service-and-quotes',
    chapter: 'ch03-ucd',
    chapterLabel: 'פרק 3 · UCD-02',
    title: 'UCD-02: כרטיסי טיפול והצעות מחיר',
    subtitle: 'שיבוץ עמדה ומכונאי, אבחון, <<extend>> לדרישת חלפים, אישור הצעה וסגירה טכנית',
    svg: './diagrams/rendered/ch03-ucd-02-service-and-quotes.svg',
    src: 'https://github.com/SISPROOF/JBFP/blob/main/diagrams/src/ch03-ucd-02-service-and-quotes.drawio'
  },
  {
    id: 'ch03-ucd-03-inventory-procurement',
    chapter: 'ch03-ucd',
    chapterLabel: 'פרק 3 · UCD-03',
    title: 'UCD-03: מלאי, ספקים ורכש',
    subtitle: 'ניפוק והחזרת חלפים, תנועות מלאי (UC-ABS-06), אישור רכש חריג וקליטת משלוח',
    svg: './diagrams/rendered/ch03-ucd-03-inventory-procurement.svg',
    src: 'https://github.com/SISPROOF/JBFP/blob/main/diagrams/src/ch03-ucd-03-inventory-procurement.drawio'
  },
  {
    id: 'ch03-ucd-04-finance-pricing-hr',
    chapter: 'ch03-ucd',
    chapterLabel: 'פרק 3 · UCD-04',
    title: 'UCD-04: כספים, מחירון ועובדים',
    subtitle: 'כולל דפוס Include + Gen (OCP) לרישום אמצעי תשלום, חשבוניות נעולות ונוכחות צוות',
    svg: './diagrams/rendered/ch03-ucd-04-finance-pricing-hr.svg',
    src: 'https://github.com/SISPROOF/JBFP/blob/main/diagrams/src/ch03-ucd-04-finance-pricing-hr.drawio'
  },
  {
    id: 'ch03-activity-01-booking-and-override',
    chapter: 'ch03-ad',
    chapterLabel: 'פרק 3 · AD-01',
    title: 'AD-01: קביעת תור ואישור חריגת קיבולת (UC-14)',
    subtitle: 'שחיית תפקידים (Swimlanes), בדיקת קיבולת (UC-ABS-02) ושערי E1–E3',
    svg: './diagrams/rendered/ch03-activity-01-booking-and-override.svg',
    src: 'https://github.com/SISPROOF/JBFP/blob/main/diagrams/src/ch03-activity-01-booking-and-override.drawio'
  },
  {
    id: 'ch03-activity-02-parts-issuance',
    chapter: 'ch03-ad',
    chapterLabel: 'פרק 3 · AD-02',
    title: 'AD-02: ניפוק חלפים אטומי מהמחסן (UC-45)',
    subtitle: 'עיבוד מקבילי (Fork/Join), חסימת מלאי שלילי (E3) ויומן תנועות (UC-ABS-06)',
    svg: './diagrams/rendered/ch03-activity-02-parts-issuance.svg',
    src: 'https://github.com/SISPROOF/JBFP/blob/main/diagrams/src/ch03-activity-02-parts-issuance.drawio'
  },
  {
    id: 'ch03-activity-03-billing-and-release',
    chapter: 'ch03-ad',
    chapterLabel: 'פרק 3 · AD-03',
    title: 'AD-03: חיוב, גבייה ושחרור רכב (UC-78 + UC-34)',
    subtitle: 'פיצול מממן צד ג׳ מול לקוח בדלפק ושער השחרור הכפול (E1 זיהוי + E2 תשלום)',
    svg: './diagrams/rendered/ch03-activity-03-billing-and-release.svg',
    src: 'https://github.com/SISPROOF/JBFP/blob/main/diagrams/src/ch03-activity-03-billing-and-release.drawio'
  }
];

function createPanZoom(stageEl, canvasEl, imgEl, readoutEl) {
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let dragging = false;
  let startX = 0;
  let startY = 0;

  function apply() {
    canvasEl.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    if (readoutEl) readoutEl.textContent = `${Math.round(scale * 100)}%`;
  }

  function fit() {
    const sw = stageEl.clientWidth;
    const sh = stageEl.clientHeight;
    const iw = imgEl.naturalWidth || imgEl.clientWidth || 1200;
    const ih = imgEl.naturalHeight || imgEl.clientHeight || 800;
    if (!sw || !sh || !iw || !ih) return;
    const pad = 24;
    scale = Math.min((sw - pad * 2) / iw, (sh - pad * 2) / ih, 1.15);
    tx = (sw - iw * scale) / 2;
    ty = (sh - ih * scale) / 2;
    apply();
  }

  function zoomBy(factor, cx, cy) {
    const rect = stageEl.getBoundingClientRect();
    const px = cx !== undefined ? cx - rect.left : rect.width / 2;
    const py = cy !== undefined ? cy - rect.top : rect.height / 2;
    const next = Math.min(4.0, Math.max(0.2, scale * factor));
    const ratio = next / scale;
    tx = px - (px - tx) * ratio;
    ty = py - (py - ty) * ratio;
    scale = next;
    apply();
  }

  function setActualSize() {
    const sw = stageEl.clientWidth;
    const sh = stageEl.clientHeight;
    const iw = imgEl.naturalWidth || 1200;
    const ih = imgEl.naturalHeight || 800;
    scale = 1;
    tx = Math.max(20, (sw - iw) / 2);
    ty = Math.max(20, (sh - ih) / 2);
    apply();
  }

  stageEl.addEventListener('mousedown', e => {
    dragging = true;
    startX = e.clientX - tx;
    startY = e.clientY - ty;
    stageEl.classList.add('dragging');
  });

  window.addEventListener('mousemove', e => {
    if (!dragging) return;
    tx = e.clientX - startX;
    ty = e.clientY - startY;
    apply();
  });

  window.addEventListener('mouseup', () => {
    dragging = false;
    stageEl.classList.remove('dragging');
  });

  stageEl.addEventListener('wheel', e => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.16 : 0.86;
    zoomBy(factor, e.clientX, e.clientY);
  }, { passive: false });

  // Touch support: single-finger pan + two-finger pinch-to-zoom for mobile devices
  let pinchDist = 0;
  let touchDragging = false;
  let tStartX = 0;
  let tStartY = 0;

  stageEl.addEventListener('touchstart', e => {
    if (e.touches.length === 1) {
      touchDragging = true;
      pinchDist = 0;
      tStartX = e.touches[0].clientX - tx;
      tStartY = e.touches[0].clientY - ty;
    } else if (e.touches.length === 2) {
      touchDragging = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchDist = Math.hypot(dx, dy);
    }
  }, { passive: true });

  stageEl.addEventListener('touchmove', e => {
    if (e.touches.length === 1 && touchDragging) {
      e.preventDefault();
      tx = e.touches[0].clientX - tStartX;
      ty = e.touches[0].clientY - tStartY;
      apply();
    } else if (e.touches.length === 2 && pinchDist > 0) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const nextDist = Math.hypot(dx, dy);
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      zoomBy(nextDist / pinchDist, midX, midY);
      pinchDist = nextDist;
    }
  }, { passive: false });

  stageEl.addEventListener('touchend', e => {
    if (e.touches.length < 2) pinchDist = 0;
    if (e.touches.length === 0) touchDragging = false;
  });

  imgEl.addEventListener('load', fit);
  window.addEventListener('resize', fit);
  if (imgEl.complete && (imgEl.naturalWidth || imgEl.clientWidth)) {
    requestAnimationFrame(fit);
  }

  return { fit, zoomIn: () => zoomBy(1.25), zoomOut: () => zoomBy(0.8), setActualSize };
}

(function initPortal() {
  const listEl = document.getElementById('diagram-list');
  const titleEl = document.getElementById('viewer-title');
  const subEl = document.getElementById('viewer-sub');
  const imgEl = document.getElementById('viewer-img');
  const openRawEl = document.getElementById('viewer-open-svg');
  const openSrcEl = document.getElementById('viewer-open-src');

  const mainPZ = createPanZoom(
    document.getElementById('viewer-stage'),
    document.getElementById('viewer-canvas'),
    imgEl,
    document.getElementById('zoom-readout')
  );

  const modalBackdrop = document.getElementById('diagram-modal');
  const modalImg = document.getElementById('modal-img');
  const modalTitle = document.getElementById('modal-title');
  const modalPZ = createPanZoom(
    document.getElementById('modal-stage'),
    document.getElementById('modal-canvas'),
    modalImg,
    document.getElementById('modal-zoom-readout')
  );

  let currentFilter = 'all';
  let currentId = DIAGRAMS[0].id;

  function renderList() {
    const items = currentFilter === 'all'
      ? DIAGRAMS
      : DIAGRAMS.filter(d => d.chapter === currentFilter);

    listEl.innerHTML = items.map(d => `
      <button type="button" class="diag-item ${d.id === currentId ? 'active' : ''}" data-diag="${d.id}">
        <div class="diag-item-ch">${d.chapterLabel}</div>
        <div class="diag-item-title">${d.title}</div>
        <div class="diag-item-sub">${d.subtitle}</div>
      </button>
    `).join('');
  }

  function selectDiagram(id, updateHash = false) {
    const d = DIAGRAMS.find(x => x.id === id) || DIAGRAMS[0];
    currentId = d.id;
    titleEl.textContent = d.title;
    subEl.textContent = d.subtitle;
    const sameSrc = imgEl.getAttribute('src') === d.svg;
    imgEl.src = d.svg;
    imgEl.alt = d.title;
    openRawEl.href = d.svg;
    openSrcEl.href = d.src;
    renderList();
    if (sameSrc && imgEl.complete) {
      requestAnimationFrame(mainPZ.fit);
    }
    if (updateHash) {
      history.replaceState(null, '', `#diagram=${d.id}`);
    }
  }

  listEl.addEventListener('click', e => {
    const btn = e.target.closest('[data-diag]');
    if (!btn) return;
    selectDiagram(btn.dataset.diag, true);
  });

  document.getElementById('filter-bar').addEventListener('click', e => {
    const pill = e.target.closest('[data-filter]');
    if (!pill) return;
    currentFilter = pill.dataset.filter;
    document.querySelectorAll('.filter-pill').forEach(p => p.classList.toggle('active', p === pill));
    const filtered = currentFilter === 'all' ? DIAGRAMS : DIAGRAMS.filter(d => d.chapter === currentFilter);
    if (filtered.length && !filtered.some(d => d.id === currentId)) {
      selectDiagram(filtered[0].id, false);
    } else {
      renderList();
    }
  });

  document.getElementById('btn-zoom-in').addEventListener('click', mainPZ.zoomIn);
  document.getElementById('btn-zoom-out').addEventListener('click', mainPZ.zoomOut);
  document.getElementById('btn-zoom-fit').addEventListener('click', mainPZ.fit);
  document.getElementById('btn-zoom-100').addEventListener('click', mainPZ.setActualSize);

  document.getElementById('btn-fullscreen').addEventListener('click', () => {
    const d = DIAGRAMS.find(x => x.id === currentId) || DIAGRAMS[0];
    modalTitle.textContent = d.title;
    modalImg.src = d.svg;
    modalImg.alt = d.title;
    modalBackdrop.classList.add('open');
    setTimeout(modalPZ.fit, 40);
  });

  document.getElementById('modal-zoom-in').addEventListener('click', modalPZ.zoomIn);
  document.getElementById('modal-zoom-out').addEventListener('click', modalPZ.zoomOut);
  document.getElementById('modal-zoom-fit').addEventListener('click', modalPZ.fit);
  document.getElementById('modal-close').addEventListener('click', () => modalBackdrop.classList.remove('open'));
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') modalBackdrop.classList.remove('open');
  });

  // Support deep links from Submission PDF: #diagram=ch04-erd-barker or ?diagram=ch04-erd-barker
  function handleDeepLink() {
    const hash = window.location.hash || '';
    const q = new URLSearchParams(window.location.search).get('diagram');
    const match = hash.match(/diagram=([a-z0-9-]+)/i);
    const target = (match && match[1]) || q;
    if (target && DIAGRAMS.some(d => d.id === target)) {
      currentFilter = 'all';
      document.querySelectorAll('.filter-pill').forEach(p => p.classList.toggle('active', p.dataset.filter === 'all'));
      selectDiagram(target, false);
      const sec = document.getElementById('diagrams');
      if (sec) sec.scrollIntoView({ behavior: 'smooth' });
      return true;
    }
    return false;
  }

  window.addEventListener('hashchange', handleDeepLink);
  if (!handleDeepLink()) {
    selectDiagram(DIAGRAMS[0].id, false);
  }
})();
