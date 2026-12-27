/* ==========================================================================
   מוסך "הכוכב" (קצרין) — אב-טיפוס פונקציונלי אינטראקטיבי
   1:1 Correlated to Chapter 2 (SRS), Chapter 3 (UC-01..87) & Chapter 4 (Barker ERD)
   Zero Derived Fields Stored: Stock, Invoice Totals, Debt & P&L Computed Dynamically
   ========================================================================== */

const ROLES = {
  rep:         { label: 'נציג שירות',   actor: 'נועה לוי (נציגת שירות)',      empId: 'EMP-06', empName: 'נועה לוי' },
  foreman:     { label: 'מנהל עבודה',   actor: 'יוסי מזרחי (מנהל עבודה)',     empId: 'EMP-04', empName: 'יוסי מזרחי' },
  mechanic:    { label: 'מכונאי',       actor: 'דוד כהן (מכונאי מוסמך)',     empId: 'EMP-01', empName: 'דוד כהן' },
  storekeeper: { label: 'מחסנאי',       actor: 'רוני פרץ (מחסנאי)',           empId: 'EMP-05', empName: 'רוני פרץ' },
  wh_mgr:      { label: 'מנהל מחסן',    actor: 'אבי ביטון (מנהל מחסן)',       empId: 'EMP-07', empName: 'אבי ביטון' },
  accountant:  { label: 'מנהל חשבונות', actor: 'שירה אזולאי (מנהלת חשבונות)', empId: 'EMP-08', empName: 'שירה אזולאי' },
  manager:     { label: 'מנהל מוסך',    actor: 'עמית גולן (מנהל המוסך)',      empId: 'EMP-09', empName: 'עמית גולן' }
};

const SCREEN_META = {
  'SCR-01': {
    title: 'יומן תורים וקליטת רכבים',
    breadcrumb: 'מוסך "הכוכב" / יומן תורים וקליטת רכבים (SCR-01)',
    ucs: ['UC-14 (AD-01)', 'UC-16', 'UC-17', 'UC-18', 'UC-19', 'UC-20', 'UC-21', 'UC-22', 'UC-ABS-01', 'UC-ABS-02'],
    frs: ['FR-APT-01..09', 'NFR-APT-01.A/B'],
    entities: ['תור', 'רכב', 'עמדת_עבודה', 'סעיף_עבודה_במחירון', 'עובד', 'פרמטר_מערכת', 'רשומת_ביקורת'],
    gaps: ['GAP-01']
  },
  'SCR-02': {
    title: 'כרטיס טיפול, שיבוץ ואבחון',
    breadcrumb: 'מוסך "הכוכב" / כרטיס טיפול, שיבוץ ואבחון (SCR-02)',
    ucs: ['UC-23', 'UC-24', 'UC-25', 'UC-27', 'UC-28', 'UC-29', 'UC-31', 'UC-32', 'UC-33', 'UC-ABS-01', 'UC-ABS-04'],
    frs: ['FR-SRV-01..11', 'NFR-SRV-06.A', 'NFR-SRV-11.A'],
    entities: ['כרטיס_טיפול', 'שורת_עבודה_בכרטיס', 'עמדת_עבודה', 'עובד', 'הסמכת_עובד', 'דרישת_חלפים', 'רשומת_ביקורת'],
    gaps: ['GAP-01', 'GAP-02', 'GAP-03', 'GAP-04']
  },
  'SCR-03': {
    title: 'הצעות מחיר ואישור לקוח',
    breadcrumb: 'מוסך "הכוכב" / הצעות מחיר ואישור לקוח (SCR-03)',
    ucs: ['UC-35', 'UC-36', 'UC-37', 'UC-38', 'UC-39', 'UC-ABS-01', 'UC-ABS-04', 'UC-ABS-05'],
    frs: ['FR-QOT-01..05', 'NFR-QOT-05.A'],
    entities: ['הצעת_מחיר', 'שורת_הצעת_מחיר (XOR)', 'סעיף_עבודה_במחירון', 'פריט_מלאי', 'כרטיס_טיפול', 'רשומת_ביקורת'],
    gaps: ['GAP-02', 'GAP-04']
  },
  'SCR-04': {
    title: 'מחסן, דרישות חלפים וניפוק',
    breadcrumb: 'מוסך "הכוכב" / מחסן, דרישות חלפים וניפוק (SCR-04)',
    ucs: ['UC-41', 'UC-44', 'UC-45 (AD-02)', 'UC-46', 'UC-47', 'UC-54', 'UC-60', 'UC-61', 'UC-ABS-06'],
    frs: ['FR-INV-02/05..08', 'FR-PRC-01/07/08', 'NFR-INV-06.A', 'NFR-INV-08.A'],
    entities: ['פריט_מלאי', 'היסטוריית_מחיר_חלף', 'דרישת_חלפים', 'תנועת_מלאי (◇)', 'ספק', 'הזמנת_רכש'],
    gaps: ['GAP-03', 'GAP-06']
  },
  'SCR-05': {
    title: 'חשבוניות, גבייה ושחרור רכב',
    breadcrumb: 'מוסך "הכוכב" / חשבוניות, גבייה ושחרור רכב (SCR-05)',
    ucs: ['UC-34 (AD-03)', 'UC-78 (AD-03)', 'UC-79', 'UC-80', 'UC-81', 'UC-82', 'UC-83', 'UC-ABS-01', 'UC-ABS-03', 'UC-ABS-05'],
    frs: ['FR-SRV-12', 'FR-FIN-01..06', 'NFR-SRV-12.A', 'NFR-FIN-01.A/B', 'NFR-FIN-04.A'],
    entities: ['מסמך_חיוב (◇ XOR)', 'תשלום (◇)', 'קבלה (◇)', 'כרטיס_טיפול', 'לקוח', 'גורם_מממן', 'כתב_התחייבות', 'רשומת_ביקורת'],
    gaps: ['GAP-02', 'GAP-04', 'GAP-06']
  },
  'SCR-06': {
    title: 'לקוחות, רכבים, צוות וניהול (BI)',
    breadcrumb: 'מוסך "הכוכב" / לקוחות, רכבים, צוות וניהול (SCR-06)',
    ucs: ['UC-01..13', 'UC-67', 'UC-71', 'UC-74', 'UC-75', 'UC-76', 'UC-77', 'UC-85', 'UC-ABS-01'],
    frs: ['FR-CUS-01..06', 'FR-VEH-01..07', 'FR-EMP-02/06/09..12', 'FR-FIN-08', 'NFR-EMP-12.A', 'NFR-FIN-08.A'],
    entities: ['לקוח (פרטי/עסקי)', 'רכב', 'בעלות_רכב', 'נהג_מורשה', 'תזכורת_טיפול', 'עובד', 'דיווח_נוכחות', 'רשומת_ביקורת'],
    gaps: ['GAP-01', 'GAP-04', 'GAP-05', 'GAP-06', 'GAP-07']
  }
};

