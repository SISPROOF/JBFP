# פרויקט סיום — ניתוח מערכות מידע (ג'ון ברייס)

> **סטטוס נוכחי:** שלב 0 — הקמת תשתית Docs-as-Code (שלד נקי לפני קליטת חומרי הקורס ותחילת האפיון).

| פרט | ערך |
| :--- | :--- |
| **מסגרת** | קורס ניתוח מערכות מידע — מכללת ג'ון ברייס (John Bryce) |
| **מרצה** | אייל שניידר |
| **תצורת ניהול** | Docs-as-Code (Antigravity + Obsidian + Git/GitHub) |
| **מצב תכולה עסקית** | טרם הוזנה (תיווצר החל משלב 1–2 לאחר קליטת חומרי המקור) |

---

## מטרת הפרויקט הכפולה

1. **תיק עבודות מקצועי בניתוח מערכות מידע:** מערך מסמכי אפיון, דיאגרמות, מודלי נתונים, מטריצת עקיבות ומוקאפים העומדים במתודולוגיה ובסטנדרטים של הקורס.
2. **הוכחת יכולת הנדסית בעבודה מבוקרת עם AI:** תיעוד מלא של תהליך ייצור חצי-אוטומטי ומודולרי (Human-in-the-Loop), הכולל הפרדת Writer/Auditor, בקרות איכות מול Rubrics, וניהול גרסאות מוקפד.

---

## חלק א׳: תוצרי ניתוח המערכות (Systems Analysis Deliverables)

> פרקי המערכת יתמלאו בהדרגה החל משלב 2, לאחר זיקוק מתודולוגיית הקורס.

* **פרקי האפיון הרשמיים:** [`docs/README.md`](./docs/README.md)
* **מאגר הדיאגרמות (Draw.io XML + ייצוא נקי):** [`diagrams/README.md`](./diagrams/README.md)
* **מטריצת עקיבות ובדיקות שלמות:** [`traceability/README.md`](./traceability/README.md)
* **מוקאפים אינטראקטיביים וצילומי מסך (בקורלציה ל-Use Cases):** [`prototypes/README.md`](./prototypes/README.md)

---

## חלק ב׳: מתודולוגיית Docs-as-Code והנדסת AI (Process & Governance)

* **חוקת העבודה של הסוכן:** [`AGENTS.md`](./AGENTS.md)
* **ארכיטקטורת תהליך העבודה ושערי הבקרה:** [`meta/workflow-architecture.md`](./meta/workflow-architecture.md)
* **שכבת הידע המזוקק ו-Rubrics לבקרה:** [`_knowledge/README.md`](./_knowledge/README.md)
* **ספריית הנחיות טכניות (`_skills/`):** [`_skills/README.md`](./_skills/README.md)
* **צ'ק-ליסט קליטת חומרי המקור:** [`_raw/INTAKE.md`](./_raw/INTAKE.md)
* **יומני בקרה (Auditor Pass):** תיקיית `meta/audit-logs/`

---

## מפת מבנה המאגר

```text
.
├── AGENTS.md                      # חוקת הסוכן וכללי העבודה המחייבים
├── README.md                      # עמוד השער של המאגר
├── .gitignore                     # החרגת קובצי מצב מקומיים (Obsidian, OS, כלי פיתוח)
├── _raw/                          # חומרי מקור מקומיים לקריאה בלבד (מוחרג מ-Git למעט INTAKE.md)
│   └── INTAKE.md                  # צ'ק-ליסט קליטת חומרים לשלב 1
├── _knowledge/                    # ידע מזוקק: מילון מונחים, עקרונות ו-rubrics/
├── _skills/                       # הנחיות טכניות מודולריות לייצור תוצרים
├── docs/                          # פרקי האפיון הרשמיים
├── diagrams/                      # דיאגרמות: src/ (Draw.io XML) ו-rendered/ (SVG/PNG)
├── traceability/                  # מטריצת עקיבות וסקריפטי בדיקת שלמות
├── prototypes/                    # מוקאפים אינטראקטיביים + screenshots/ לשער הראשי
└── meta/                          # תיעוד השיטה ודוחות הבקרה (audit-logs/)
```
