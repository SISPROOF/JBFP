# Skill 03 — הנדסת דיאגרמות ב-Draw.io XML וייצוא (`skill-drawio-xml-diagrams.md`)

מדריך טכני מחייב ליצירה, תחזוקה וייצוא של כלל הדיאגרמות במאגר בפורמט **Draw.io XML (`.drawio`)** בתיקיית `diagrams/src/`, לצד ייצוא ויזואלי נקי (SVG/PNG) בתיקיית `diagrams/rendered/`.

---

## 1. חוקי XML קשיחים (מניעת קבצים פגומים)
1. **איסור מוחלט על `--` בתוך תגיות הערה `<!-- ... -->`:** ב-XML, הרצף `--` (כולל חצים כמו `---<` או `-->`) בתוך הערה שובר את הקובץ! יש להשתמש במקף ארוך (`—`) או להימנע מהערות המכילות מקפים כפולים.
2. **קידוד ו-Escaping תקני:** קידוד `UTF-8`, ובתוך ערכי `value="..."` יש לקודד תמיד `&` ל-`&amp;`, `<` ל-`&lt;`, `>` ל-`&gt;`, `"` ל-`&quot;`, וירידת שורה ל-`&#xa;` (או `<br>` כאשר `html=1`).
3. **מזהים ייחודיים:** כל `mxCell` מקבל `id` ייחודי (שמור תמיד את תאי השורש `id="0"` ו-`id="1" parent="0"`).
4. **תמיכת עברית ו-`RTL`:** להוסיף ל-style של תיבות טקסט עבריות: `html=1;whiteSpace=wrap;fontFamily=Arial;fontSize=12;` ובעת צורך לעטוף טקסט מעורב (עברית + אנגלית/קודים) בתגית `&lt;div dir=&quot;rtl&quot;&gt;...&lt;/div&gt;`.
5. **יישור קואורדינטות (`X` ו-`Y`) ומניעת קווים מסולסלים:**
   * לעבוד על רשת קבועה (`gridSize="10"`, קואורדינטות במכפלות של 10/20).
   * ליישר מרכזי תיבות מחוברות על אותו `X` או `Y` ולהשתמש ב-`exitX`/`exitY` ו-`entryX`/`entryY` מפורשים כדי למנוע "מדרגות" וחפיפות בקווים אורתוגונליים (`edgeStyle=orthogonalEdgeStyle;rounded=0;`).
   * לוודא רוחב וגובה נדיבים מספיק לטקסט עברי כדי למנוע חיתוך או גלישת טקסט על קווים.

---

## 2. מבנה שלד תקני לקובץ `.drawio`

```xml
<mxfile host="app.diagrams.net" agent="Docs-as-Code" version="24.7.0">
  <diagram id="diagram-id" name="Diagram Title">
    <mxGraphModel dx="1420" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1600" pageHeight="1000" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
        <!-- תאים וקשתות כאן ללא מקפים כפולים -->
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
```

---

## 3. תבניות סגנון (`style`) לפי סוג דיאגרמה בקורס

### א. עץ תהליכים (`ch01-process-tree.drawio`)
* **פריסה:** היררכיה אנכית נקייה מלמעלה למטה (שורש ➔ 4–7 עולמות תוכן ➔ תתי-תהליכים, עד 3 רמות בלבד).
* **קופסאות:** `rounded=1;whiteSpace=wrap;html=1;fontFamily=Arial;` עם הבדלת צבעים עדינה בין רמה 1 (שורש), רמה 2 (עולמות תוכן) ורמה 3 (תהליכים).
* **קווים (חובה — ללא ראשי חץ!):** `edgeStyle=orthogonalEdgeStyle;rounded=0;endArrow=none;startArrow=none;strokeWidth=1.5;`
* **איסור:** אין קווים אופקיים בין תתי-תהליכים אחים, אין שמות שחקנים ואין הערות חשיבה.

### ב. תרשים תוכן סימטרי (`ch01-context-diagram.drawio`)
* **מרכז:** מערכת יחידה כאליפסה גדולה (`ellipse;whiteSpace=wrap;html=1;fontStyle=1;fontSize=15;`).
* **ישויות חיצוניות:** מלבנים חדים (`rounded=0;whiteSpace=wrap;html=1;fontStyle=1;`).
  * ישויות דו-כיווניות: מופיעות משני הצדדים — צד ימין (קלטים אל המערכת) וצד שמאל (פלטים מהמערכת) עם חצים אופקיים מקבילים ונקיים.
  * ישויות חד-כיווניות: מופיעות **רק בצד הרלוונטי להן** (קלט בלבד או פלט בלבד).
* **חצים:** `edgeStyle=orthogonalEdgeStyle;rounded=0;endArrow=classic;html=1;labelBackgroundColor=#ffffff;`

### ג. מארזים (`ch03-packages.drawio`) ו-Use Case Diagram (`ch03-ucd-*.drawio`)
* **גבול מערכת:** מלבן מסגרת (`rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;fontStyle=1;fillColor=none;strokeWidth=2;`).
* **מארז (Package):** `shape=folder;fontStyle=1;tabWidth=100;tabHeight=24;tabPosition=left;html=1;whiteSpace=wrap;fillColor=#fde68a;strokeColor=#b45309;` — מוצגים כתיקיות צהובות עצמאיות בתוך גבול המערכת, **ללא חיצים מקשרים** ביניהן.
* **שחקן (Actor):** `shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;` (מחוץ למסגרת המערכת).
* **Use Case ממשי:** `ellipse;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;`
* **Use Case אבסטרקטי:** `ellipse;whiteSpace=wrap;html=1;fontStyle=2;fillColor=#f5f5f5;strokeColor=#666666;dashed=1;` + סטראוטיפ **`&lt;&lt;abstract&gt;&gt;`** בראש האליפסה (מעל המזהה והשם — נטוי + מסגרת מקווקוות + סטראוטיפ מפורש להבחנה חזותית מיידית גם בעברית).
* **קשרים:**
  * `Association`: `endArrow=none;startArrow=none;html=1;` (קו רציף **ללא חץ**!).
  * `<<include>>` / `<<extend>>`: `dashed=1;endArrow=open;endSize=10;html=1;labelBackgroundColor=#ffffff;` (עם תווית `&lt;&lt;include&gt;&gt;` או `&lt;&lt;extend&gt;&gt;`).
  * `Generalization`: `endArrow=block;endFill=0;endSize=12;html=1;` (חץ רציף עם משולש חלול מהבן לאב).