// Initial Application State (aligned 1:1 with Barker ERD — ZERO derived fields stored!)
const state = {
  screen: 'SCR-01',
  role: 'rep',
  specVisible: true,
  showAllAppointments: false,
  selectedTicketId: 'TK-2026-1042',
  selectedQuoteId: 'QT-2026-302',
  selectedBillingTicketId: 'TK-2026-1042',
  scr04Tab: 'queue',
  scr06Tab: 'customers',

  params: {
    baseBays: 6,
    overloadThresholdPct: 85,
    vatRate: 0.18,
    baseHourRate: 280
  },

  customers: [
    { id: 'CUS-101', type: 'פרטי', idNum: '034512890', name: 'דניאל אברהמי', phone: '052-4418820', email: 'daniel@example.co.il', channel: 'WhatsApp', optIn: true, status: 'פעיל' },
    { id: 'CUS-102', type: 'עסקי', idNum: '514882910', name: 'יקבי רמת הגולן בע"מ', contact: 'תמר שגב', phone: '04-6968400', email: 'fleet@golan.example.co.il', channel: 'דוא"ל', optIn: true, status: 'פעיל' },
    { id: 'CUS-103', type: 'פרטי', idNum: '029874115', name: 'מאיה כרמלי', phone: '054-7712309', email: 'maya.k@example.co.il', channel: 'SMS', optIn: true, status: 'פעיל' }
  ],

  vehicles: [
    { plate: '42-819-302', ownerId: 'CUS-101', make: 'טויוטה', model: 'קורולה היברידית', year: 2022, km: 61400, status: 'פעיל', drivers: [{ idNum: '302198441', name: 'עדי אברהמי', phone: '052-4418821', start: '2024-03-10', end: null }] },
    { plate: '88-204-501', ownerId: 'CUS-102', make: 'יונדאי', model: 'טוסון', year: 2023, km: 44800, status: 'פעיל', drivers: [{ idNum: '204119382', name: 'גיא ברק', phone: '050-8821940', start: '2025-01-15', end: null }] },
    { plate: '61-553-702', ownerId: 'CUS-103', make: 'מאזדה', model: 'CX-5', year: 2021, km: 78200, status: 'פעיל', drivers: [] }
  ],

  payers: [
    { id: 'PAY-01', name: 'הפניקס חברה לביטוח בע"מ', type: 'ביטוח', companyNo: '520023185', contact: 'claims@phoenix.example.co.il' }
  ],

  guarantees: [
    { id: 'GL-2026-881', payerId: 'PAY-01', customerId: 'CUS-102', issueDate: '2026-12-01', expiryDate: '2027-01-15', ceiling: 6500, status: 'תקף' },
    { id: 'GL-2026-740', payerId: 'PAY-01', customerId: 'CUS-103', issueDate: '2026-10-01', expiryDate: '2026-11-30', ceiling: 4200, status: 'פג תוקף' }
  ],

  bays: [
    { id: 'BAY-1', name: 'עמדה 1 — קליטה ובדיקה', type: 'כללית', status: 'פעילה' },
    { id: 'BAY-2', name: 'עמדה 2 — כללית', type: 'כללית', status: 'פעילה' },
    { id: 'BAY-3', name: 'עמדה 3 — ליפט כבד א׳', type: 'ליפט', status: 'פעילה' },
    { id: 'BAY-4', name: 'עמדה 4 — ליפט כבד ב׳', type: 'ליפט', status: 'פעילה' },
    { id: 'BAY-5', name: 'עמדה 5 — אבחון ממוחשב', type: 'אבחון ממוחשב', status: 'פעילה' },
    { id: 'BAY-6', name: 'עמדה 6 — חשמל ובלמים', type: 'ליפט', status: 'פעילה' }
  ],

  employees: [
    { id: 'EMP-01', name: 'דוד כהן', role: 'מכונאי', certs: ['ליפט', 'בלמים ומתלים', 'אבחון ממוחשב'], absent: false, hourlyCost: 95, status: 'פעיל' },
    { id: 'EMP-02', name: 'אורן סויסה', role: 'מכונאי', certs: ['כללית', 'ליפט'], absent: false, hourlyCost: 85, status: 'פעיל' },
    { id: 'EMP-03', name: 'אלון חדד', role: 'מכונאי', certs: ['כללית', 'אבחון ממוחשב'], absent: true, hourlyCost: 90, status: 'פעיל' },
    { id: 'EMP-04', name: 'יוסי מזרחי', role: 'מנהל עבודה', certs: ['ניהול מוסך', 'בקרת איכות'], absent: false, hourlyCost: 120, status: 'פעיל' },
    { id: 'EMP-05', name: 'רוני פרץ', role: 'מחסנאי', certs: ['ניהול מלאי'], absent: false, hourlyCost: 75, status: 'פעיל' },
    { id: 'EMP-06', name: 'נועה לוי', role: 'נציג שירות', certs: ['שירות לקוחות'], absent: false, hourlyCost: 70, status: 'פעיל' },
    { id: 'EMP-07', name: 'אבי ביטון', role: 'מנהל מחסן', certs: ['ניהול מלאי ורכש'], absent: false, hourlyCost: 95, status: 'פעיל' }
  ],

  attendance: [
    { id: 'ATT-901', empId: 'EMP-01', empName: 'דוד כהן', shift: '07:30–16:30', inTime: '07:28', outTime: null },
    { id: 'ATT-902', empId: 'EMP-02', empName: 'אורן סויסה', shift: '07:30–16:30', inTime: '07:32', outTime: null },
    { id: 'ATT-903', empId: 'EMP-04', empName: 'יוסי מזרחי', shift: '07:30–16:30', inTime: '07:20', outTime: null }
  ],

  catalog: [
    { code: 'CAT-101', name: 'טיפול תקופתי 60,000 ק"מ', stdHours: 1.5, price: 420 },
    { code: 'CAT-205', name: 'החלפת רפידות וצלחות בלם קדמי', stdHours: 1.2, price: 360 },
    { code: 'CAT-310', name: 'אבחון תקלת מנוע ממוחשב (OBD)', stdHours: 0.75, price: 240 },
    { code: 'CAT-402', name: 'יישור סרן וכיוון פרונט', stdHours: 1.0, price: 320 }
  ],

  appointments: [
    { id: 'APT-501', date: '2026-12-24', slot: '08:00', plate: '42-819-302', catCode: 'CAT-101', durationMin: 90, intakeType: 'מתוכנן', status: 'נקלט', override: false, reason: '' },
    { id: 'APT-502', date: '2026-12-24', slot: '10:00', plate: '88-204-501', catCode: 'CAT-310', durationMin: 45, intakeType: 'מתוכנן', status: 'מוזמן', override: false, reason: '' },
    { id: 'APT-503', date: '2026-12-24', slot: '10:00', plate: '61-553-702', catCode: 'CAT-205', durationMin: 75, intakeType: 'מתוכנן', status: 'מוזמן', override: false, reason: '' },
    { id: 'APT-504', date: '2026-12-24', slot: '10:00', plate: '73-112-901', catCode: 'CAT-101', durationMin: 90, intakeType: 'מתוכנן', status: 'מוזמן', override: false, reason: '' },
    { id: 'APT-505', date: '2026-12-24', slot: '10:00', plate: '55-840-201', catCode: 'CAT-402', durationMin: 60, intakeType: 'מתוכנן', status: 'מוזמן', override: false, reason: '' },
    { id: 'APT-506', date: '2026-12-24', slot: '10:00', plate: '29-701-602', catCode: 'CAT-101', durationMin: 90, intakeType: 'מתוכנן', status: 'מוזמן', override: false, reason: '' },
    { id: 'APT-507', date: '2026-12-24', slot: '10:00', plate: '91-334-101', catCode: 'CAT-310', durationMin: 45, intakeType: 'מתוכנן', status: 'מוזמן', override: false, reason: '' },
    { id: 'APT-508', date: '2026-12-24', slot: '12:00', plate: '42-819-302', catCode: 'CAT-402', durationMin: 60, intakeType: 'מתוכנן', status: 'מוזמן', override: false, reason: '' }
  ],

  tickets: [
    {
      id: 'TK-2026-1042',
      plate: '42-819-302',
      customerId: 'CUS-101',
      openDate: '2026-12-24 08:12',
      kmIn: 61400,
      complaint: 'טיפול תקופתי 60,000 + רעש קל בבלימה במהירות נמוכה',
      diagnosis: 'שחיקת רפידות בלם קדמיות (נותרו 2 מ"מ) — נדרשת החלפה יזומה',
      bringerName: 'דניאל אברהמי',
      payerType: 'לקוח',
      guaranteeId: null,
      bayId: 'BAY-3',
      mechanicId: 'EMP-01',
      status: 'בביצוע',
      qcResult: 'טרם בוצעה',
      techClosedAt: null,
      releasedAt: null,
      workLines: [
        { lineNo: 1, catCode: 'CAT-101', desc: 'טיפול תקופתי 60,000 ק"מ', stdHoursFrozen: 1.5, priceFrozen: 420, status: 'הושלמה' },
        { lineNo: 2, catCode: 'CAT-205', desc: 'החלפת רפידות וצלחות בלם קדמי', stdHoursFrozen: 1.2, priceFrozen: 360, status: 'מאושרת לביצוע' }
      ]
    },
    {
      id: 'TK-2026-1043',
      plate: '88-204-501',
      customerId: 'CUS-102',
      openDate: '2026-12-24 09:05',
      kmIn: 44800,
      complaint: 'נורת Check Engine דולקת בנסיעה בעלייה',
      diagnosis: 'ממתין לסיום סריקת OBD ממוחשבת',
      bringerName: 'גיא ברק',
      payerType: 'גורם_מממן',
      guaranteeId: 'GL-2026-881',
      bayId: 'BAY-5',
      mechanicId: 'EMP-01',
      status: 'באבחון',
      qcResult: 'טרם בוצעה',
      techClosedAt: null,
      releasedAt: null,
      workLines: [
        { lineNo: 1, catCode: 'CAT-310', desc: 'אבחון תקלת מנוע ממוחשב (OBD)', stdHoursFrozen: 0.75, priceFrozen: 240, status: 'מאושרת לביצוע' }
      ]
    },
    {
      id: 'TK-2026-1044',
      plate: '61-553-702',
      customerId: 'CUS-103',
      openDate: '2026-12-23 14:15',
      kmIn: 78200,
      complaint: 'החלפת בלמים קדמיים במסגרת תביעת ביטוח',
      diagnosis: 'הוחלפו רפידות וצלחות בלם קדמיות, נסיעת מבחן תקינה',
      bringerName: 'מאיה כרמלי',
      payerType: 'גורם_מממן',
      guaranteeId: 'GL-2026-740',
      bayId: 'BAY-4',
      mechanicId: 'EMP-02',
      status: 'מוכן לחיוב',
      qcResult: 'עבר',
      techClosedAt: '2026-12-24 09:40',
      releasedAt: null,
      workLines: [
        { lineNo: 1, catCode: 'CAT-205', desc: 'החלפת רפידות וצלחות בלם קדמי', stdHoursFrozen: 1.2, priceFrozen: 360, status: 'הושלמה' }
      ]
    },
    {
      id: 'TK-2026-1039',
      plate: '42-819-302',
      customerId: 'CUS-101',
      openDate: '2026-12-18 09:10',
      kmIn: 60120,
      complaint: 'יישור סרן וכיוון פרונט + החלפת רפידות',
      diagnosis: 'בוצע כיוון פרונט והחלפת בלמים תקינה',
      bringerName: 'דניאל אברהמי',
      payerType: 'לקוח',
      guaranteeId: null,
      bayId: 'BAY-2',
      mechanicId: 'EMP-02',
      status: 'סגור סופית',
      qcResult: 'עבר',
      techClosedAt: '2026-12-18 13:45',
      releasedAt: '2026-12-18 14:10',
      workLines: [
        { lineNo: 1, catCode: 'CAT-402', desc: 'יישור סרן וכיוון פרונט', stdHoursFrozen: 1.0, priceFrozen: 320, status: 'הושלמה' },
        { lineNo: 2, catCode: 'CAT-205', desc: 'החלפת רפידות וצלחות בלם קדמי', stdHoursFrozen: 1.2, priceFrozen: 370, status: 'הושלמה' }
      ]
    }
  ],

  quotes: [
    {
      id: 'QT-2026-301',
      ticketId: 'TK-2026-1042',
      version: 1,
      date: '2026-12-24 08:20',
      status: 'הוחלפה',
      approver: '—',
      decisionAt: '—',
      rejectReason: '',
      lines: [
        { lineNo: 1, xorType: 'סעיף_עבודה_במחירון', refCode: 'CAT-101', desc: 'טיפול תקופתי 60,000 ק"מ', qty: 1, unitPrice: 420 },
        { lineNo: 2, xorType: 'פריט_מלאי', refCode: 'SKU-FLT-01', desc: 'מסנן שמן מקורי טויוטה', qty: 1, unitPrice: 95 }
      ]
    },
    {
      id: 'QT-2026-302',
      ticketId: 'TK-2026-1042',
      version: 2,
      date: '2026-12-24 09:15',
      status: 'ממתין לאישור',
      approver: '',
      decisionAt: '',
      rejectReason: '',
      lines: [
        { lineNo: 1, xorType: 'סעיף_עבודה_במחירון', refCode: 'CAT-101', desc: 'טיפול תקופתי 60,000 ק"מ', qty: 1, unitPrice: 420 },
        { lineNo: 2, xorType: 'סעיף_עבודה_במחירון', refCode: 'CAT-205', desc: 'החלפת רפידות וצלחות בלם קדמי (תוספת אבחון)', qty: 1, unitPrice: 360 },
        { lineNo: 3, xorType: 'פריט_מלאי', refCode: 'SKU-FLT-01', desc: 'מסנן שמן מקורי טויוטה', qty: 1, unitPrice: 95 },
        { lineNo: 4, xorType: 'פריט_מלאי', refCode: 'SKU-BRK-02', desc: 'סט רפידות בלם קדמי Bosch', qty: 1, unitPrice: 340 }
      ]
    },
    {
      id: 'QT-2026-303',
      ticketId: 'TK-2026-1043',
      version: 1,
      date: '2026-12-24 09:20',
      status: 'ממתין לאישור',
      approver: '',
      decisionAt: '',
      rejectReason: '',
      lines: [
        { lineNo: 1, xorType: 'סעיף_עבודה_במחירון', refCode: 'CAT-310', desc: 'אבחון תקלת מנוע ממוחשב (OBD)', qty: 1, unitPrice: 240 }
      ]
    },
    {
      id: 'QT-2026-298',
      ticketId: 'TK-2026-1044',
      version: 1,
      date: '2026-12-23 14:40',
      status: 'מאושרת',
      approver: 'הפניקס חברה לביטוח בע"מ',
      decisionAt: '2026-12-23 14:55',
      rejectReason: '',
      lines: [
        { lineNo: 1, xorType: 'סעיף_עבודה_במחירון', refCode: 'CAT-205', desc: 'החלפת רפידות וצלחות בלם קדמי', qty: 1, unitPrice: 360 },
        { lineNo: 2, xorType: 'פריט_מלאי', refCode: 'SKU-BRK-02', desc: 'סט רפידות בלם קדמי Bosch', qty: 1, unitPrice: 340 }
      ]
    }
  ],

  inventoryItems: [
    { sku: 'SKU-FLT-01', name: 'מסנן שמן מקורי טויוטה', shelf: 'A-04-2', minStock: 5, costPrice: 48, salePrice: 95, status: 'פעיל', supplier: 'גל-חלפים צפון בע"מ' },
    { sku: 'SKU-BRK-02', name: 'סט רפידות בלם קדמי Bosch', shelf: 'B-11-1', minStock: 4, costPrice: 185, salePrice: 340, status: 'פעיל', supplier: 'אוטו-דיפו ספקים' },
    { sku: 'SKU-OIL-05', name: 'שמן מנוע סינתטי 5W30 (4 ליטר)', shelf: 'C-02-3', minStock: 6, costPrice: 90, salePrice: 165, status: 'פעיל', supplier: 'גל-חלפים צפון בע"מ' },
    { sku: 'SKU-SNS-09', name: 'חיישן חמצן Lambda יונדאי/קיה', shelf: 'D-08-1', minStock: 3, costPrice: 290, salePrice: 520, status: 'פעיל', supplier: 'אוטו-דיפו ספקים' }
  ],

  // Immutable Inventory Movement Ledger (◇) — Stock balance ALWAYS computed dynamically!
  inventoryMovements: [
    { id: 'MOV-1001', sku: 'SKU-FLT-01', type: 'קליטת_משלוח', qty: 12, unitCost: 48, unitSale: null, ticketId: null, actor: 'רוני פרץ', time: '2026-12-20 10:05', note: 'תעודת משלוח #DL-4412' },
    { id: 'MOV-1002', sku: 'SKU-BRK-02', type: 'קליטת_משלוח', qty: 4, unitCost: 185, unitSale: null, ticketId: null, actor: 'רוני פרץ', time: '2026-12-20 10:12', note: 'תעודת משלוח #DL-4415' },
    { id: 'MOV-1003', sku: 'SKU-OIL-05', type: 'קליטת_משלוח', qty: 10, unitCost: 90, unitSale: null, ticketId: null, actor: 'רוני פרץ', time: '2026-12-21 11:30', note: 'תעודת משלוח #DL-4429' },
    { id: 'MOV-1004', sku: 'SKU-SNS-09', type: 'קליטת_משלוח', qty: 1, unitCost: 290, unitSale: null, ticketId: null, actor: 'רוני פרץ', time: '2026-12-22 09:00', note: 'תעודת משלוח #DL-4438' },
    { id: 'MOV-1005', sku: 'SKU-FLT-01', type: 'ניפוק', qty: -1, unitCost: 48, unitSale: 95, ticketId: 'TK-2026-1042', actor: 'רוני פרץ', time: '2026-12-24 08:40', note: 'דרישה REQ-801' },
    { id: 'MOV-1006', sku: 'SKU-BRK-02', type: 'ניפוק', qty: -1, unitCost: 185, unitSale: 340, ticketId: 'TK-2026-1044', actor: 'רוני פרץ', time: '2026-12-23 15:10', note: 'דרישה REQ-795' }
  ],

  partsRequests: [
    { id: 'REQ-802', ticketId: 'TK-2026-1042', sku: 'SKU-BRK-02', qty: 1, requestedBy: 'דוד כהן', date: '2026-12-24 09:20', status: 'פתוחה' },
    { id: 'REQ-803', ticketId: 'TK-2026-1043', sku: 'SKU-SNS-09', qty: 2, requestedBy: 'דוד כהן', date: '2026-12-24 09:35', status: 'פתוחה' }
  ],

  poDrafts: [
    { id: 'PO-2026-091', supplier: 'אוטו-דיפו ספקים', sku: 'SKU-SNS-09', qty: 4, unitPrice: 290, status: 'טיוטה' }
  ],

  // Immutable Statutory Invoices (◇) — ZERO derived totals stored!
  invoices: [
    { docNo: 'INV-2026-0512', type: 'חשבונית_מס', ticketId: 'TK-2026-1039', payerXorType: 'לקוח', payerName: 'דניאל אברהמי', date: '2026-12-18', vatRate: 0.18, note: '' }
  ],

  payments: [
    { id: 'PMT-301', docNo: 'INV-2026-0512', amount: 814.2, method: 'כרטיס אשראי', date: '2026-12-18', kind: 'תשלום', note: '' }
  ],

  receipts: [
    { recNo: 'REC-2026-0411', paymentId: 'PMT-301', date: '2026-12-18' }
  ],

  reminders: [
    { id: 'REM-401', plate: '42-819-302', customer: 'דניאל אברהמי', created: '2026-12-10', sent: '2026-12-10', channel: 'WhatsApp', status: 'נשלחה' },
    { id: 'REM-402', plate: '61-553-702', customer: 'מאיה כרמלי', created: '2026-12-24', sent: null, channel: 'SMS', status: 'ממתין לשליחה' }
  ],

  // Immutable Audit Log (רשומת_ביקורת — UC-ABS-01)
  auditLog: [
    { id: 'AUD-101', time: '2026-12-24 08:12', entity: 'כרטיס_טיפול', recordId: 'TK-2026-1042', action: 'פתיחת כרטיס מתור APT-501', actor: 'נועה לוי (נציגת שירות)', reason: 'קליטת לקוח בזמן' },
    { id: 'AUD-102', time: '2026-12-24 09:40', entity: 'כרטיס_טיפול', recordId: 'TK-2026-1044', action: 'סגירה טכנית (UC-33)', actor: 'יוסי מזרחי (מנהל עבודה)', reason: 'בקרת איכות עברה בהצלחה' }
  ]
};

// ---------------- Helpers & Dynamic Derived Calculations (Zero Derived Data!) ----------------

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function displayPayerType(t) {
  return t === 'גורם_מממן' ? 'גורם מממן צד ג׳' : 'לקוח';
}

