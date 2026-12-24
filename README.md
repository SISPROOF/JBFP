# מערכת ניהול מוסך "הכוכב" (קצרין) — פרויקט סיום בניתוח מערכות מידע

> **תיק עבודות מלא מקצה לקצה (פרקים 1–5) + תהליך הנדסת `Docs-as-Code` מבוקר עם AI (`Human-in-the-Loop`).**

| פרט | ערך |
| :--- | :--- |
| **ארגון היעד** | מוסך "הכוכב" (קצרין) — מוסך שירות מורשה (6 עמדות עבודה, מחסן חלפים צמוד, כ-12 עובדים) |
| **מסגרת אקדמית** | קורס ניתוח מערכות מידע ו-AI — מכללת ג'ון ברייס (John Bryce), מרצה: **אייל שניידר**, מגיש: **אמיר סיסו** (דצמבר 2026) |
| **פורטל הדגמה חי (Web)** | **[למעבר לסביבת הדגמת הפרויקט (GitHub Pages) ↗](https://sisproof.github.io/JBFP/)** · [אב-טיפוס חי (6 מסכים) ↗](https://sisproof.github.io/JBFP/prototypes/index.html) |
| **מסמך הגשה רשמי (PDF)** | **[`submission/garage-hakochav-system-spec.pdf`](./submission/garage-hakochav-system-spec.pdf)** *(מופק אוטומטית ממסמכי המקור ע"י [`build-pdf.mjs`](./traceability/build-pdf.mjs))* |
| **היקף האפיון** | 7 פערים (`GAP`) ➔ 11 ערסלים/מארזים ➔ 87 דרישות `FR` ו-`UC` ➔ 35 ישויות `Barker ERD` ➔ 11 דיאגרמות `Draw.io/SVG` ➔ 6 מסכי `UI/UX` באב-טיפוס חי |
| **תצורת ניהול** | **Docs-as-Code** (`Antigravity` + `Obsidian` + `Git/GitHub`, הפרדת `Writer`/`Auditor`, בדיקות עקיבות אוטומטיות) |

---

## תצוגת תכלית מיידית — אב-טיפוס פונקציונלי חי וצילומי מסך

* **פורטל הדגמה אינטראקטיבי מלא (`GitHub Pages`):** [https://sisproof.github.io/JBFP/](https://sisproof.github.io/JBFP/) *(סטודיו דיאגרמות עם `Zoom & Pan` לכל 11 התרשימים + גלריית מסכים + תיעוד Docs-as-Code)* — קוד המקור ב-[`index.html`](./index.html) ו-`site/`.
* **הרצת האב-טיפוס המתפקד (`Clickable Prototype`):** [הפעלה מקוונת ↗](https://sisproof.github.io/JBFP/prototypes/index.html) או מקומית ב-[`prototypes/index.html`](./prototypes/index.html) *(אפס התקנות, עברית `RTL` מלאה, `WCAG AA`, מתג החלפת תפקידים להמחשת `Authorization`, ושכבת אפיון חיה של `UC`/`ERD`)* — תיעוד מלא ב-[`prototypes/README.md`](./prototypes/README.md) וב-[פרק 5](./docs/05-ui-ux-prototypes.md).

| `SCR-01` — יומן תורים וקליטה (`UC-14` / `AD-01`) | `SCR-02` — כרטיס טיפול, שיבוץ ואבחון (`UC-27`–`33`) |
| :---: | :---: |
| ![SCR-01 יומן תורים וקליטה](./prototypes/screenshots/scr-01-appointments-calendar.png) | ![SCR-02 כרטיס טיפול ואבחון](./prototypes/screenshots/scr-02-service-ticket-hub.png) |

| `SCR-04` — מחסן וניפוק חלפים אטומי (`UC-45` / `AD-02`) | `SCR-05` — חשבוניות `◇`, גבייה ושחרור רכב (`UC-78`, `UC-34` / `AD-03`) |
| :---: | :---: |
| ![SCR-04 מחסן וניפוק חלפים](./prototypes/screenshots/scr-04-warehouse-parts-issuance.png) | ![SCR-05 חשבוניות ושחרור רכב](./prototypes/screenshots/scr-05-billing-and-release.png) |

*לצפייה בכל 6 המסכים (כולל `SCR-03` הצעות מחיר ו-`SCR-06` לקוחות, צוות, `P&L` ויומן `Audit` חי) ראו [`docs/05-ui-ux-prototypes.md`](./docs/05-ui-ux-prototypes.md).*

---

## חלק א׳: תוצרי ניתוח המערכות (Systems Analysis Deliverables)

| פרק | כותרת ותוצרי מפתח | מסמך ראשי |
| :---: | :--- | :--- |
| **פרק 1** | **ייזום ומצב קיים (`Initiation & As-Is`):** 7 פערים (`GAP-01`–`07`), 3 מטרות ו-9 יעדי SMART, עץ תהליכים (`Process Tree`) ותרשים הקשר (`Context Diagram`) | [`docs/01-initiation-and-as-is.md`](./docs/01-initiation-and-as-is.md) |
| **פרק 2** | **מסמך חקר דרישות (`SRS`):** 11 ערסלים (`HAM-01`–`11`), 87 דרישות `FR` אטומיות, 3 `NFR-SYS` + 29 `NFR` מקומיות, 20 `BR` ו-5 החרגות `FFU` | [`docs/02-srs-requirements.md`](./docs/02-srs-requirements.md) |
| **פרק 3** | **אפיון תהליכי והתנהגותי:** 11 מארזים, 87 `Concrete UCs` + 6 `Abstract UCs`, 7 תסריטי עברית מבנית (`Gatekeeper`), 4 `UCD` (`Include+Gen` OCP) ו-3 `Activity` | [`docs/03-behavioral-use-cases.md`](./docs/03-behavioral-use-cases.md) |
| **פרק 4** | **מודל נתונים מושגי (`Barker ERD`):** 33 ישויות ליבה + 2 תתי-ישויות `Box-in-Box`, 8 חלשות (`\|`), 6 קשרי `◇`, 2 קשתות `XOR`, 11 טבלאות `Lookup`, אפס שדות נדיפים | [`docs/04-data-model-erd.md`](./docs/04-data-model-erd.md) |
| **פרק 5** | **מוקאפים פונקציונליים וזרימת מסכים (`UI/UX`):** 6 מסכי ליבה (`SCR-01`–`06`), אב-טיפוס אינטראקטיבי מלא ו-6 צילומי מסך `1440×900` | [`docs/05-ui-ux-prototypes.md`](./docs/05-ui-ux-prototypes.md) |

### קישורים ישירים למאגרים המרכזיים
* **תוכן העניינים וסטטוס הפרקים:** [`docs/README.md`](./docs/README.md)
* **מטריצת עקיבות דו-כיוונית מלאה (`GAP ➔ FR ➔ UC ➔ ERD ➔ SCR`):** [`traceability/matrix.md`](./traceability/matrix.md)
* **מאגר 11 דיאגרמות `Draw.io XML` + ייצוא `SVG`:** [`diagrams/README.md`](./diagrams/README.md) (כולל [`ch04-erd-barker.svg`](./diagrams/rendered/ch04-erd-barker.svg))
* **אב-טיפוס חי וצילומי מסך:** [`prototypes/README.md`](./prototypes/README.md) | [`prototypes/index.html`](./prototypes/index.html)

---

## חלק ב׳: מתודולוגיית Docs-as-Code והנדסת AI (Process & Governance)

הפרויקט נבנה בתהליך ייצור הנדסי מבוקר (`Human-in-the-Loop`) שמוכיח עבודה שיטתית ועקיבה עם סוכני AI:
1. **זיקוק ידע מקדים (`Distillation`):** הקמת שכבת ידע מחייבת ([`_knowledge/`](./_knowledge/README.md)) וצ'ק-ליסטים לבקרה (`Rubrics`) לצד הנחיות טכניות מודולריות ([`_skills/`](./_skills/README.md)).
2. **הפרדת `Writer Pass` / `Auditor Pass`:** כל פרק הופק בענף Git ייעודי, נבדק ע"י סוכן בקרה עצמאי מול ה-Rubric שלו, תוקן ותועד ביומן בקרה ב-`meta/audit-logs/`.
3. **אימות אוטומטי ושער אישור אנושי (`Human Gate`):** רינדור דטרמיניסטי של קובצי `.drawio` ל-SVG ([`render-drawio.mjs`](./traceability/render-drawio.mjs)), בדיקת קישורים/XML/מזהים אוטומטית ([`validate-repo.mjs`](./traceability/validate-repo.mjs)), וסקירה ידנית ב-Obsidian לפני כל Merge ל-`main`.

* **חוקת העבודה של הסוכן:** [`AGENTS.md`](./AGENTS.md)
* **ארכיטקטורת תהליך העבודה ושערי הבקרה:** [`meta/workflow-architecture.md`](./meta/workflow-architecture.md)
* **שכבת הידע ו-Rubrics:** [`_knowledge/README.md`](./_knowledge/README.md) | **ספריית Skills:** [`_skills/README.md`](./_skills/README.md)
* **יומני הבקרה (`meta/audit-logs/`):** [שלב 1](./meta/audit-logs/2026-12-16_phase-1-distillation_audit.md) | [פרק 1](./meta/audit-logs/2026-12-16_ch01-initiation-and-as-is_audit.md) | [פרק 2](./meta/audit-logs/2026-12-16_ch02-srs-requirements_audit.md) | [פרק 3](./meta/audit-logs/2026-12-16_ch03-behavioral-use-cases_audit.md) | [פרק 4](./meta/audit-logs/2026-12-24_ch04-data-model-erd_audit.md) | [פרק 5](./meta/audit-logs/2026-12-24_ch05-ui-ux-prototypes_audit.md)

---

## מפת מבנה המאגר

```text
.
├── AGENTS.md                      # חוקת הסוכן וכללי העבודה המחייבים
├── README.md                      # עמוד השער הראשי ותצוגת התכלית
├── index.html                     # פורטל הדגמה אינטראקטיבי ל-GitHub Pages
├── site/                          # עיצוב ולוגיקת Zoom & Pan של פורטל הפרויקט
├── submission/                    # מסמך ההגשה הנקי ב-PDF (מופק אוטומטית)
├── _knowledge/                    # שכבת הידע המזוקק, מילון מונחים ו-rubrics/
├── _skills/                       # הנחיות טכניות מודולריות לייצור תוצרים
├── docs/                          # 5 פרקי האפיון הרשמיים (01..05) — ללא שינוי
├── diagrams/                      # 11 דיאגרמות: src/ (Draw.io XML) ↔ rendered/ (SVG)
├── traceability/                  # מטריצת עקיבות, render-drawio.mjs, build-pdf.mjs ו-validate-repo.mjs
├── prototypes/                    # אב-טיפוס אינטראקטיבי (index.html/styles.css/app.js) + screenshots/
└── meta/                          # תיעוד המתודולוגיה ודוחות הבקרה (audit-logs/)
```