### ד. תרשים פעילות (`ch03-activity-*.drawio`)
* **Swimlanes:** `swimlane;startSize=32;horizontal=1;html=1;whiteSpace=wrap;fontStyle=1;` (עמודה לכל שחקן + עמודת `מערכת`).
* **Initial / Final:**
  * התחלה: `ellipse;fillColor=#000000;strokeColor=#000000;` (`20x20`, תמיד במסלול השחקן).
  * סיום: `ellipse;shape=doubleEllipse;fillColor=#000000;strokeColor=#000000;strokeWidth=2;` (`24x24`, תמיד במסלול השחקן).
* **Action (עד 5 מילים):** `rounded=1;arcSize=20;whiteSpace=wrap;html=1;`
* **Decision (מעוין — טקסט מעל המעוין בלבד!):**
  * `rhombus;whiteSpace=wrap;html=1;verticalLabelPosition=top;verticalAlign=bottom;labelBackgroundColor=#ffffff;` (`40x40`, תנאי מעל המעוין, `[כן]`/`[לא]` על החצים היוצאים).
* **Fork / Join:** מלבן שחור צר (`rounded=0;fillColor=#000000;strokeColor=#000000;`, גובה `6`).

### ה. מודל נתונים Barker ERD (`ch04-erd-barker.drawio`)
* **תיבת ישות (Entity):** מלבן עם כותרת ושורת מאפיינים (`#` מזהה ייחודי, `*` חובה, `o` או ללא סימון — אופציונלי `NULL`, כאשר `o` משמש כקידומת מאפיין בלבד ולא על קווים; ללא טיפוסי נתונים של SQL!):
  * `swimlane;fontStyle=1;align=center;verticalAlign=top;childLayout=stackLayout;horizontal=1;startSize=28;horizontalStack=0;resizeParent=1;resizeLast=0;collapsible=0;marginBottom=0;rounded=1;arcSize=8;html=1;`
* **קווי Barker מחייבים (איסור `=`, איסור `o`, איסור `1:0..*`):**
  * **חובה-חובה (`1:N`):** קו רציף עם `startArrow=none;endArrow=ERmany;endSize=10;`.
  * **רשות בצד אחד וחובה בצד שני (Barker Half-Dashed / Half-Solid):** מממשים באמצעות שני מקטעים מחוברים בנקודת אמצע (`waypoint` משותף) — חצי מקווקו (`dashed=1;endArrow=none;`) מצד הרשות, וחצי רציף (`dashed=0;endArrow=ERmany;`) מצד החובה/הרבים.
  * **ישות חלשה (`Weak Entity`):** הוספת קו חיזוק אנכי קצר (`|`) החוצה את רגל העורב (באמצעות מקטע קו קצר אנכי או `endArrow=ERoneToMany` רק אם אינו מוסיף `=` — לדיוק Barker מלא עדיף `ERmany` + סימון קו חיזוק `|` מפורש לצד רגל העורב).
  * **Non-Transferable (`◇`) — במשורה בלבד:** מעוין חלול קטן (`rhombus;fillColor=#ffffff;strokeColor=#000000;`, `12x12`) המונח על הקו בצד הרלוונטי.
  * **Supertype / Subtype:** תיבות תת-ישות מוכלות (Box-in-Box) בתוך ישות-העל.
  * **Arc (`XOR`):** קשת חוצה (`curved=1;endArrow=none;`) מעל הקשרים הבלעדיים.
* **אזור חובה בתחתית ה-ERD:** 3 מסגרות נקיות בתחתית הקנבס:
  1. **מקרא סימוני Barker** (רשות/חובה, רגל עורב, קו חיזוק `|` לישות חלשה, `◇` Non-Transferable, `#`/`*`).
  2. **רשימת הנחות עבודה**.
  3. **רשימת שאלות עסקיות פתוחות**.

---

## 4. אימות XML וייצוא ל-`diagrams/rendered/`
1. לאחר כתיבת כל קובץ `.drawio`, מריצים בדיקת תקינות XML (וידוא פרסור תקין, 0 מקפים כפולים `--` בהערות, 0 קישורים יתומים).
2. מייצאים תמונת תצוגה נקייה (`SVG` מועדף לחדות, או `PNG` ברזולוציה גבוהה) אל `diagrams/rendered/<same-basename>.svg` (באמצעות Draw.io CLI / ייצוא מבוקר, ובדיקה חזותית שלה דרך `read_file` כדי לוודא אפס חפיפות טקסט או קווים חתוכים!).
3. מטמיעים במסמכי ה-Markdown בקישור יחסי בלבד:
   ```markdown
   ![תיאור הדיאגרמה](../diagrams/rendered/ch01-process-tree.svg)
   *קובץ מקור עריך: [`ch01-process-tree.drawio`](../diagrams/src/ch01-process-tree.drawio)*
   ```