function fmtMoney(n) {
  const num = Number(n).toLocaleString('he-IL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `<span class="ltr-val">₪${num}</span>`;
}

function fmtMoneyPlain(n) {
  return `₪${Number(n).toLocaleString('he-IL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function computeStock(sku) {
  return state.inventoryMovements
    .filter(m => m.sku === sku)
    .reduce((sum, m) => sum + m.qty, 0);
}

function getTicketPartsMovements(ticketId) {
  return state.inventoryMovements.filter(m => m.ticketId === ticketId);
}

function computeTicketFinancials(ticketId) {
  const tk = state.tickets.find(t => t.id === ticketId);
  if (!tk) return { labor: 0, parts: 0, partsCost: 0, subtotal: 0, vat: 0, total: 0 };
  const labor = tk.workLines.reduce((s, l) => s + l.priceFrozen, 0);
  const moves = getTicketPartsMovements(ticketId);
  const parts = moves.reduce((s, m) => s + (-m.qty) * (m.unitSale || 0), 0);
  const partsCost = moves.reduce((s, m) => s + (-m.qty) * m.unitCost, 0);
  const subtotal = labor + parts;
  const vat = +(subtotal * state.params.vatRate).toFixed(2);
  const total = +(subtotal + vat).toFixed(2);
  return { labor, parts, partsCost, subtotal, vat, total };
}

function computeInvoiceTotal(inv) {
  const sub = computeTicketFinancials(inv.ticketId).subtotal;
  return +(sub * (1 + inv.vatRate)).toFixed(2);
}

function computeInvoicePaid(docNo) {
  return +state.payments
    .filter(p => p.docNo === docNo)
    .reduce((s, p) => s + (p.kind === 'היפוך' ? -p.amount : p.amount), 0)
    .toFixed(2);
}

function isTicketClosedOrLocked(tk) {
  return tk.status === 'מוכן לחיוב' || tk.status === 'סגור סופית';
}

function nowStamp() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `2026-12-24 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function addAudit(entity, recordId, action, reason) {
  const id = `AUD-${101 + state.auditLog.length}`;
  state.auditLog.unshift({
    id,
    time: nowStamp(),
    entity,
    recordId,
    action,
    actor: ROLES[state.role].actor,
    reason: reason || '—'
  });
}

function showFeedback(type, msg) {
  const el = document.getElementById('feedback-banner');
  el.className = `feedback-banner visible ${type}`;
  document.getElementById('feedback-text').textContent = msg;
}

function clearFeedback() {
  document.getElementById('feedback-banner').className = 'feedback-banner';
}

function getCustomer(id) { return state.customers.find(c => c.id === id); }
function getEmployee(id) { return state.employees.find(e => e.id === id); }
function getBay(id) { return state.bays.find(b => b.id === id); }
function getCatalogItem(code) { return state.catalog.find(c => c.code === code); }
function getInventoryItem(sku) { return state.inventoryItems.find(i => i.sku === sku); }

function statusBadge(st) {
  const map = {
    'מוזמן': 'badge-blue',
    'נקלט': 'badge-green',
    'מבוטל': 'badge-gray',
    'לא הופיע': 'badge-red',
    'נפתח': 'badge-blue',
    'באבחון': 'badge-purple',
    'בביצוע': 'badge-amber',
    'מוכן לחיוב': 'badge-green',
    'סגור סופית': 'badge-gray',
    'ממתין לאישור': 'badge-amber',
    'מאושרת': 'badge-green',
    'נדחתה': 'badge-red',
    'הוחלפה': 'badge-gray',
    'פתוחה': 'badge-amber',
    'נופקה': 'badge-green',
    'הוחזרה': 'badge-gray',
    'תקף': 'badge-green',
    'פג תוקף': 'badge-red',
    'עבר': 'badge-green',
    'נדרש תיקון חוזר': 'badge-red',
    'טרם בוצעה': 'badge-gray',
    'הושלמה': 'badge-green',
    'מאושרת לביצוע': 'badge-blue',
    'נשלחה': 'badge-green',
    'ממתין לשליחה': 'badge-amber'
  };
  return `<span class="badge ${map[st] || 'badge-gray'}">${esc(st)}</span>`;
}

// ---------------- Screen 1: Appointments & Intake (SCR-01) ----------------

function renderScr01() {
  const slots = ['08:00', '10:00', '12:00', '14:00'];
  const slotCounts = Object.fromEntries(slots.map(s => [
    s,
    state.appointments.filter(a => a.slot === s && a.status !== 'מבוטל' && a.status !== 'לא הופיע').length
  ]));
  const totalActive = state.appointments.filter(a => a.status !== 'מבוטל' && a.status !== 'לא הופיע').length;
  let peakSlot = slots[0];
  for (const s of slots) if (slotCounts[s] > slotCounts[peakSlot]) peakSlot = s;
  const peakCount = slotCounts[peakSlot];
  const peakPct = Math.round((peakCount / state.params.baseBays) * 100);

  const canBook = state.role === 'rep' || state.role === 'foreman';
  const canIntake = state.role === 'rep';
  const canOverride = state.role === 'foreman';
  const visibleRows = state.showAllAppointments ? state.appointments : state.appointments.slice(0, 4);

  return `
    <div class="kpi-grid">
      <div class="kpi-card info">
        <div class="kpi-label">תורים פעילים להיום (24.12.2026)</div>
        <div class="kpi-value">${totalActive}</div>
        <div class="kpi-meta">מתוך קיבולת 6 עמדות בסיס</div>
      </div>
      <div class="kpi-card ${peakPct >= state.params.overloadThresholdPct ? 'alert' : 'ok'}">
        <div class="kpi-label">עומס שיא (משבצת ${peakSlot})</div>
        <div class="kpi-value"><span class="ltr-val">${peakCount} / ${state.params.baseBays} (${peakPct}%)</span></div>
        <div class="kpi-meta">סף התרעת עומס פרמטרי: ${state.params.overloadThresholdPct}% (BR-APT-01)</div>
      </div>
      <div class="kpi-card ok">
        <div class="kpi-label">רכבים שנקלטו היום</div>
        <div class="kpi-value">${state.appointments.filter(a => a.status === 'נקלט').length}</div>
        <div class="kpi-meta">הועברו לפתיחת כרטיס טיפול (SCR-02)</div>
      </div>
      <div class="kpi-card warn">
        <div class="kpi-label">הרשאת תור חריג (UC-14 / E2–E3)</div>
        <div class="kpi-value">${canOverride ? 'מורשה' : 'חסום'}</div>
        <div class="kpi-meta">${canOverride ? 'מנהל עבודה — אישור עם נימוק חובה (E3)' : 'נדרש תפקיד מנהל עבודה'}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">יומן תורים יומי וניצולת עמדות (UC-16, UC-19)</h3>
            <div class="card-subtitle">קיבולת שלב א׳ מול 6 עמדות בסיס — שיבוץ עמדת ליפט/אבחון מתבצע ב-SCR-02 לאחר הקליטה</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-action="toggle-all-apts">
            ${state.showAllAppointments ? 'הצג תצוגה ממוקדת (4)' : `מציג 4 מתוך ${state.appointments.length} — הצג הכול`}
          </button>
        </div>
        <div class="card-body">
          <div class="slot-grid">
            ${slots.map(sl => {
              const cnt = slotCounts[sl];
              const pct = Math.min(100, Math.round((cnt / state.params.baseBays) * 100));
              const cls = cnt >= state.params.baseBays ? 'full' : pct >= 80 ? 'warn' : 'ok';
              return `
                <div style="padding:8px 10px;border:1px solid var(--border-light);border-radius:8px;background:var(--bg-muted);">
                  <div style="display:flex;justify-content:space-between;font-weight:700;font-size:12.5px;margin-bottom:5px;">
                    <span>שעה ${sl}</span>
                    <span class="ltr-val">${cnt}/${state.params.baseBays}</span>
                  </div>
                  <div class="cap-bar-wrap">
                    <div class="cap-bar"><div class="cap-fill ${cls}" style="width:${pct}%"></div></div>
                  </div>
                  <div style="font-size:11px;margin-top:4px;color:${cls === 'full' ? 'var(--danger)' : 'var(--text-muted)'};font-weight:600;">
                    ${cnt >= state.params.baseBays ? 'מלא — חריגת קיבולת!' : 'פנוי לקליטה'}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>קוד תור</th>
                  <th>משבצת</th>
                  <th>מספר רישוי</th>
                  <th>סוג טיפול (מחירון)</th>
                  <th>משך (דק׳)</th>
                  <th>סטטוס</th>
                  <th>פעולות</th>
                </tr>
              </thead>
              <tbody>
                ${visibleRows.map(a => {
                  const cat = getCatalogItem(a.catCode);
                  return `
                    <tr>
                      <td class="nowrap"><strong class="ltr-val">${esc(a.id)}</strong>${a.override ? ' <span class="badge badge-red">חריג</span>' : ''}</td>
                      <td class="nowrap"><span class="ltr-val">${esc(a.slot)}</span></td>
                      <td class="nowrap"><strong class="ltr-val">${esc(a.plate)}</strong></td>
                      <td>${esc(cat ? cat.name : a.catCode)}</td>
                      <td>${a.durationMin}</td>
                      <td>${statusBadge(a.status)}</td>
                      <td class="nowrap">
                        <div class="inline-actions">
                          ${a.status === 'מוזמן' ? `
                            <button type="button" class="btn btn-success btn-sm" data-action="intake-apt" data-id="${esc(a.id)}" ${!canIntake ? 'disabled' : ''}>קלוט רכב (UC-20)</button>
                            <button type="button" class="btn btn-outline btn-sm" data-action="noshow-apt" data-id="${esc(a.id)}" ${!canIntake ? 'disabled' : ''}>לא הופיע</button>
                          ` : a.status === 'נקלט' ? `
                            <button type="button" class="btn btn-outline btn-sm" data-action="go-screen" data-target="SCR-02">לכרטיס טיפול ←</button>
                          ` : '—'}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">קביעת תור חדש (UC-14 / AD-01)</h3>
            <div class="card-subtitle">בחר משבצת 10:00 (${slotCounts['10:00']}/6) לבחינת שערי E2–E3</div>
          </div>
        </div>
        <div class="card-body">
          <form id="booking-form">
            <div class="form-grid">
              <div class="form-field full">
                <label for="bk-plate">מספר רישוי (רכב פעיל)</label>
                <select id="bk-plate" required>
                  ${state.vehicles.map(v => `<option value="${esc(v.plate)}">${esc(v.plate)} — ${esc(v.make)} ${esc(v.model)}</option>`).join('')}
                </select>
              </div>
              <div class="form-field full">
                <label for="bk-slot">משבצת זמן (24.12.2026)</label>
                <select id="bk-slot" required>
                  ${slots.map(sl => {
                    const c = slotCounts[sl];
                    const fullTag = c >= state.params.baseBays ? `מלא (${c}/6 — שער E2)` : `פנוי (${c}/6)`;
                    return `<option value="${sl}" ${sl === '10:00' ? 'selected' : ''}>${sl} — ${fullTag}</option>`;
                  }).join('')}
                </select>
              </div>
              <div class="form-field full">
                <label for="bk-cat">סעיף עבודה מהמחירון (BR-CAT-01)</label>
                <select id="bk-cat" required>
                  ${state.catalog.map(c => `<option value="${esc(c.code)}">${esc(c.name)} (${c.stdHours * 60} דק׳ תקן)</option>`).join('')}
                </select>
              </div>
              <div class="form-field full">
                <label for="bk-reason">נימוק חריגת קיבולת (חובה באישור מנהל עבודה — שער E3)</label>
                <input type="text" id="bk-reason" placeholder="למשל: תקלת בטיחות בלמים דחופה באישור מנהל עבודה" />
              </div>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary" ${!canBook ? 'disabled' : ''}>שריין תור ובדוק קיבולת (UC-ABS-02)</button>
            </div>
            ${!canBook ? '<div class="perm-note">קביעת תור מותרת לנציג שירות או מנהל עבודה בלבד (FR-APT-01).</div>' : ''}
          </form>

          <div class="gate-box ${canOverride ? 'ok' : 'locked'}">
            <div class="gate-title">🛡️ שער בקרת קיבולת (UC-14 / E2–E3 + NFR-APT-01.B)</div>
            <div>${canOverride
              ? 'התפקיד הפעיל הוא <strong>מנהל עבודה</strong>: תוכל לאשר תור חריג ב-10:00 בצירוף נימוק חובה (שער E3) שיישמר ב-<code>רשומת_ביקורת</code>.'
              : 'התפקיד הפעיל הוא <strong>' + esc(ROLES[state.role].label) + '</strong>: שריון במשבצת מלאה נחסם (E2) עם הצעת מועד חלופי. החלף למעלה ל<strong>מנהל עבודה</strong> לאישור חריגה.'}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---------------- Screen 2: Service Ticket, Dispatch & Diagnosis (SCR-02) ----------------

function renderScr02() {
  const activeTickets = state.tickets.filter(t => t.status !== 'סגור סופית');
  const tk = state.tickets.find(t => t.id === state.selectedTicketId) || activeTickets[0];
  const cust = getCustomer(tk.customerId);
  const bay = getBay(tk.bayId);
  const mech = getEmployee(tk.mechanicId);
  const tkQuotes = state.quotes.filter(q => q.ticketId === tk.id);
  const hasApprovedQuote = tkQuotes.some(q => q.status === 'מאושרת');
  const tkParts = state.partsRequests.filter(r => r.ticketId === tk.id);
  const allWorkDone = tk.workLines.every(l => l.status === 'הושלמה');
  const hasOpenParts = tkParts.some(r => r.status === 'פתוחה');
  const locked = isTicketClosedOrLocked(tk);

  const steps = ['נפתח', 'באבחון', 'בביצוע', 'מוכן לחיוב', 'סגור סופית'];
  const curIdx = steps.indexOf(tk.status);

  const canForeman = state.role === 'foreman';
  const canMechanic = state.role === 'mechanic';
  const canRequestPart = state.role === 'mechanic' || state.role === 'rep';

  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;flex-wrap:wrap;">
      <div class="inline-actions">
        ${activeTickets.map(t => `
          <button type="button" class="btn ${t.id === tk.id ? 'btn-primary' : 'btn-outline'} btn-sm" data-action="select-ticket" data-id="${esc(t.id)}">
            <span class="ltr-val">${esc(t.id)}</span> (<span class="ltr-val">${esc(t.plate)}</span>) · ${esc(t.status)}
          </button>
        `).join('')}
      </div>
      <div class="inline-actions">
        <button type="button" class="btn btn-outline btn-sm" data-action="go-screen" data-target="SCR-03">להצעות מחיר (SCR-03) ←</button>
        <button type="button" class="btn btn-outline btn-sm" data-action="go-screen" data-target="SCR-05">לחיוב ושחרור (SCR-05) ←</button>
      </div>
    </div>

    <div class="stepper" aria-label="סטטוס מחזור חיי כרטיס טיפול" style="margin-bottom:12px;padding:9px 14px;">
      ${steps.map((st, idx) => `
        <div class="step-item ${idx < curIdx ? 'done' : idx === curIdx ? 'active' : ''}">
          <span class="step-dot">${idx < curIdx ? '✓' : idx + 1}</span>
          <span>${esc(st)}</span>
        </div>
        ${idx < steps.length - 1 ? '<div class="step-sep"></div>' : ''}
      `).join('')}
    </div>

    <div class="grid-2">
      <div>
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">כרטיס טיפול <span class="ltr-val">${esc(tk.id)}</span> — רכב <span class="ltr-val">${esc(tk.plate)}</span></h3>
              <div class="card-subtitle">לקוח: ${esc(cust.name)} | מביא רכב: ${esc(tk.bringerName)} | ק"מ כניסה: ${tk.kmIn.toLocaleString('he-IL')} | גורם משלם: ${esc(displayPayerType(tk.payerType))}</div>
            </div>
            ${statusBadge(tk.status)}
          </div>
          <div class="card-body">
            <p style="margin:0 0 8px;"><strong>תלונת לקוח:</strong> ${esc(tk.complaint)}</p>
            <div class="form-field full" style="margin-bottom:8px;">
              <label for="diag-text">ממצאי אבחון ותקלות נוספות (UC-28 — מכונאי בלבד)</label>
              <textarea id="diag-text" ${!canMechanic || locked ? 'disabled' : ''}>${esc(tk.diagnosis)}</textarea>
            </div>
            <div class="inline-actions" style="margin-bottom:12px;align-items:center;">
              <button type="button" class="btn btn-primary btn-sm" id="btn-save-diag" ${!canMechanic || locked ? 'disabled' : ''}>שמור ממצאי אבחון (UC-28)</button>
              ${!canMechanic ? '<span class="perm-note">תיעוד אבחון והשלמת עבודה מותרים למכונאי בלבד (FR-SRV-06/09; NFR-SRV-06.A מונע מהמכונאי עריכת מחיר וסגירה).</span>' : ''}
            </div>

            <h4 style="margin:0 0 6px;font-size:13.5px;">שורות עבודה בכרטיס (<code>שורת_עבודה_בכרטיס</code> — מחיר ושעות תקן קפואים)</h4>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>קוד סעיף</th>
                    <th>תיאור עבודה</th>
                    <th>שעות תקן</th>
                    <th>מחיר (קפוא)</th>
                    <th>סטטוס</th>
                    <th>פעולה</th>
                  </tr>
                </thead>
                <tbody>
                  ${tk.workLines.map(wl => `
                    <tr>
                      <td>${wl.lineNo}</td>
                      <td class="nowrap"><span class="ltr-val">${esc(wl.catCode)}</span></td>
                      <td>${esc(wl.desc)}</td>
                      <td>${wl.stdHoursFrozen}</td>
                      <td class="nowrap">${fmtMoney(wl.priceFrozen)}</td>
                      <td>${statusBadge(wl.status)}</td>
                      <td class="nowrap">
                        ${wl.status !== 'הושלמה' && !locked ? `
                          <button type="button" class="btn btn-success btn-sm" data-action="complete-wline" data-ticket="${esc(tk.id)}" data-line="${wl.lineNo}" ${!canMechanic ? 'disabled' : ''}>סמן הושלמה (UC-31)</button>
                        ` : '✓'}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom:0;">
          <div class="card-header">
            <h3 class="card-title">פתיחת דרישת חלפים למחסן (UC-29 ← מופיעה חי ב-SCR-04)</h3>
            ${tkParts.length ? `<div>${tkParts.map(r => `<span class="badge badge-blue" style="margin-right:4px;"><span class="ltr-val">${esc(r.id)}</span>: <span class="ltr-val">${esc(r.sku)}</span> ×${r.qty} (${esc(r.status)})</span>`).join('')}</div>` : ''}
          </div>
          <div class="card-body">
            <form id="part-req-form" style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;">
              <div class="form-field" style="flex:1;min-width:240px;">
                <label for="pr-sku">חלף נדרש (<code>פריט_מלאי</code>)</label>
                <select id="pr-sku" ${!canRequestPart || locked ? 'disabled' : ''}>
                  ${state.inventoryItems.map(i => `<option value="${esc(i.sku)}">${esc(i.sku)} — ${esc(i.name)} (יתרה: ${computeStock(i.sku)})</option>`).join('')}
                </select>
              </div>
              <div class="form-field" style="width:90px;">
                <label for="pr-qty">כמות</label>
                <input type="number" id="pr-qty" min="1" max="10" value="1" ${!canRequestPart || locked ? 'disabled' : ''} />
              </div>
              <button type="submit" class="btn btn-primary btn-sm" style="height:36px;" ${!canRequestPart || locked ? 'disabled' : ''}>שלח דרישה למחסן (UC-29)</button>
            </form>
            ${!canRequestPart && !locked ? '<div class="perm-note">פתיחת דרישת חלפים מותרת למכונאי או נציג שירות בלבד (FR-SRV-07).</div>' : ''}
          </div>
        </div>
      </div>

      <div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">שיבוץ עמדה ייעודית ומכונאי (UC-27 / E1–E3)</h3>
          </div>
          <div class="card-body">
            <form id="dispatch-form">
              <div class="form-field" style="margin-bottom:8px;">
                <label for="disp-bay">עמדת עבודה (שלב ב׳ לאחר קליטה — BR-SRV-01)</label>
                <select id="disp-bay" ${!canForeman || locked ? 'disabled' : ''}>
                  ${state.bays.map(b => `<option value="${esc(b.id)}" ${b.id === tk.bayId ? 'selected' : ''}>${esc(b.name)} (${esc(b.type)})</option>`).join('')}
                </select>
              </div>
              <div class="form-field" style="margin-bottom:8px;">
                <label for="disp-mech">מכונאי משובץ (אימות היעדרות E2 והסמכה E3)</label>
                <select id="disp-mech" ${!canForeman || locked ? 'disabled' : ''}>
                  ${state.employees.filter(e => e.role === 'מכונאי').map(e => `
                    <option value="${esc(e.id)}" ${e.id === tk.mechanicId ? 'selected' : ''}>
                      ${esc(e.name)} — [${esc(e.certs.join(', '))}] ${e.absent ? '(בהיעדרות!)' : ''}
                    </option>
                  `).join('')}
                </select>
              </div>
              <button type="submit" class="btn btn-primary btn-sm" ${!canForeman || locked ? 'disabled' : ''}>עדכן שיבוץ עמדה ומכונאי (UC-27)</button>
              ${!canForeman ? '<div class="perm-note">שיבוץ עמדה ומכונאי מותר למנהל עבודה בלבד.</div>' : ''}
            </form>
            <div style="margin-top:8px;font-size:12px;color:var(--text-secondary);">
              שיבוץ נוכחי: <strong>${esc(bay ? bay.name : '—')}</strong> · מכונאי: <strong>${esc(mech ? mech.name : '—')}</strong>
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom:0;">
          <div class="card-header">
            <h3 class="card-title">בקרת איכות וסגירה טכנית (UC-32, UC-33)</h3>
          </div>
          <div class="card-body">
            <div style="margin-bottom:6px;font-size:12.5px;">בקרת איכות (E1): ${statusBadge(tk.qcResult)}</div>
            <div style="margin-bottom:6px;font-size:12.5px;">הצעת מחיר (E2): ${hasApprovedQuote ? '<span class="badge badge-green">מאושרת ונעולה</span>' : '<span class="badge badge-amber">ממתין לאישור ב-SCR-03</span>'}</div>
            <div style="margin-bottom:10px;font-size:12.5px;">עבודות וחלפים (E3): ${allWorkDone && !hasOpenParts ? '<span class="badge badge-green">הושלמו במלואם</span>' : '<span class="badge badge-amber">קיימות שורות/דרישות פתוחות</span>'}</div>
            <div class="inline-actions" style="margin-bottom:10px;">
              <button type="button" class="btn btn-success btn-sm" data-action="qc-pass" data-id="${esc(tk.id)}" ${!canForeman || locked ? 'disabled' : ''}>בקרת איכות: עבר (UC-32)</button>
              <button type="button" class="btn btn-warning btn-sm" data-action="qc-fail" data-id="${esc(tk.id)}" ${!canForeman || locked ? 'disabled' : ''}>תיקון חוזר</button>
            </div>
            <button type="button" class="btn btn-primary" style="width:100%;" data-action="tech-close" data-id="${esc(tk.id)}" ${!canForeman || locked ? 'disabled' : ''}>
              בצע סגירה טכנית ← מוכן לחיוב (UC-33)
            </button>
            <div class="gate-box ${tk.qcResult === 'עבר' && hasApprovedQuote && allWorkDone && !hasOpenParts ? 'ok' : 'locked'}" style="margin-top:10px;padding:9px 12px;font-size:12px;">
              <div class="gate-title">🔒 שער סגירה טכנית (UC-33 / E1–E3 + NFR-SRV-11.A)</div>
              <div>נדרשים: (1) בקרת איכות "עבר" (E1), (2) הצעה מאושרת (E2), (3) השלמת כלל העבודות וסגירת דרישות החלפים (E3).</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---------------- Screen 3: Quotes & Customer Approval (SCR-03) ----------------

function renderScr03() {
  const qt = state.quotes.find(q => q.id === state.selectedQuoteId) || state.quotes[0];
  const tk = state.tickets.find(t => t.id === qt.ticketId);
  const cust = getCustomer(tk.customerId);
  const subtotal = qt.lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
  const vat = +(subtotal * state.params.vatRate).toFixed(2);
  const total = +(subtotal + vat).toFixed(2);
  const canDecide = state.role === 'rep' && qt.status === 'ממתין לאישור';

  return `
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">הצעת מחיר <span class="ltr-val">${esc(qt.id)}</span> — גרסה ${qt.version} (כרטיס <span class="ltr-val">${esc(qt.ticketId)}</span>)</h3>
            <div class="card-subtitle">לקוח: ${esc(cust.name)} | ערוץ הפצה מועדף (UC-ABS-04): ${esc(cust.channel)} | הופקה: <span class="ltr-val">${esc(qt.date)}</span></div>
          </div>
          ${statusBadge(qt.status)}
        </div>
        <div class="card-body">
          <h4 style="margin:0 0 8px;font-size:13.5px;">שורות ההצעה (<code>שורת_הצעת_מחיר</code> — קשת <code>XOR</code>: עבודה או חלף)</h4>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>סוג (XOR)</th>
                  <th>מזהה</th>
                  <th>תיאור</th>
                  <th>כמות</th>
                  <th>מחיר יח׳</th>
                  <th>סה"כ</th>
                </tr>
              </thead>
              <tbody>
                ${qt.lines.map(l => `
                  <tr>
                    <td>${l.lineNo}</td>
                    <td class="nowrap"><span class="badge ${l.xorType === 'פריט_מלאי' ? 'badge-purple' : 'badge-blue'}">${l.xorType === 'פריט_מלאי' ? 'חלף (פריט_מלאי)' : 'עבודה (מחירון)'}</span></td>
                    <td class="nowrap"><code class="ltr-val">${esc(l.refCode)}</code></td>
                    <td>${esc(l.desc)}</td>
                    <td>${l.qty}</td>
                    <td class="nowrap">${fmtMoney(l.unitPrice)}</td>
                    <td class="nowrap"><strong>${fmtMoney(l.qty * l.unitPrice)}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div style="max-width:340px;margin-top:14px;margin-right:auto;">
            <div class="summary-row"><span>סיכום ביניים (חישוב UC-ABS-05):</span><strong>${fmtMoney(subtotal)}</strong></div>
            <div class="summary-row"><span>מע"מ (${Math.round(state.params.vatRate * 100)}% פרמטרי):</span><strong>${fmtMoney(vat)}</strong></div>
            <div class="summary-row total"><span>סה"כ לתשלום משוער:</span><span>${fmtMoney(total)}</span></div>
          </div>
        </div>
      </div>

      <div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">היסטוריית גרסאות ללא דריסה (UC-36 / FR-QOT-02)</h3>
          </div>
          <div class="card-body">
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>הצעה (גרסה)</th><th>תאריך</th><th>סטטוס</th><th>בחר</th></tr>
                </thead>
                <tbody>
                  ${state.quotes.map(q => `
                    <tr class="${q.id === qt.id ? 'selected-row' : ''}">
                      <td class="nowrap"><strong class="ltr-val">${esc(q.id)}</strong> <span style="font-size:11px;color:var(--text-muted);">(v${q.version})</span></td>
                      <td class="nowrap"><span class="ltr-val">${esc(q.date)}</span></td>
                      <td>${statusBadge(q.status)}</td>
                      <td><button type="button" class="btn btn-outline btn-sm" data-action="select-quote" data-id="${esc(q.id)}">הצג</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">תיעוד החלטת לקוח ונעילה (UC-39 / E1–E2 + NFR-QOT-05.A)</h3>
          </div>
          <div class="card-body">
            ${qt.status === 'מאושרת' ? `
              <div class="gate-box ok">
                <div class="gate-title">🔒 הצעה מאושרת ונעולה לצמיתות</div>
                <div>אושרה ע"י: <strong>${esc(qt.approver)}</strong> | חותמת זמן: <span class="ltr-val">${esc(qt.decisionAt)}</span>. שורות העבודה שוחררו לביצוע ב-SCR-02.</div>
              </div>
            ` : qt.status === 'נדחתה' ? `
              <div class="gate-box danger">
                <div class="gate-title">✕ הצעה נדחתה ונשמרה להיסטוריה</div>
                <div>נימוק דחייה: <strong>${esc(qt.rejectReason)}</strong> | חותמת זמן: <span class="ltr-val">${esc(qt.decisionAt)}</span>.</div>
              </div>
            ` : qt.status === 'הוחלפה' ? `
              <div class="gate-box">
                <div class="gate-title">ℹ גרסה היסטורית (לקריאה בלבד)</div>
                <div>גרסה זו הוחלפה ע"י גרסה מתקדמת יותר ונשמרת ללא דריסה בהתאם ל-FR-QOT-02.</div>
              </div>
            ` : `
              <div class="form-field" style="margin-bottom:8px;">
                <label for="qt-approver">זהות המאשר (בעל הרכב / נציג מממן — אימות שער E1)</label>
                <input type="text" id="qt-approver" value="${esc(cust.name)}" />
              </div>
              <div class="form-field" style="margin-bottom:10px;">
                <label for="qt-reject-reason">נימוק דחייה (חובה במקרה של דחייה — שער E2)</label>
                <input type="text" id="qt-reject-reason" placeholder="למשל: הלקוח מבקש לבצע טיפול תקופתי בלבד כרגע" />
              </div>
              <div class="inline-actions">
                <button type="button" class="btn btn-success" id="btn-approve-quote" ${!canDecide ? 'disabled' : ''}>תעד אישור ונעל הצעה (UC-39)</button>
                <button type="button" class="btn btn-danger" id="btn-reject-quote" ${!canDecide ? 'disabled' : ''}>תעד דחייה</button>
              </div>
              ${!canDecide ? '<div class="perm-note">תיעוד אישור/דחייה מותר לנציג שירות בלבד (FR-QOT-05).</div>' : ''}
            `}
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---------------- Screen 4: Warehouse, Parts Requests & Issuance (SCR-04) ----------------

function renderScr04() {
  const openReqs = state.partsRequests.filter(r => r.status === 'פתוחה');
  const lowStockItems = state.inventoryItems.filter(i => computeStock(i.sku) < i.minStock);
  const canIssue = state.role === 'storekeeper';
  const canCreatePo = state.role === 'wh_mgr';
  const canViewLedger = state.role === 'wh_mgr' || state.role === 'manager';

  return `
    <div class="kpi-grid">
      <div class="kpi-card warn">
        <div class="kpi-label">דרישות חלפים פתוחות (UC-44)</div>
        <div class="kpi-value">${openReqs.length}</div>
        <div class="kpi-meta">ממתינות לניפוק מכרטיסי טיפול</div>
      </div>
      <div class="kpi-card ${lowStockItems.length ? 'alert' : 'ok'}">
        <div class="kpi-label">פריטים מתחת לסף מינימום (UC-60)</div>
        <div class="kpi-value">${lowStockItems.length}</div>
        <div class="kpi-meta"><span class="ltr-val">${esc(lowStockItems.map(i => i.sku).join(', ') || 'תקין')}</span></div>
      </div>
      <div class="kpi-card info">
        <div class="kpi-label">תנועות ביומן מלאי נעול (◇)</div>
        <div class="kpi-value">${state.inventoryMovements.length}</div>
        <div class="kpi-meta">יתרות מחושבות דינמית ללא שדה נדיף</div>
      </div>
      <div class="kpi-card ok">
        <div class="kpi-label">טיוטות הזמנת רכש (UC-54)</div>
        <div class="kpi-value">${state.poDrafts.length}</div>
        <div class="kpi-meta">הקמת טיוטה: מנהל מחסן בלבד</div>
      </div>
    </div>

    <div class="tabs" role="tablist">
      <button type="button" role="tab" aria-selected="${state.scr04Tab === 'queue'}" class="tab-btn ${state.scr04Tab === 'queue' ? 'active' : ''}" data-action="scr04-tab" data-tab="queue">תור דרישות וניפוק (UC-44, UC-45)</button>
      <button type="button" role="tab" aria-selected="${state.scr04Tab === 'stock'}" class="tab-btn ${state.scr04Tab === 'stock' ? 'active' : ''}" data-action="scr04-tab" data-tab="stock">מלאי ומיקומי מדף (UC-41, UC-60)</button>
      <button type="button" role="tab" aria-selected="${state.scr04Tab === 'ledger'}" class="tab-btn ${state.scr04Tab === 'ledger' ? 'active' : ''}" data-action="scr04-tab" data-tab="ledger">יומן תנועות מלאי ◇ (UC-47 — מנהל מחסן/מוסך)</button>
    </div>

    ${state.scr04Tab === 'queue' ? `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">תור דרישות חלפים פתוחות לניפוק אטומי (UC-45 / AD-02)</h3>
            <div class="card-subtitle">דרישה <span class="ltr-val">REQ-803</span> (כמות 2 מול יתרה 1) מדגימה את שער חסימת מלאי שלילי (UC-45 / E3)</div>
          </div>
          ${canIssue ? '<span class="badge badge-green">מורשה לניפוק והחזרה (מחסנאי — UC-45/46)</span>' : '<span class="badge badge-amber">לניפוק: החלף תפקיד למחסנאי (FR-INV-06)</span>'}
        </div>
        <div class="card-body">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>קוד דרישה</th>
                  <th>כרטיס טיפול</th>
                  <th>מק"ט וחלף</th>
                  <th>מדף</th>
                  <th>מבוקש</th>
                  <th>יתרה זמינה (מחושבת)</th>
                  <th>דורש</th>
                  <th>סטטוס</th>
                  <th>פעולה</th>
                </tr>
              </thead>
              <tbody>
                ${state.partsRequests.map(r => {
                  const item = getInventoryItem(r.sku);
                  const avail = computeStock(r.sku);
                  const shortage = avail < r.qty;
                  return `
                    <tr>
                      <td class="nowrap"><strong class="ltr-val">${esc(r.id)}</strong></td>
                      <td class="nowrap"><span class="ltr-val">${esc(r.ticketId)}</span></td>
                      <td><strong class="ltr-val">${esc(r.sku)}</strong> — ${esc(item.name)}</td>
                      <td class="nowrap"><span class="ltr-val">${esc(item.shelf)}</span></td>
                      <td><strong>${r.qty}</strong></td>
                      <td class="nowrap"><span class="badge ${shortage ? 'badge-red' : 'badge-green'}">${avail} יח׳</span></td>
                      <td class="nowrap">${esc(r.requestedBy)}</td>
                      <td>${statusBadge(r.status)}</td>
                      <td class="nowrap">
                        ${r.status === 'פתוחה' ? `
                          <div class="inline-actions">
                            <button type="button" class="btn ${shortage ? 'btn-warning' : 'btn-success'} btn-sm" data-action="issue-part" data-id="${esc(r.id)}" ${!canIssue ? 'disabled' : ''}>
                              ${shortage ? 'בדוק ניפוק (שער E3)' : 'נפק חלף אטומית (UC-45)'}
                            </button>
                            ${shortage ? `<button type="button" class="btn btn-outline btn-sm" data-action="create-po" data-sku="${esc(r.sku)}" ${!canCreatePo ? 'disabled title="מנהל מחסן בלבד (FR-PRC-01)"' : ''}>פתח טיוטת רכש (UC-54)</button>` : ''}
                          </div>
                        ` : r.status === 'נופקה' ? `
                          <button type="button" class="btn btn-outline btn-sm" data-action="return-part" data-id="${esc(r.id)}" ${!canIssue ? 'disabled' : ''}>החזר למלאי (UC-46)</button>
                        ` : '—'}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          ${!canCreatePo ? '<div class="perm-note" style="margin-top:8px;">הקמת טיוטת הזמנת רכש (UC-54) מותרת לתפקיד מנהל מחסן בלבד (FR-PRC-01).</div>' : ''}
        </div>
      </div>
    ` : state.scr04Tab === 'stock' ? `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">קטלוג פריטי מלאי, מיקום מדף וסף מינימום (UC-41, UC-60)</h3>
        </div>
        <div class="card-body">
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>מק"ט</th><th>תיאור חלף</th><th>מיקום מדף</th><th>יתרה זמינה (נגזרת)</th><th>סף מינימום</th><th>מחיר מכירה</th><th>ספק מועדף</th><th>מצב מלאי</th></tr>
              </thead>
              <tbody>
                ${state.inventoryItems.map(i => {
                  const avail = computeStock(i.sku);
                  const low = avail < i.minStock;
                  return `
                    <tr>
                      <td class="nowrap"><strong class="ltr-val">${esc(i.sku)}</strong></td>
                      <td>${esc(i.name)}</td>
                      <td class="nowrap"><span class="ltr-val">${esc(i.shelf)}</span></td>
                      <td><strong>${avail}</strong></td>
                      <td>${i.minStock}</td>
                      <td class="nowrap">${fmtMoney(i.salePrice)}</td>
                      <td>${esc(i.supplier)}</td>
                      <td class="nowrap">${low ? '<span class="badge badge-red">חוסר מתחת לסף (UC-60)</span>' : '<span class="badge badge-green">תקין</span>'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    ` : `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">יומן תנועות מלאי בלתי-ניתן לעריכה ◇ (UC-47 / NFR-INV-08.A)</h3>
        </div>
        <div class="card-body">
          ${!canViewLedger ? `
            <div class="gate-box danger">
              <div class="gate-title">🔒 גישה חסומה לפי הרשאות (FR-INV-08)</div>
              <div>יומן תנועות המלאי אינו נגיש לתפקיד <strong>${esc(ROLES[state.role].label)}</strong> (מוגבל ל<strong>מנהל מחסן</strong> ול<strong>מנהל מוסך</strong> בלבד). החלף תפקיד למעלה לצפייה.</div>
            </div>
          ` : `
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>קוד תנועה</th><th>חותמת זמן</th><th>מק"ט</th><th>סוג תנועה</th><th>כמות</th><th>עלות יחידה</th><th>כרטיס טיפול</th><th>מבצע</th><th>הערה</th></tr>
                </thead>
                <tbody>
                  ${state.inventoryMovements.map(m => `
                    <tr>
                      <td class="nowrap"><strong class="ltr-val">${esc(m.id)}</strong></td>
                      <td class="nowrap"><span class="ltr-val">${esc(m.time)}</span></td>
                      <td class="nowrap"><span class="ltr-val">${esc(m.sku)}</span></td>
                      <td class="nowrap"><span class="badge ${m.qty < 0 ? 'badge-amber' : 'badge-green'}">${esc(m.type)}</span></td>
                      <td class="nowrap"><strong class="ltr-val">${m.qty > 0 ? '+' + m.qty : m.qty}</strong></td>
                      <td class="nowrap">${fmtMoney(m.unitCost)}</td>
                      <td class="nowrap"><span class="ltr-val">${esc(m.ticketId || '—')}</span></td>
                      <td class="nowrap">${esc(m.actor)}</td>
                      <td>${esc(m.note)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `}
  `;
}

// ---------------- Screen 5: Billing, Payments & Vehicle Release (SCR-05) ----------------

function renderScr05() {
  const billableTickets = state.tickets.filter(t => t.id !== 'TK-2026-1039');
  const tk = state.tickets.find(t => t.id === state.selectedBillingTicketId) || billableTickets[0];
  const cust = getCustomer(tk.customerId);
  const veh = state.vehicles.find(v => v.plate === tk.plate);
  const guar = tk.guaranteeId ? state.guarantees.find(g => g.id === tk.guaranteeId) : null;
  const payer = guar ? state.payers.find(p => p.id === guar.payerId) : null;
  const fin = computeTicketFinancials(tk.id);
  const inv = state.invoices.find(i => i.ticketId === tk.id && i.type === 'חשבונית_מס');
  const invTotal = inv ? computeInvoiceTotal(inv) : fin.total;
  const paid = inv ? computeInvoicePaid(inv.docNo) : 0;
  const openBalance = +(invTotal - paid).toFixed(2);
  const canBill = state.role === 'rep' || state.role === 'accountant';
  const canRelease = state.role === 'rep';

  const authorizedReceivers = [
    cust.name,
    tk.bringerName,
    ...(veh ? veh.drivers.filter(d => !d.end).map(d => d.name) : [])
  ].filter((v, i, arr) => arr.indexOf(v) === i);

  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
      <div class="inline-actions">
        ${billableTickets.map(t => `
          <button type="button" class="btn ${t.id === tk.id ? 'btn-primary' : 'btn-outline'} btn-sm" data-action="select-billing-ticket" data-id="${esc(t.id)}">
            <span class="ltr-val">${esc(t.id)}</span> (${esc(displayPayerType(t.payerType))}) · ${esc(t.status)}
          </button>
        `).join('')}
      </div>
      <span class="badge badge-purple">בבדיקה: בחר <span class="ltr-val">TK-2026-1044</span> לבחינת שער E3 (כתב התחייבות פג-תוקף)</span>
    </div>

    <div class="grid-2">
      <div>
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">הפקת חשבונית מס נעולה ◇ (UC-78 / AD-03)</h3>
              <div class="card-subtitle">גורם משלם יחיד (קשת XOR): <strong>${esc(tk.payerType === 'גורם_מממן' ? `${payer.name} (מממן צד ג׳)` : `${cust.name} (לקוח)`)}</strong></div>
            </div>
            ${inv ? `<span class="badge badge-green">הופקה ונעולה: <span class="ltr-val">${esc(inv.docNo)}</span></span>` : statusBadge(tk.status)}
          </div>
          <div class="card-body">
            <div class="summary-row"><span>שורות עבודה מאושרות (<code>שורת_עבודה_בכרטיס</code>):</span><strong>${fmtMoney(fin.labor)}</strong></div>
            <div class="summary-row"><span>חלפים שנופקו נטו (<code>תנועת_מלאי</code>):</span><strong>${fmtMoney(fin.parts)}</strong></div>
            <div class="summary-row"><span>מע"מ בפועל (${Math.round(state.params.vatRate * 100)}% — <code>פרמטר_מערכת</code>):</span><strong>${fmtMoney(fin.vat)}</strong></div>
            <div class="summary-row total"><span>סה"כ לחיוב (נגזר ב-UC-ABS-05):</span><span>${fmtMoney(invTotal)}</span></div>

            ${tk.payerType === 'גורם_מממן' && guar ? `
              <div class="gate-box ${guar.status === 'תקף' ? 'ok' : 'danger'}" style="margin-top:12px;">
                <div class="gate-title">📄 כתב התחייבות <span class="ltr-val">${esc(guar.id)}</span> — ${statusBadge(guar.status)}</div>
                <div>מממן: <strong>${esc(payer.name)}</strong> | תוקף עד: <strong class="ltr-val">${esc(guar.expiryDate)}</strong> | תקרת כיסוי: <strong>${fmtMoney(guar.ceiling)}</strong></div>
              </div>
            ` : ''}

            <div class="form-actions">
              <button type="button" class="btn btn-primary" id="btn-issue-invoice" ${!canBill || !!inv ? 'disabled' : ''}>
                הפק חשבונית מס ונעל לצמיתות ◇ (UC-78)
              </button>
              ${!canBill ? '<span class="perm-note">הפקת חשבונית מותרת לנציג שירות או מנהל חשבונות בלבד.</span>' : ''}
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom:0;">
          <div class="card-header">
            <h3 class="card-title">רישום תשלום פולימורפי וקבלה ◇ (UC-80 + UC-ABS-03, UC-81)</h3>
          </div>
          <div class="card-body">
            ${!inv ? `
              <div class="gate-box" style="margin-top:0;">יש להפיק תחילה חשבונית מס לכרטיס זה (או לבחור כרטיס שכבר חויב) כדי לקלוט תשלום ולהפיק קבלה.</div>
            ` : tk.payerType === 'גורם_מממן' ? `
              <div class="gate-box ok" style="margin-top:0;">
                <div class="gate-title">✓ חיוב מממן צד ג׳ (AD-03)</div>
                <div>החיוב משויך ל<strong>${esc(payer.name)}</strong> על בסיס כתב התחייבות תקף — אין צורך בגבייה בדלפק לצורך שחרור הרכב.</div>
              </div>
            ` : `
              <div class="summary-row"><span>שולם עד כה (נגזר מ-<code>תשלום</code>):</span><strong>${fmtMoney(paid)}</strong></div>
              <div class="summary-row"><span>יתרת חוב פתוחה (נגזרת):</span><strong style="color:${openBalance > 0 ? 'var(--danger)' : 'var(--success)'};">${fmtMoney(openBalance)}</strong></div>
              ${openBalance > 0 ? `
                <form id="payment-form" class="form-grid" style="margin-top:10px;">
                  <div class="form-field">
                    <label for="pmt-amount">סכום תשלום (₪)</label>
                    <input type="number" id="pmt-amount" step="0.01" min="0.01" max="${openBalance}" value="${openBalance}" required />
                  </div>
                  <div class="form-field">
                    <label for="pmt-method">אמצעי תשלום (מימושי Gen ב-UC-ABS-03)</label>
                    <select id="pmt-method">
                      <option value="כרטיס אשראי">כרטיס אשראי</option>
                      <option value="מזומן">מזומן</option>
                      <option value="העברה בנקאית">העברה בנקאית</option>
                      <option value="המחאה">המחאה</option>
                    </select>
                  </div>
                  <div class="form-field full">
                    <button type="submit" class="btn btn-success" ${!canBill ? 'disabled' : ''}>רשום תשלום והפק קבלה ממוספרת ◇ (UC-80 + UC-81)</button>
                  </div>
                </form>
              ` : `
                <div class="gate-box ok" style="margin-top:10px;">
                  <div class="gate-title">✓ החשבונית שולמה במלואה והופקה קבלה ממוספרת</div>
                  <div>ניתן לבצע כעת שחרור רכב בשער UC-34.</div>
                </div>
              `}
            `}
          </div>
        </div>
      </div>

      <div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">שער שחרור רכב כפול — סגירה סופית (UC-34 / E1 & E2)</h3>
          </div>
          <div class="card-body">
            ${tk.status === 'סגור סופית' ? `
              <div class="gate-box ok" style="margin-top:0;">
                <div class="gate-title">🚗 הרכב שוחרר והכרטיס נסגר סופית</div>
                <div>חותמת שחרור: <strong class="ltr-val">${esc(tk.releasedAt)}</strong> · תועד ב-<code>רשומת_ביקורת</code>.</div>
              </div>
            ` : `
              <form id="release-form">
                <div class="form-field" style="margin-bottom:10px;">
                  <label for="rel-receiver">שם מקבל הרכב בפועל (אימות שער E1)</label>
                  <input type="text" id="rel-receiver" value="${esc(tk.bringerName)}" required />
                  <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;">
                    מורשים מתועדים לכרטיס/רכב: <strong>${esc(authorizedReceivers.join(' | '))}</strong> (הקלד שם אחר לבדיקת חסימת E1)
                  </div>
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%;" ${!canRelease ? 'disabled' : ''}>
                  אמת הרשאות ותשלום ושחרר רכב (UC-34)
                </button>
                ${!canRelease ? '<div class="perm-note">שחרור רכב סופי מבוצע בדלפק ע"י נציג שירות בלבד (FR-SRV-12).</div>' : ''}
              </form>
              <div class="gate-box locked">
                <div class="gate-title">🛡️ בקרה כפולה לפני מסירת מפתחות (AD-03)</div>
                <div><strong>שער E1:</strong> אימות זהות המקבל מול בעל הרכב, <code>נהג_מורשה</code> פעיל או <code>שם_מביא_רכב</code>.<br><strong>שער E2:</strong> אימות תשלום מלא מול החשבונית (או <code>כתב_התחייבות</code> תקף למממן צד ג׳).</div>
              </div>
            `}
          </div>
        </div>

        <div class="card" style="margin-bottom:0;">
          <div class="card-header">
            <h3 class="card-title">כרטסת מסמכים פיננסיים נעולים (UC-79)</h3>
          </div>
          <div class="card-body">
            <div class="table-wrap">
              <table>
                <thead><tr><th>מסמך</th><th>כרטיס</th><th>משלם (XOR)</th><th>סכום</th><th>יתרה</th></tr></thead>
                <tbody>
                  ${state.invoices.map(i => {
                    const tot = computeInvoiceTotal(i);
                    const bal = +(tot - computeInvoicePaid(i.docNo)).toFixed(2);
                    return `
                      <tr>
                        <td class="nowrap"><strong class="ltr-val">${esc(i.docNo)}</strong></td>
                        <td class="nowrap"><span class="ltr-val">${esc(i.ticketId)}</span></td>
                        <td>${esc(i.payerName)}</td>
                        <td class="nowrap">${fmtMoney(tot)}</td>
                        <td class="nowrap"><span class="badge ${bal <= 0 ? 'badge-green' : 'badge-amber'}">${fmtMoney(bal)}</span></td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---------------- Screen 6: Customers, Staff, P&L & Audit Log (SCR-06) ----------------

function renderScr06() {
  const canPnL = state.role === 'manager' || state.role === 'accountant';
  const canViewAllStaff = state.role === 'manager' || state.role === 'foreman' || state.role === 'accountant';
  const canViewAudit = state.role === 'manager' || state.role === 'foreman' || state.role === 'accountant';
  const activeEmpId = ROLES[state.role].empId;

  const visibleAttendance = canViewAllStaff
    ? state.attendance
    : state.attendance.filter(a => a.empId === activeEmpId);

  const pnlRows = state.tickets.filter(t => t.id !== 'TK-2026-1039').map(t => {
    const f = computeTicketFinancials(t.id);
    const mech = getEmployee(t.mechanicId);
    const stdHrs = t.workLines.reduce((s, l) => s + l.stdHoursFrozen, 0);
    const laborCost = +(stdHrs * (mech ? mech.hourlyCost : 90)).toFixed(2);
    const grossProfit = +(f.subtotal - f.partsCost - laborCost).toFixed(2);
    return { id: t.id, status: t.status, rev: f.subtotal, partsCost: f.partsCost, laborCost, grossProfit };
  });

  return `
    <div class="tabs" role="tablist">
      <button type="button" role="tab" aria-selected="${state.scr06Tab === 'customers'}" class="tab-btn ${state.scr06Tab === 'customers' ? 'active' : ''}" data-action="scr06-tab" data-tab="customers">לקוחות, רכבים ונהגים מורשים (UC-01..13)</button>
      <button type="button" role="tab" aria-selected="${state.scr06Tab === 'staff'}" class="tab-btn ${state.scr06Tab === 'staff' ? 'active' : ''}" data-action="scr06-tab" data-tab="staff">צוות, משמרות ונוכחות (UC-67..77)</button>
      <button type="button" role="tab" aria-selected="${state.scr06Tab === 'bi'}" class="tab-btn ${state.scr06Tab === 'bi' ? 'active' : ''}" data-action="scr06-tab" data-tab="bi">רווח והפסד (P&L) ויומן ביקורת (${state.auditLog.length})</button>
    </div>

    ${state.scr06Tab === 'customers' ? `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">תיקי לקוחות (<code>לקוח_פרטי</code> / <code>לקוח_עסקי</code>) ורכבים</h3>
          </div>
          <div class="card-body">
            <div class="table-wrap">
              <table>
                <thead><tr><th>קוד</th><th>סוג</th><th>שם לקוח</th><th>ת.ז / ח.פ</th><th>טלפון</th><th>ערוץ מועדף</th><th>רכב ונהג מורשה</th></tr></thead>
                <tbody>
                  ${state.customers.map(c => {
                    const v = state.vehicles.find(x => x.ownerId === c.id);
                    const drv = v && v.drivers.filter(d => !d.end).map(d => d.name).join(', ');
                    return `
                      <tr>
                        <td class="nowrap"><strong class="ltr-val">${esc(c.id)}</strong></td>
                        <td><span class="badge ${c.type === 'עסקי' ? 'badge-purple' : 'badge-blue'}">${esc(c.type)}</span></td>
                        <td><strong>${esc(c.name)}</strong></td>
                        <td class="nowrap"><span class="ltr-val">${esc(c.idNum)}</span></td>
                        <td class="nowrap"><span class="ltr-val">${esc(c.phone)}</span></td>
                        <td class="nowrap">${esc(c.channel)}</td>
                        <td>${v ? `<strong class="ltr-val">${esc(v.plate)}</strong> (${esc(v.make)})<br><span style="font-size:11.5px;color:var(--text-muted);">נהג מורשה: ${esc(drv || 'אין')}</span>` : '—'}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">שיוך נהג מורשה לרכב (UC-11) ותזכורות (UC-06)</h3>
          </div>
          <div class="card-body">
            <form id="driver-form" class="form-grid" style="margin-bottom:14px;">
              <div class="form-field full">
                <label for="drv-plate">בחר רכב</label>
                <select id="drv-plate">
                  ${state.vehicles.map(v => `<option value="${esc(v.plate)}">${esc(v.plate)} — ${esc(v.make)} ${esc(v.model)}</option>`).join('')}
                </select>
              </div>
              <div class="form-field">
                <label for="drv-name">שם מלא נהג מורשה</label>
                <input type="text" id="drv-name" placeholder="למשל: יעל אברהמי" required />
              </div>
              <div class="form-field">
                <label for="drv-id">ת.ז נהג</label>
                <input type="text" id="drv-id" placeholder="9 ספרות" required />
              </div>
              <div class="form-field full">
                <button type="submit" class="btn btn-primary btn-sm" ${state.role !== 'rep' ? 'disabled' : ''}>שייך נהג מורשה לרכב (UC-11)</button>
                ${state.role !== 'rep' ? '<div class="perm-note">שיוך נהג מורשה מבוצע ע"י נציג שירות בלבד (FR-VEH-05).</div>' : ''}
              </div>
            </form>

            <h4 style="margin:0 0 6px;font-size:13px;">רשומות תזכורת טיפול (<code>תזכורת_טיפול</code> — UC-06)</h4>
            ${state.reminders.map(r => `
              <div class="summary-row">
                <span><strong class="ltr-val">${esc(r.plate)}</strong> (${esc(r.customer)}) · ${esc(r.channel)}</span>
                <span>${statusBadge(r.status)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    ` : state.scr06Tab === 'staff' ? `
      <div class="grid-2-eq">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">מצבת עובדים, הסמכות וזמינות (UC-67, UC-74)</h3>
          </div>
          <div class="card-body">
            ${!canViewAllStaff ? `
              <div class="gate-box danger" style="margin-top:0;">
                <div class="gate-title">🔒 צפייה במצבת עובדים מוגבלת להנהלה (FR-EMP-02)</div>
                <div>צפייה במצבת העובדים וההסמכות מותרת למנהל מוסך, מנהל עבודה ומנהל חשבונות בלבד.</div>
              </div>
            ` : `
              <div class="table-wrap">
                <table>
                  <thead><tr><th>עובד</th><th>תפקיד</th><th>הסמכות (<code>הסמכת_עובד</code>)</th><th>זמינות היום</th></tr></thead>
                  <tbody>
                    ${state.employees.map(e => `
                      <tr>
                        <td class="nowrap"><strong>${esc(e.name)}</strong></td>
                        <td class="nowrap">${esc(e.role)}</td>
                        <td>${esc(e.certs.join(', '))}</td>
                        <td class="nowrap">${e.absent ? '<span class="badge badge-red">בהיעדרות (חסום)</span>' : '<span class="badge badge-green">זמין במשמרת</span>'}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">דיווח וריכוז נוכחות (UC-75..77 — NFR-EMP-12.A)</h3>
          </div>
          <div class="card-body">
            <div class="inline-actions" style="margin-bottom:10px;">
              <button type="button" class="btn btn-success btn-sm" data-action="clock-in">דווח כניסה למשמרת (UC-75)</button>
              <button type="button" class="btn btn-warning btn-sm" data-action="clock-out">דווח יציאה ממשמרת (UC-76)</button>
            </div>
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:10px;">
              ${canViewAllStaff ? 'תצוגת הנהלה: מוצג ריכוז כלל עובדי המוסך.' : `הגבלת פרטיות (NFR-EMP-12.A): מוצגים דיווחי הנוכחות האישיים של ${esc(ROLES[state.role].empName)} בלבד.`}
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>קוד</th><th>עובד</th><th>משמרת</th><th>חותמת כניסה</th><th>חותמת יציאה</th></tr></thead>
                <tbody>
                  ${visibleAttendance.length ? visibleAttendance.map(a => `
                    <tr>
                      <td class="nowrap"><span class="ltr-val">${esc(a.id)}</span></td>
                      <td class="nowrap"><strong>${esc(a.empName)}</strong></td>
                      <td class="nowrap"><span class="ltr-val">${esc(a.shift)}</span></td>
                      <td class="nowrap"><span class="ltr-val">${esc(a.inTime)}</span></td>
                      <td class="nowrap">${a.outTime ? `<span class="ltr-val">${esc(a.outTime)}</span>` : '<span class="badge badge-blue">במשמרת (NULL)</span>'}</td>
                    </tr>
                  `).join('') : '<tr><td colspan="5">טרם נרשמה כניסה למשמרת היום עבור העובד הפעיל.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    ` : `
      <div class="grid-2-eq">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">דוח רווח והפסד ברמת כרטיס — P&L (UC-85 / NFR-FIN-08.A)</h3>
          </div>
          <div class="card-body">
            ${!canPnL ? `
              <div class="gate-box danger" style="margin-top:0;">
                <div class="gate-title">🔒 צפייה בנתוני עלות ורווחיות חסומה (NFR-FIN-08.A)</div>
                <div>דוח P&L מוגבל ל<strong>מנהל מוסך</strong> ול<strong>מנהל חשבונות</strong> בלבד. התפקיד הפעיל כעת: <strong>${esc(ROLES[state.role].label)}</strong>.</div>
              </div>
            ` : `
              <div class="table-wrap">
                <table>
                  <thead><tr><th>כרטיס</th><th>סטטוס</th><th>הכנסה</th><th>עלות חלפים</th><th>עלות עבודה</th><th>רווח גולמי</th></tr></thead>
                  <tbody>
                    ${pnlRows.map(r => `
                      <tr>
                        <td class="nowrap"><strong class="ltr-val">${esc(r.id)}</strong></td>
                        <td>${statusBadge(r.status)}</td>
                        <td class="nowrap">${fmtMoney(r.rev)}</td>
                        <td class="nowrap">${fmtMoney(r.partsCost)}</td>
                        <td class="nowrap">${fmtMoney(r.laborCost)}</td>
                        <td class="nowrap"><strong style="color:${r.grossProfit >= 0 ? 'var(--success)' : 'var(--danger)'};">${fmtMoney(r.grossProfit)}</strong></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">יומן ביקורת בלתי-ניתן לעריכה — <code>רשומת_ביקורת</code> (UC-ABS-01)</h3>
          </div>
          <div class="card-body">
            ${!canViewAudit ? `
              <div class="gate-box danger" style="margin-top:0;">
                <div class="gate-title">🔒 גישה ליומן הביקורת מוגבלת להנהלה (NFR-SYS-01)</div>
                <div>צפייה ביומן הביקורת מוגבלת ל<strong>מנהל מוסך</strong>, <strong>מנהל עבודה</strong> ו<strong>מנהל חשבונות</strong>.</div>
              </div>
            ` : `
              <div class="table-wrap">
                <table>
                  <thead><tr><th>מזהה</th><th>זמן</th><th>ישות ורשומה</th><th>פעולה ומבצע</th><th>נימוק</th></tr></thead>
                  <tbody>
                    ${state.auditLog.map(a => `
                      <tr>
                        <td class="nowrap"><strong class="ltr-val">${esc(a.id)}</strong></td>
                        <td class="nowrap"><span class="ltr-val">${esc(a.time)}</span></td>
                        <td class="nowrap"><code>${esc(a.entity)}</code><br><span class="ltr-val">${esc(a.recordId)}</span></td>
                        <td><strong>${esc(a.action)}</strong><br><span style="font-size:11.5px;color:var(--text-muted);">${esc(a.actor)}</span></td>
                        <td>${esc(a.reason)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>
      </div>
    `}
  `;
}

// ---------------- Render Pipeline & Event Delegation ----------------

function render() {
  const meta = SCREEN_META[state.screen];
  document.getElementById('page-title').textContent = meta.title;
  document.getElementById('breadcrumb').textContent = meta.breadcrumb;
  document.getElementById('role-select').value = state.role;

  document.querySelectorAll('.nav-btn').forEach(btn => {
    if (btn.dataset.screen === state.screen) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  document.getElementById('sb-preq').textContent = state.partsRequests.filter(r => r.status === 'פתוחה').length;
  document.getElementById('sb-audit').textContent = state.auditLog.length;

  // Toggleable Spec Overlay Bar (Use Cases + FR/NFR + ERD Entities + GAPs)
  const specBar = document.getElementById('spec-bar');
  const toggleBtn = document.getElementById('toggle-spec-btn');
  specBar.classList.toggle('hidden', !state.specVisible);
  toggleBtn.setAttribute('aria-pressed', String(state.specVisible));
  toggleBtn.textContent = state.specVisible ? '🧭 שכבת אפיון (UC / ERD): פעילה' : '🧭 שכבת אפיון (UC / ERD): מוסתרת';
  specBar.innerHTML = `
    <div class="spec-group"><strong>Use Cases:</strong> ${meta.ucs.map(u => `<span class="spec-pill">${esc(u)}</span>`).join('')}</div>
    <div class="spec-group"><strong>דרישות:</strong> ${meta.frs.map(f => `<span class="spec-pill fr">${esc(f)}</span>`).join('')}</div>
    <div class="spec-group"><strong>ישויות ERD:</strong> ${meta.entities.map(e => `<span class="spec-pill erd">${esc(e)}</span>`).join('')}</div>
    <div class="spec-group"><strong>פערים:</strong> ${meta.gaps.map(g => `<span class="spec-pill gap">${esc(g)}</span>`).join('')}</div>
  `;

  const root = document.getElementById('screen-root');
  if (state.screen === 'SCR-01') root.innerHTML = renderScr01();
  else if (state.screen === 'SCR-02') root.innerHTML = renderScr02();
  else if (state.screen === 'SCR-03') root.innerHTML = renderScr03();
  else if (state.screen === 'SCR-04') root.innerHTML = renderScr04();
  else if (state.screen === 'SCR-05') root.innerHTML = renderScr05();
  else if (state.screen === 'SCR-06') root.innerHTML = renderScr06();

  bindScreenForms();
}

function bindScreenForms() {
  // SCR-01 Booking Form (UC-14 + E2 Capacity Gate + E3 Override Reason Gate)
  const bkForm = document.getElementById('booking-form');
  if (bkForm) {
    bkForm.addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'rep' && state.role !== 'foreman') {
        showFeedback('error', 'חסימת הרשאה (FR-APT-01): קביעת תור מותרת לנציג שירות או מנהל עבודה בלבד.');
        return;
      }
      const plate = document.getElementById('bk-plate').value;
      const slot = document.getElementById('bk-slot').value;
      const catCode = document.getElementById('bk-cat').value;
      const reason = document.getElementById('bk-reason').value.trim();
      const cat = getCatalogItem(catCode);
      const count = state.appointments.filter(a => a.slot === slot && a.status !== 'מבוטל' && a.status !== 'לא הופיע').length;

      if (count >= state.params.baseBays) {
        if (state.role !== 'foreman') {
          showFeedback('error', `חסימת קיבולת (UC-14 / E2): משבצת ${slot} מלאה (${count}/6 עמדות בסיס). מוצעים מועדים חלופיים (12:00 / 14:00), או החלף תפקיד ל"מנהל עבודה" לאישור חריגה.`);
          return;
        }
        if (!reason) {
          showFeedback('warning', 'חסימת נימוק חובה (UC-14 / E3 — NFR-APT-01.B): אישור תור חריג מעבר לקיבולת מחייב הזנת נימוק לתיעוד ביומן הביקורת.');
          return;
        }
        const id = `APT-${501 + state.appointments.length}`;
        state.appointments.unshift({ id, date: '2026-12-24', slot, plate, catCode, durationMin: cat.stdHours * 60, intakeType: 'מתוכנן', status: 'מוזמן', override: true, reason });
        addAudit('תור', id, 'אישור תור חריג (UC-14 / E2–E3)', reason);
        showFeedback('success', `אושר תור חריג ${id} למשבצת ${slot} לרכב ${plate} ותועד ב-רשומת_ביקורת (UC-ABS-01).`);
        render();
        return;
      }

      const id = `APT-${501 + state.appointments.length}`;
      state.appointments.unshift({ id, date: '2026-12-24', slot, plate, catCode, durationMin: cat.stdHours * 60, intakeType: 'מתוכנן', status: 'מוזמן', override: false, reason: '' });
      showFeedback('success', `תור ${id} שוריין בהצלחה (UC-ABS-02) למשבצת ${slot} לרכב ${plate} (${cat.name}).`);
      render();
    });
  }

  // SCR-02 Diagnosis Save (UC-28), Dispatch (UC-27 / E1-E3) & Part Request (UC-29)
  const saveDiag = document.getElementById('btn-save-diag');
  if (saveDiag) {
    saveDiag.addEventListener('click', () => {
      const tk = state.tickets.find(t => t.id === state.selectedTicketId);
      if (state.role !== 'mechanic' || isTicketClosedOrLocked(tk)) {
        showFeedback('error', 'חסימת הרשאה (FR-SRV-06): תיעוד אבחון מותר למכונאי בלבד בכרטיס פתוח.');
        return;
      }
      tk.diagnosis = document.getElementById('diag-text').value.trim();
      showFeedback('success', `ממצאי האבחון נשמרו בכרטיס ${tk.id} (UC-28).`);
      render();
    });
  }

  const dispForm = document.getElementById('dispatch-form');
  if (dispForm) {
    dispForm.addEventListener('submit', e => {
      e.preventDefault();
      const tk = state.tickets.find(t => t.id === state.selectedTicketId);
      if (state.role !== 'foreman' || isTicketClosedOrLocked(tk)) {
        showFeedback('error', 'חסימת הרשאה (FR-SRV-05): שיבוץ עמדה ומכונאי מותר למנהל עבודה בלבד בכרטיס פתוח.');
        return;
      }
      const bayId = document.getElementById('disp-bay').value;
      const mechId = document.getElementById('disp-mech').value;
      const bay = getBay(bayId);
      const mech = getEmployee(mechId);
      const busyTicket = state.tickets.find(t => t.id !== tk.id && t.bayId === bayId && !isTicketClosedOrLocked(t));
      if (busyTicket) {
        showFeedback('error', `חסימת עמדה תפוסה (UC-27 / E1): ${bay.name} תפוסה כרגע ע"י כרטיס פעיל ${busyTicket.id}. יש לבחור עמדה פנויה.`);
        return;
      }
      if (mech.absent) {
        showFeedback('error', `חסימת היעדרות (UC-27 / E2): העובד ${mech.name} מדווח בהיעדרות (היעדרות_עובד) ואינו זמין לשיבוץ.`);
        return;
      }
      if (bay.type !== 'כללית' && !mech.certs.includes(bay.type)) {
        showFeedback('error', `חסימת הסמכה (UC-27 / E3): ל-${mech.name} אין הסמכת "${bay.type}" הנדרשת עבור ${bay.name}.`);
        return;
      }
      tk.bayId = bayId;
      tk.mechanicId = mechId;
      if (tk.status === 'נפתח') tk.status = 'בביצוע';
      addAudit('כרטיס_טיפול', tk.id, 'שיבוץ עמדה ומכונאי (UC-27)', `${bay.name} / ${mech.name}`);
      showFeedback('success', `שובצו בהצלחה ${bay.name} והמכונאי ${mech.name} לכרטיס ${tk.id}.`);
      render();
    });
  }

  const prForm = document.getElementById('part-req-form');
  if (prForm) {
    prForm.addEventListener('submit', e => {
      e.preventDefault();
      const tk = state.tickets.find(t => t.id === state.selectedTicketId);
      if ((state.role !== 'mechanic' && state.role !== 'rep') || isTicketClosedOrLocked(tk)) {
        showFeedback('error', 'חסימת הרשאה (FR-SRV-07): פתיחת דרישת חלפים מותרת למכונאי או נציג שירות בלבד בכרטיס פתוח.');
        return;
      }
      const sku = document.getElementById('pr-sku').value;
      const qty = parseInt(document.getElementById('pr-qty').value, 10) || 1;
      const id = `REQ-${802 + state.partsRequests.length}`;
      state.partsRequests.unshift({ id, ticketId: tk.id, sku, qty, requestedBy: ROLES[state.role].empName, date: nowStamp(), status: 'פתוחה' });
      showFeedback('success', `דרישת חלפים ${id} (${sku} ×${qty}) נשלחה לתור המחסן ב-SCR-04 (UC-29).`);
      render();
    });
  }

  // SCR-03 Quote Approve / Reject (UC-39 / E1-E2)
  const appQt = document.getElementById('btn-approve-quote');
  if (appQt) {
    appQt.addEventListener('click', () => {
      if (state.role !== 'rep') {
        showFeedback('error', 'חסימת הרשאה (FR-QOT-05): תיעוד אישור הצעת מחיר מותר לנציג שירות בלבד.');
        return;
      }
      const qt = state.quotes.find(q => q.id === state.selectedQuoteId);
      const tk = state.tickets.find(t => t.id === qt.ticketId);
      const cust = getCustomer(tk.customerId);
      const guar = tk.guaranteeId ? state.guarantees.find(g => g.id === tk.guaranteeId) : null;
      const payer = guar ? state.payers.find(p => p.id === guar.payerId) : null;
      const approver = document.getElementById('qt-approver').value.trim();
      const validApprovers = [cust.name, cust.contact, payer ? payer.name : null].filter(Boolean);
      if (!approver || !validApprovers.includes(approver)) {
        showFeedback('error', `חסימת סמכות מאשר (UC-39 / E1 — BR-QOT-02): "${approver || 'ריק'}" אינו בעל הרכב או הגורם המשלם המוסמך (${validApprovers.join(' / ')}).`);
        return;
      }
      qt.status = 'מאושרת';
      qt.approver = approver;
      qt.decisionAt = nowStamp();
      addAudit('הצעת_מחיר', qt.id, 'אישור ונעילת הצעת מחיר (UC-39)', `אושר ע"י ${approver}`);
      showFeedback('success', `הצעת מחיר ${qt.id} (גרסה ${qt.version}) אושרה וננעלה לצמיתות (NFR-QOT-05.A).`);
      render();
    });
  }

  const rejQt = document.getElementById('btn-reject-quote');
  if (rejQt) {
    rejQt.addEventListener('click', () => {
      if (state.role !== 'rep') {
        showFeedback('error', 'חסימת הרשאה (FR-QOT-05): תיעוד דחיית הצעת מחיר מותר לנציג שירות בלבד.');
        return;
      }
      const qt = state.quotes.find(q => q.id === state.selectedQuoteId);
      const reason = document.getElementById('qt-reject-reason').value.trim();
      if (!reason) {
        showFeedback('warning', 'חסימת נימוק דחייה (UC-39 / E2): דחיית הצעת מחיר מחייבת הזנת נימוק דחייה מתועד.');
        return;
      }
      qt.status = 'נדחתה';
      qt.decisionAt = nowStamp();
      qt.rejectReason = reason;
      addAudit('הצעת_מחיר', qt.id, 'דחיית הצעת מחיר (UC-39)', reason);
      showFeedback('info', `הצעת מחיר ${qt.id} סומנה כנדחתה ונשמרה בהיסטוריית הגרסאות.`);
      render();
    });
  }

  // SCR-05 Invoice Issuance (UC-78 + E1/E3 Gate), Payment (UC-80/81), Release (UC-34 E1/E2)
  const btnInv = document.getElementById('btn-issue-invoice');
  if (btnInv) {
    btnInv.addEventListener('click', () => {
      if (state.role !== 'rep' && state.role !== 'accountant') {
        showFeedback('error', 'חסימת הרשאה (FR-FIN-01): הפקת חשבונית מותרת לנציג שירות או מנהל חשבונות בלבד.');
        return;
      }
      const tk = state.tickets.find(t => t.id === state.selectedBillingTicketId);
      if (tk.status !== 'מוכן לחיוב') {
        showFeedback('error', `חסימת הפקת חשבונית (UC-78 / E1): כרטיס ${tk.id} נמצא בסטטוס "${tk.status}" וטרם עבר סגירה טכנית ("מוכן לחיוב") ב-SCR-02.`);
        return;
      }
      if (tk.payerType === 'גורם_מממן') {
        const guar = state.guarantees.find(g => g.id === tk.guaranteeId);
        if (!guar || guar.status !== 'תקף') {
          showFeedback('error', `חסימת מממן צד ג׳ (UC-78 / E3): כתב ההתחייבות ${tk.guaranteeId || 'חסר'} בסטטוס "${guar ? guar.status : 'לא קיים'}"! לא ניתן להפיק חשבונית למממן ללא כתב התחייבות תקף.`);
          return;
        }
      }
      const fin = computeTicketFinancials(tk.id);
      const cust = getCustomer(tk.customerId);
      const guar = tk.guaranteeId ? state.guarantees.find(g => g.id === tk.guaranteeId) : null;
      const payer = guar ? state.payers.find(p => p.id === guar.payerId) : null;
      const docNo = `INV-2026-0${512 + state.invoices.length}`;
      state.invoices.unshift({
        docNo,
        type: 'חשבונית_מס',
        ticketId: tk.id,
        payerXorType: tk.payerType,
        payerName: tk.payerType === 'גורם_מממן' ? payer.name : cust.name,
        date: '2026-12-24',
        vatRate: state.params.vatRate,
        note: ''
      });
      addAudit('מסמך_חיוב', docNo, 'הפקת חשבונית מס נעולה ◇ (UC-78)', `כרטיס ${tk.id} — סה"כ ${fmtMoneyPlain(fin.total)}`);
      showFeedback('success', `הופקה חשבונית מס ${docNo} וננעלה לצמיתות (◇ NFR-FIN-01.A) על סך ${fmtMoneyPlain(fin.total)}.`);
      render();
    });
  }

  const pmtForm = document.getElementById('payment-form');
  if (pmtForm) {
    pmtForm.addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'rep' && state.role !== 'accountant') {
        showFeedback('error', 'חסימת הרשאה (FR-FIN-03): רישום תשלום מותר לנציג שירות או מנהל חשבונות בלבד.');
        return;
      }
      const tk = state.tickets.find(t => t.id === state.selectedBillingTicketId);
      const inv = state.invoices.find(i => i.ticketId === tk.id && i.type === 'חשבונית_מס');
      const openBalance = +(computeInvoiceTotal(inv) - computeInvoicePaid(inv.docNo)).toFixed(2);
      const amount = parseFloat(document.getElementById('pmt-amount').value);
      if (!Number.isFinite(amount) || amount <= 0 || amount > openBalance) {
        showFeedback('error', `סכום תשלום לא תקין: יש להזין סכום בין ₪0.01 לבין היתרה הפתוחה (${fmtMoneyPlain(openBalance)}).`);
        return;
      }
      const method = document.getElementById('pmt-method').value;
      const pmtId = `PMT-${301 + state.payments.length}`;
      const recNo = `REC-2026-0${411 + state.receipts.length}`;
      state.payments.push({ id: pmtId, docNo: inv.docNo, amount, method, date: '2026-12-24', kind: 'תשלום', note: '' });
      state.receipts.push({ recNo, paymentId: pmtId, date: '2026-12-24' });
      showFeedback('success', `נקלט תשלום ${pmtId} (${fmtMoneyPlain(amount)} ב-${method} — UC-ABS-03) והופקה קבלה נעולה ${recNo} (UC-81).`);
      render();
    });
  }

  const relForm = document.getElementById('release-form');
  if (relForm) {
    relForm.addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'rep') {
        showFeedback('error', 'חסימת הרשאה (FR-SRV-12): שחרור רכב מבוצע בדלפק ע"י נציג שירות בלבד.');
        return;
      }
      const tk = state.tickets.find(t => t.id === state.selectedBillingTicketId);
      const cust = getCustomer(tk.customerId);
      const veh = state.vehicles.find(v => v.plate === tk.plate);
      const receiver = document.getElementById('rel-receiver').value.trim();
      const allowed = [cust.name, tk.bringerName, ...(veh ? veh.drivers.filter(d => !d.end).map(d => d.name) : [])];

      if (!allowed.includes(receiver)) {
        showFeedback('error', `חסימת זיהוי מקבל רכב (UC-34 / E1): "${receiver}" אינו רשום כבעל הרכב, נהג מורשה פעיל או מביא הרכב המתועד!`);
        return;
      }
      const inv = state.invoices.find(i => i.ticketId === tk.id && i.type === 'חשבונית_מס');
      if (!inv) {
        showFeedback('error', `חסימת שער פיננסי (UC-34 / E2): טרם הופקה חשבונית מס לכרטיס ${tk.id} — לא ניתן לשחרר רכב!`);
        return;
      }
      if (tk.payerType === 'לקוח') {
        const bal = +(computeInvoiceTotal(inv) - computeInvoicePaid(inv.docNo)).toFixed(2);
        if (bal > 0) {
          showFeedback('error', `חסימת שער פיננסי (UC-34 / E2): קיימת יתרת חוב פתוחה של ${fmtMoneyPlain(bal)} מול חשבונית ${inv.docNo}!`);
          return;
        }
      }
      tk.status = 'סגור סופית';
      tk.releasedAt = nowStamp();
      addAudit('כרטיס_טיפול', tk.id, 'שחרור רכב וסגירה סופית (UC-34)', `נמסר למקבל מורשה: ${receiver}`);
      showFeedback('success', `הרכב ${tk.plate} שוחרר בהצלחה לידי ${receiver} וכרטיס ${tk.id} עבר לסטטוס "סגור סופית" (UC-34).`);
      render();
    });
  }

  // SCR-06 Add Authorized Driver (UC-11)
  const drvForm = document.getElementById('driver-form');
  if (drvForm) {
    drvForm.addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'rep') {
        showFeedback('error', 'חסימת הרשאה (FR-VEH-05): שיוך נהג מורשה מבוצע ע"י נציג שירות בלבד.');
        return;
      }
      const plate = document.getElementById('drv-plate').value;
      const name = document.getElementById('drv-name').value.trim();
      const idNum = document.getElementById('drv-id').value.trim();
      const v = state.vehicles.find(x => x.plate === plate);
      v.drivers.push({ idNum, name, phone: '050-0000000', start: '2026-12-24', end: null });
      showFeedback('success', `הנהג המורשה ${name} (ת.ז ${idNum}) שויך לרכב ${plate} (UC-11) ומוכר כעת גם בשער השחרור ב-SCR-05.`);
      render();
    });
  }
}

// Global Click Delegation
document.addEventListener('click', e => {
  const nav = e.target.closest('.nav-btn');
  if (nav) {
    state.screen = nav.dataset.screen;
    clearFeedback();
    render();
    return;
  }

  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === 'go-screen') {
    state.screen = btn.dataset.target;
    clearFeedback();
    render();
  } else if (action === 'toggle-all-apts') {
    state.showAllAppointments = !state.showAllAppointments;
    render();
  } else if (action === 'intake-apt') {
    if (state.role !== 'rep') {
      showFeedback('error', 'חסימת הרשאה (FR-APT-07): קליטת רכב מתור מותרת לנציג שירות בלבד.');
      return;
    }
    const a = state.appointments.find(x => x.id === btn.dataset.id);
    a.status = 'נקלט';
    showFeedback('success', `רכב ${a.plate} נקלט בהצלחה מתור ${a.id} (UC-20). ניתן להמשיך לטיפול ב-SCR-02.`);
    render();
  } else if (action === 'noshow-apt') {
    if (state.role !== 'rep') {
      showFeedback('error', 'חסימת הרשאה (FR-APT-09): סימון אי-הופעה מותר לנציג שירות בלבד.');
      return;
    }
    const a = state.appointments.find(x => x.id === btn.dataset.id);
    a.status = 'לא הופיע';
    showFeedback('info', `תור ${a.id} סומן כ-"לא הופיע" (UC-22) ומשבצת הקיבולת שוחררה.`);
    render();
  } else if (action === 'select-ticket') {
    state.selectedTicketId = btn.dataset.id;
    clearFeedback();
    render();
  } else if (action === 'complete-wline') {
    const tk = state.tickets.find(t => t.id === btn.dataset.ticket);
    if (state.role !== 'mechanic' || isTicketClosedOrLocked(tk)) {
      showFeedback('error', 'חסימת הרשאה (FR-SRV-09): דיווח השלמת עבודה מותר למכונאי בלבד בכרטיס פתוח.');
      return;
    }
    const wl = tk.workLines.find(l => l.lineNo === parseInt(btn.dataset.line, 10));
    wl.status = 'הושלמה';
    showFeedback('success', `שורת עבודה #${wl.lineNo} בכרטיס ${tk.id} סומנה כהושלמה (UC-31).`);
    render();
  } else if (action === 'qc-pass' || action === 'qc-fail') {
    const tk = state.tickets.find(t => t.id === btn.dataset.id);
    if (state.role !== 'foreman' || isTicketClosedOrLocked(tk)) {
      showFeedback('error', 'חסימת הרשאה (FR-SRV-10): תיעוד בקרת איכות מותר למנהל עבודה בלבד.');
      return;
    }
    tk.qcResult = action === 'qc-pass' ? 'עבר' : 'נדרש תיקון חוזר';
    showFeedback(action === 'qc-pass' ? 'success' : 'warning', `תוצאת בקרת איכות לכרטיס ${tk.id} עודכנה ל-"${tk.qcResult}" (UC-32).`);
    render();
  } else if (action === 'tech-close') {
    const tk = state.tickets.find(t => t.id === btn.dataset.id);
    if (state.role !== 'foreman' || isTicketClosedOrLocked(tk)) {
      showFeedback('error', 'חסימת הרשאה (FR-SRV-11): סגירה טכנית מותרת למנהל עבודה בלבד.');
      return;
    }
    const hasApproved = state.quotes.some(q => q.ticketId === tk.id && q.status === 'מאושרת');
    const allWorkDone = tk.workLines.every(l => l.status === 'הושלמה');
    const hasOpenParts = state.partsRequests.some(r => r.ticketId === tk.id && r.status === 'פתוחה');
    if (tk.qcResult !== 'עבר') {
      showFeedback('error', 'שער סגירה טכנית (UC-33 / E1): לא ניתן לבצע סגירה טכנית לפני תיעוד מעבר תקין בבקרת איכות ("עבר").');
      return;
    }
    if (!hasApproved) {
      showFeedback('error', 'שער סגירה טכנית (UC-33 / E2): קיימת הצעת מחיר שטרם אושרה! אשר תחילה את הצעת המחיר ב-SCR-03.');
      return;
    }
    if (!allWorkDone || hasOpenParts) {
      showFeedback('error', 'שער סגירה טכנית (UC-33 / E3): קיימות שורות עבודה שטרם הושלמו או דרישות חלפים פתוחות לכרטיס זה!');
      return;
    }
    tk.status = 'מוכן לחיוב';
    tk.techClosedAt = nowStamp();
    addAudit('כרטיס_טיפול', tk.id, 'סגירה טכנית והודעת מוכנות (UC-33 + UC-ABS-04)', 'בקרת איכות, הצעה, עבודות וחלפים הושלמו');
    showFeedback('success', `כרטיס ${tk.id} נסגר טכנית (סטטוס "מוכן לחיוב") ונשלחה הודעת מוכנות ללקוח! ניתן לעבור ל-SCR-05 להפקת חשבונית.`);
    render();
  } else if (action === 'select-quote') {
    state.selectedQuoteId = btn.dataset.id;
    clearFeedback();
    render();
  } else if (action === 'scr04-tab') {
    state.scr04Tab = btn.dataset.tab;
    clearFeedback();
    render();
  } else if (action === 'issue-part') {
    if (state.role !== 'storekeeper') {
      showFeedback('error', 'חסימת הרשאה (FR-INV-06): ניפוק חלף מותר למחסנאי בלבד.');
      return;
    }
    const req = state.partsRequests.find(r => r.id === btn.dataset.id);
    const tk = state.tickets.find(t => t.id === req.ticketId);
    if (!tk || isTicketClosedOrLocked(tk)) {
      showFeedback('error', `חסימת כרטיס סגור (UC-45 / E1): כרטיס ${req.ticketId} אינו פתוח לניפוק חלפים.`);
      return;
    }
    const item = getInventoryItem(req.sku);
    const avail = computeStock(req.sku);
    if (avail < req.qty) {
      showFeedback('error', `חסימת חוסר מלאי (UC-45 / E3 — NFR-INV-06.A): נדרשו ${req.qty} יח׳ מ-${req.sku}, אך היתרה הזמינה היא ${avail} בלבד! נדרשת הזמנת רכש (UC-54).`);
      return;
    }
    req.status = 'נופקה';
    const movId = `MOV-${1001 + state.inventoryMovements.length}`;
    state.inventoryMovements.unshift({
      id: movId, sku: req.sku, type: 'ניפוק', qty: -req.qty,
      unitCost: item.costPrice, unitSale: item.salePrice, ticketId: req.ticketId,
      actor: ROLES[state.role].empName, time: nowStamp(), note: `ניפוק אטומי ${req.id}`
    });
    const newAvail = computeStock(req.sku);
    const lowNote = newAvail < item.minStock ? ` ⚠️ היתרה (${newAvail}) ירדה מתחת לסף המינימום (${item.minStock})!` : '';
    showFeedback('success', `נופקו ${req.qty} יח׳ מ-${req.sku} לכרטיס ${req.ticketId} (תנועה נעולה ${movId} — UC-ABS-06). יתרה זמינה חדשה: ${newAvail}.${lowNote}`);
    render();
  } else if (action === 'return-part') {
    if (state.role !== 'storekeeper') {
      showFeedback('error', 'חסימת הרשאה (FR-INV-07): החזרת חלף למלאי מותרת למחסנאי בלבד.');
      return;
    }
    const req = state.partsRequests.find(r => r.id === btn.dataset.id);
    const tk = state.tickets.find(t => t.id === req.ticketId);
    if (!tk || isTicketClosedOrLocked(tk)) {
      showFeedback('error', `חסימת החזרה (FR-INV-07): לא ניתן להחזיר חלף מכרטיס טיפול סגור (${req.ticketId}).`);
      return;
    }
    const item = getInventoryItem(req.sku);
    req.status = 'הוחזרה';
    const movId = `MOV-${1001 + state.inventoryMovements.length}`;
    state.inventoryMovements.unshift({
      id: movId, sku: req.sku, type: 'החזרה', qty: req.qty,
      unitCost: item.costPrice, unitSale: item.salePrice, ticketId: req.ticketId,
      actor: ROLES[state.role].empName, time: nowStamp(), note: `החזרת חלף ${req.id} (UC-46)`
    });
    showFeedback('info', `חלף ${req.sku} ×${req.qty} הוחזר למלאי (תנועה ${movId} — UC-46). יתרה זמינה: ${computeStock(req.sku)}.`);
    render();
  } else if (action === 'create-po') {
    if (state.role !== 'wh_mgr') {
      showFeedback('error', 'חסימת הרשאה (FR-PRC-01): יצירת טיוטת הזמנת רכש מותרת למנהל מחסן בלבד.');
      return;
    }
    const item = getInventoryItem(btn.dataset.sku);
    const poId = `PO-2026-0${91 + state.poDrafts.length}`;
    state.poDrafts.unshift({ id: poId, supplier: item.supplier, sku: item.sku, qty: Math.max(4, item.minStock * 2), unitPrice: item.costPrice, status: 'טיוטה' });
    showFeedback('success', `נוצרה טיוטת הזמנת רכש ${poId} לספק ${item.supplier} עבור ${item.sku} (UC-54).`);
    render();
  } else if (action === 'select-billing-ticket') {
    state.selectedBillingTicketId = btn.dataset.id;
    clearFeedback();
    render();
  } else if (action === 'scr06-tab') {
    state.scr06Tab = btn.dataset.tab;
    clearFeedback();
    render();
  } else if (action === 'clock-in') {
    const activeRole = ROLES[state.role];
    const existingOpen = state.attendance.find(a => a.empId === activeRole.empId && !a.outTime);
    if (existingOpen) {
      showFeedback('warning', `לעובד ${activeRole.empName} כבר קיימת משמרת פתוחה (${existingOpen.id}) — יש לדווח יציאה לפני פתיחת משמרת חדשה.`);
      return;
    }
    const id = `ATT-${901 + state.attendance.length}`;
    state.attendance.unshift({ id, empId: activeRole.empId, empName: activeRole.empName, shift: '07:30–16:30', inTime: nowStamp().split(' ')[1], outTime: null });
    showFeedback('success', `נרשמה חותמת כניסה למשמרת עבור ${activeRole.empName} (${id} — UC-75).`);
    render();
  } else if (action === 'clock-out') {
    const activeRole = ROLES[state.role];
    const open = state.attendance.find(a => a.empId === activeRole.empId && !a.outTime);
    if (!open) {
      showFeedback('warning', `אין משמרת פתוחה לסגירה עבור ${activeRole.empName}.`);
      return;
    }
    open.outTime = nowStamp().split(' ')[1];
    showFeedback('success', `נרשמה חותמת יציאה ממשמרת עבור ${open.empName} (${open.id} — UC-76).`);
    render();
  }
});

// Topbar controls
document.getElementById('role-select').addEventListener('change', e => {
  state.role = e.target.value;
  showFeedback('info', `הוחלף תפקיד פעיל ל-${ROLES[state.role].actor} — הרשאות הממשק עודכנו בהתאם ל-NFR.`);
  render();
});

document.getElementById('toggle-spec-btn').addEventListener('click', () => {
  state.specVisible = !state.specVisible;
  render();
});

document.getElementById('feedback-close').addEventListener('click', clearFeedback);

// Support URL query params for direct deep-linking & clean automated screenshots
(function initFromQuery() {
  const p = new URLSearchParams(window.location.search);
  if (p.get('screen') && SCREEN_META[p.get('screen')]) state.screen = p.get('screen');
  if (p.get('role') && ROLES[p.get('role')]) state.role = p.get('role');
  if (p.get('spec') === '0') state.specVisible = false;
  else if (p.get('spec') !== '1' && window.innerWidth <= 768) state.specVisible = false;
  if (p.get('ticket') && state.tickets.some(t => t.id === p.get('ticket'))) {
    state.selectedTicketId = p.get('ticket');
    state.selectedBillingTicketId = p.get('ticket');
  }
  if (p.get('tab')) {
    if (state.screen === 'SCR-04') state.scr04Tab = p.get('tab');
    if (state.screen === 'SCR-06') state.scr06Tab = p.get('tab');
  }
  render();
})();
