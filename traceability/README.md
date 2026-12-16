# עקיבות ובדיקות שלמות (`traceability/`)

תיקייה זו מרכזת את מנגנוני העקביות, האימות והרינדור האוטומטיים של הפרויקט:

* **[`matrix.md`](./matrix.md)** — מטריצת העקיבות הדו-כיוונית (RTM) המקשרת בין מטרות, פערים, דרישות, Use Cases, ישויות ERD ומסכים.
* **[`render-drawio.mjs`](./render-drawio.mjs)** — סקריפט Node.js דטרמיניסטי (ללא תלויות חיצוניות) המאמת XML ומייצא דיאגרמות `.drawio` מ-`diagrams/src/` אל `.svg` נקי ב-`diagrams/rendered/`.
* **[`validate-repo.mjs`](./validate-repo.mjs)** — סקריפט בדיקת שלמות אוטומטי: אימות אפס `[[Wikilinks]]`, אפס קישורים יחסיים שבורים, תקינות XML ב-`.drawio`, והתאמה 1:1 בין `diagrams/src/` ל-`diagrams/rendered/`.

## הרצה מהירה (משורש המאגר)
```powershell
node traceability/render-drawio.mjs
node traceability/validate-repo.mjs
```
