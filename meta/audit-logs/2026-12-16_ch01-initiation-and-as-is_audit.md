# דוח בקרה — פרק 1: ייזום ומצב קיים (`2026-12-16_ch01-initiation-and-as-is_audit.md`)

| שדה | ערך |
| :--- | :--- |
| **תאריך** | 2026-12-16 |
| **ענף Git** | `chapter/ch01-initiation-and-as-is` |
| **היקף הבדיקה** | [`docs/01-initiation-and-as-is.md`](../../docs/01-initiation-and-as-is.md), [`docs/README.md`](../../docs/README.md), [`ch01-process-tree.drawio`](../../diagrams/src/ch01-process-tree.drawio) (+ SVG), [`ch01-context-diagram.drawio`](../../diagrams/src/ch01-context-diagram.drawio) (+ SVG), [`traceability/matrix.md`](../../traceability/matrix.md) |
| **Rubric שנבדק** | [`_knowledge/rubrics/rubric-01-initiation.md`](../../_knowledge/rubrics/rubric-01-initiation.md) + [`glossary.md`](../../_knowledge/glossary.md) + [`skill-drawio-xml-diagrams.md`](../../_skills/skill-drawio-xml-diagrams.md) |
| **מבצע הבקרה** | סוכן Auditor עצמאי לקריאה בלבד (`Chapter 1 Independent Auditor`) + `node traceability/validate-repo.mjs` |
| **סטטוס סופי** | **PASS — מוכן לשער אישור אנושי (Human Gate)** (0 Blocker / 0 Major / 0 Minor פתוחים לאחר סבב תיקונים) |

---

## 1. סיכום ממצאי סבב הבקרה הראשוני ותיקונם

### Blocker (2 שנמצאו ➔ 2 תוקנו ונסגרו)

