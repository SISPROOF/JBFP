# אב-טיפוס פונקציונלי אינטראקטיבי (`prototypes/`) — מוסך "הכוכב"

תיקייה זו מכילה את האב-טיפוס הפונקציונלי החי (Zero-Build HTML/CSS/JS) וצילומי המסך המלאים של 6 מסכי הליבה (`SCR-01`–`SCR-06`) של מערכת ניהול מוסך **"הכוכב"** (קצרין), בקורלציה 1:1 ל-[פרק 3 (Use Cases)](../docs/03-behavioral-use-cases.md), [פרק 4 (Barker ERD)](../docs/04-data-model-erd.md) ו-[פרק 5 (אפיון מסכים ו-UI/UX)](../docs/05-ui-ux-prototypes.md).

## הפעלת האב-טיפוס
* **פתיחה מקומית מיידית:** פתח ישירות בדפדפן את [`index.html`](./index.html) (ללא התקנות, ללא Build וללא תלות בשרתים חיצוניים).
* **תכונות תצוגת תכלית מובנות:**
  1. **זרימה חיה משותפת בין 6 מסכים (`Clickable Flow`):** פתיחת דרישת חלפים ב-`SCR-02` מופיעה מיד בתור המחסן ב-`SCR-04`; ניפוק חלף ב-`SCR-04` גורע יתרה ומעדכן את סכום החשבונית ב-`SCR-05`; אישור הצעת מחיר ב-`SCR-03` משחרר סגירה טכנית ב-`SCR-02`; וכל פעולה רגישה מתועדת בזמן אמת ביומן הביקורת (`רשומת_ביקורת`) ב-`SCR-06`.
  2. **מתג תפקידים (`Authorization Switcher`):** מעבר חי בין 7 תפקידי המוסך (`נציג שירות`, `מנהל עבודה`, `מכונאי`, `מחסנאי`, `מנהל מחסן`, `מנהל חשבונות`, `מנהל מוסך`) להמחשת בקרת הרשאות ושערי חריגים (`UC-14/E2-E3`, `UC-27/E1-E3`, `UC-33/E1-E3`, `UC-39/E1-E2`, `UC-45/E1/E3`, `UC-78/E1/E3`, `UC-34/E1-E2`).
  3. **שכבת אפיון חיה (`Toggleable Spec Overlay`):** כפתור בראש הממשק המציג או מסתיר את מיפוי ה-`UC`, ישויות ה-ERD וה-`GAP` עבור כל מסך.

## מפת המסכים וצילומי המסך (`prototypes/screenshots/`)
| מזהה מסך | כותרת המסך | צילום מסך (`1440×900`) |
| :---: | :--- | :--- |
| `SCR-01` | יומן תורים וקליטת רכבים | [`scr-01-appointments-calendar.png`](./screenshots/scr-01-appointments-calendar.png) |
| `SCR-02` | כרטיס טיפול, שיבוץ ואבחון | [`scr-02-service-ticket-hub.png`](./screenshots/scr-02-service-ticket-hub.png) |
| `SCR-03` | הצעות מחיר ואישור לקוח | [`scr-03-quotes-and-approval.png`](./screenshots/scr-03-quotes-and-approval.png) |
| `SCR-04` | מחסן, דרישות חלפים וניפוק | [`scr-04-warehouse-parts-issuance.png`](./screenshots/scr-04-warehouse-parts-issuance.png) |
| `SCR-05` | חשבוניות, גבייה ושחרור רכב | [`scr-05-billing-and-release.png`](./screenshots/scr-05-billing-and-release.png) |
| `SCR-06` | לקוחות, רכבים, צוות וניהול (`BI`) | [`scr-06-customers-fleet-and-bi.png`](./screenshots/scr-06-customers-fleet-and-bi.png) |