| מזהה | מיקום | תיאור הפער שנמצא | תיקון שבוצע | סטטוס |
| :--- | :--- | :--- | :--- | :---: |
| `B-01` | [`ch01-context-diagram.drawio`](../../diagrams/src/ch01-context-diagram.drawio), [`docs/01-initiation-and-as-is.md`](../../docs/01-initiation-and-as-is.md) | זליגת To-Be בפלטי תרשים התוכן וטבלת הייחוס (`תמונת עומס עמדות`, `תמונת הכנסות והוצאות`, `יתרות מלאי קיימות`, `דיווחי הכנסות והוצאות`) בסתירה לסעיף 1 ול-`GAP-01/03/05/06`. | עודכנו ב-`.drawio`, ב-`.svg` ובטבלת הייחוס לפלטים האמיתיים במצב הקיים בלבד (`רשימת תורים, כרטיסי טיפול פתוחים ורישומי שעות ידניים`; `יתרות מלאי רשומות (חלקיות)`; `גיליונות ריכוז חודשיים`; `ריכוז חשבוניות חודשי ומסמכי הוצאות`). | נסגר |
| `B-02` | [`ch01-process-tree.drawio`](../../diagrams/src/ch01-process-tree.drawio), [`ch01-context-diagram.drawio`](../../diagrams/src/ch01-context-diagram.drawio), [`docs/01-initiation-and-as-is.md`](../../docs/01-initiation-and-as-is.md) | זליגת To-Be ב-`d4-1` (`ניפוק חלפים לכרטיס טיפול` בסתירה ל-`GAP-03`) וסתירה במתזמן `f-in-10` (טריגר קילומטראז' שאינו אפשרי לשעון ובסתירה ל-`GAP-07`). | `d4-1` עודכן ל-`ניפוק חלפים מהמחסן`; `f-in-10` עודכן ל-`טריגר מועד טיפול תקופתי (לוח שנה / תאריך יעד)` בכל הקבצים ובוצע ייצוא מחדש. | נסגר |

### Major (4 שנמצאו ➔ 4 תוקנו ונסגרו)

| מזהה | מיקום | תיאור הפער שנמצא | תיקון שבוצע | סטטוס |
| :--- | :--- | :--- | :--- | :---: |
| `M-01` | [`ch01-process-tree.drawio`](../../diagrams/src/ch01-process-tree.drawio) | העלה `d3-3` (`ביצוע עבודות מכונאות`) תיאר עבודה פיזית שאינה בת-מחשוב, ו-`d3-4` נפתח בשם עצם. | שוכתבו לפעולות ברות-מחשוב: `תיעוד ביצוע עבודות טיפול` ו-`תיעוד בקרת איכות ושחרור רכב` ויוצא SVG מחדש. | נסגר |
| `M-02` | [`docs/01-initiation-and-as-is.md`](../../docs/01-initiation-and-as-is.md) | ב-`OBJ-2.2` הופיע ניסוח UI לקוי (`בלחיצת דרישה`) ומדידות חלשה. | שוכתב ליעד SMART עסקי ומדיד נקי מ-UI (`להפקה מיידית לפי דרישה בכיסוי של 100% מהנתונים הפיננסיים והתפעוליים`). | נסגר |
| `M-03` | [`docs/01-initiation-and-as-is.md`](../../docs/01-initiation-and-as-is.md) | סעיף 6 (תועלות עתידיות) לא קושר במפורש למזהי `GAP-01..07`. | נוספו הפניות מפורשות לכלל 7 מזהי ה-`GAP` בכלל שלוש קטגוריות התועלות (כיסוי 100%). | נסגר |
| `M-04` | [`ch01-context-diagram.drawio`](../../diagrams/src/ch01-context-diagram.drawio) | חצי התרשים חסרו עוגני `exitX`/`exitY`/`entryX`/`entryY` מפורשים (הנדרשים ב-`skill-drawio-xml-diagrams.md` למניעת קריסת קווים בפתיחה ב-Draw.io Desktop/Web). | נוספו עוגני `exitX`/`exitY`/`entryX`/`entryY` מדויקים + `perimeter=ellipsePerimeter` לכל 20 החצים, ועוּדכן `render-drawio.mjs` להטלה נקייה על היקף האליפסה. | נסגר |

### Minor (7 שנמצאו ➔ 7 תוקנו ונסגרו)
1. **`m-01` (`OBJ-1.1`):** הוסרה כפילות לשונית (`המתנה... להמתנת`) ➔ `זמן ההמתנה הממוצע של רכב על עמדת עבודה (ליפט) לאישור הצעת מחיר`.
2. **`m-02` (אחידות כתיב):** אוחד הכתיב ל-`התרעות` בכלל פרק 1.
3. **`m-03` (`d6-4`):** נוסף פסיק ב-`מעקב הכנסות, הוצאות ורווחיות`.
4. **`m-04` (`d5-3`):** הוסר שם תפקיד פנימי מעלה עץ התהליכים ➔ `מדידת הספק ותפוקות עבודה`.
5. **`m-05` (`Data In` ב-`f-in-5/6/7`):** נוסחו זרימות הקלט כחבילות מידע עקביות והוסרה כפילות `ונתוני הספק` ממנהל העבודה.
6. **`m-06` (דיוק טבלאות וקישורים):** חודד הקישור בפתיחת הפרק, הובהר `לקוח פרטי / נהג מביא רכב`, אוחד `סוג ישות` ל-`ארגון חיצוני`, עודכנה כותרת `עדיפות (1–3)`, וחודד שורש הבעיה הידני ב-`GAP-04`.
7. **`m-07` (`traceability/matrix.md`):** נוסף קישור יחסי חזרה אל [`docs/01-initiation-and-as-is.md`](../../docs/01-initiation-and-as-is.md).

---

## 2. בדיקת שלמות אוטומטית לאחר התיקונים
* הרצת `node traceability/validate-repo.mjs`: **25 קובצי Markdown ו-2 דיאגרמות Draw.io — 0 שגיאות** (0 `[[Wikilinks]]`, 0 קישורים שבורים, 0 שגיאות XML, התאמה 1:1 בין `src/` ל-`rendered/`).
* **אימות גאומטרי של `ch01-context-diagram.svg`:** כל 20 חצי הקלט והפלט אופקיים, מקבילים וללא הצטלבויות.

---

## 3. המלצת מוכנות ל-Human Gate
פרק 1 והדיאגרמות שלו נקיים מזליגות To-Be, עומדים במלואם ב-[`rubric-01-initiation.md`](../../_knowledge/rubrics/rubric-01-initiation.md), ומוכנים לסקירה ב-Obsidian וב-`git diff` ולאישור Commit/Merge ל-`main` לפני פרק 2 (SRS).
