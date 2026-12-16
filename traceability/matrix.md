# מטריצת עקיבות (`traceability/matrix.md`)

מטריצה זו מרכזת את העקיבות הדו-כיוונית של פרויקט **מוסך "הכוכב"** ומתעדכנת באופן הדרגתי עם נעילת כל פרק:
`GOAL / OBJ` ➔ `GAP` ➔ `HAM` ➔ `FR / NFR` ➔ `UC / AD` ➔ `Entity (ERD)` ➔ `Screen (SCR)`.

---

## מיפוי פרקים 1–2 ([פרק 1: ייזום ומצב קיים](../docs/01-initiation-and-as-is.md) ➔ [פרק 2: SRS](../docs/02-srs-requirements.md))

| פער (`GAP`) | עדיפות | מטרה (`GOAL`) | יעדים (`OBJ`) | ערסלים (`HAM`) | דרישות פונקציונליות (`FR`) | דרישות מפתח (`NFR`) | תרחישים (`UC/AD`) | ישויות (`ERD`) | מסכים (`SCR`) | סטטוס |
| :---: | :---: | :---: | :--- | :---: | :--- | :--- | :--- | :--- | :---: | :---: |
| `GAP-01` | 1 | `GOAL-1` | `OBJ-1.3` | `HAM-03`, `HAM-04`, `HAM-09`, `HAM-10` | `FR-APT-01`–`09`, `FR-SRV-05`, `FR-CAT-01`, `FR-CAT-02`, `FR-EMP-05`–`09` | `NFR-APT-01.A`, `NFR-APT-01.B`, `NFR-APT-02.A`, `NFR-APT-04.A`, `NFR-APT-05.A` *(+ `NFR-SYS-01/02`)* | *(פרק 3)* | *(פרק 4)* | *(פרק 5)* | פרק 2 נעול |
| `GAP-02` | 1 | `GOAL-1`, `GOAL-3` | `OBJ-1.1`, `OBJ-3.1` | `HAM-04`, `HAM-05` | `FR-SRV-01`–`06`, `FR-SRV-09`–`12`, `FR-QOT-01`–`05` | `NFR-SRV-06.A`, `NFR-SRV-11.A`, `NFR-QOT-05.A` *(+ `NFR-SYS-01/03`)* | *(פרק 3)* | *(פרק 4)* | *(פרק 5)* | פרק 2 נעול |
| `GAP-03` | 1 | `GOAL-1` | `OBJ-1.2` | `HAM-04`, `HAM-06`, `HAM-07`, `HAM-08` | `FR-SRV-02`, `FR-SRV-07`, `FR-SRV-08`, `FR-INV-01`–`10`, `FR-SUP-01`–`04`, `FR-PRC-01`–`08` | `NFR-INV-01.A`, `NFR-INV-06.A`, `NFR-INV-08.A`, `NFR-INV-09.A`, `NFR-SUP-01.A`, `NFR-PRC-08.A` *(+ `NFR-SYS-01`)* | *(פרק 3)* | *(פרק 4)* | *(פרק 5)* | פרק 2 נעול |
| `GAP-04` | 1 | `GOAL-2`, `GOAL-3` | `OBJ-2.1`, `OBJ-3.3` | `HAM-01`, `HAM-02`, `HAM-04`, `HAM-05`, `HAM-11` | `FR-CUS-01`–`05`, `FR-VEH-01`–`07`, `FR-SRV-01`, `FR-SRV-03`, `FR-SRV-12`, `FR-QOT-01`, `FR-QOT-02`, `FR-QOT-05`, `FR-FIN-01`–`07`, `FR-FIN-09` | `NFR-CUS-01.A`, `NFR-CUS-04.A`, `NFR-VEH-01.A`, `NFR-SRV-12.A`, `NFR-FIN-01.A`, `NFR-FIN-04.A`, `NFR-FIN-05.A`, `NFR-FIN-06.A` *(+ `NFR-SYS-01/03`)* | *(פרק 3)* | *(פרק 4)* | *(פרק 5)* | פרק 2 נעול |
| `GAP-05` | 2 | `GOAL-2` | `OBJ-2.2`, `OBJ-2.3` | `HAM-10` | `FR-EMP-01`–`12` | `NFR-EMP-12.A` *(+ `NFR-SYS-01`)* | *(פרק 3)* | *(פרק 4)* | *(פרק 5)* | פרק 2 נעול |
| `GAP-06` | 2 | `GOAL-2` | `OBJ-2.2` | `HAM-06`, `HAM-08`, `HAM-09`, `HAM-11` | `FR-INV-03`, `FR-INV-08`, `FR-INV-09`, `FR-INV-10`, `FR-PRC-06`, `FR-PRC-08`, `FR-CAT-01`–`04`, `FR-FIN-01`, `FR-FIN-02`, `FR-FIN-08`, `FR-FIN-10` | `NFR-INV-08.A`, `NFR-INV-09.A`, `NFR-INV-10.A`, `NFR-PRC-06.A`, `NFR-PRC-08.A`, `NFR-CAT-03.A`, `NFR-FIN-01.B`, `NFR-FIN-08.A` *(+ `NFR-SYS-01`)* | *(פרק 3)* | *(פרק 4)* | *(פרק 5)* | פרק 2 נעול |
| `GAP-07` | 3 | `GOAL-3` | `OBJ-3.2` | `HAM-01`, `HAM-02` | `FR-CUS-02`, `FR-CUS-06`, `FR-VEH-02` | `NFR-CUS-06.A` *(+ `NFR-SYS-03`)* | *(פרק 3)* | *(פרק 4)* | *(פרק 5)* | פרק 2 נעול |

---

## בדיקת כיסוי מצטברת (פרקים 1–2)
* **פערים (`GAP`):** 7/7 (`GAP-01`–`GAP-07`) — 100% מכוסים ע"י `GOAL`/`OBJ` וע"י דרישות `FR`/`NFR` (תוך תיעוד מפורש של 5 החרגות `FFU`: ציי רכב, פיצול חיוב בין מממנים, ספירת מלאי, הספק ותמריצי שכר, ורישום חשבוניות ספקים והוצאות כלליות).
* **מטרות ויעדים:** 3 מטרות (`GOAL-1`–`GOAL-3`), 9 יעדי SMART (`OBJ-1.1`–`OBJ-3.3`).
* **ערסלים ודרישות (`SRS`):** 11 ערסלים (`HAM-01`–`HAM-11`), 87 דרישות `FR` (`46 פעולות ליבה CRUD` + `41 דרישות תהליכיות ודוחות`), 3 דרישות `NFR` רוחביות (`NFR-SYS-01`–`03`) + 29 דרישות `NFR` נקודתיות, 20 חוקים עסקיים (`BR`).
* **דיאגרמות פעילות:**
  * [`ch01-process-tree.drawio`](../diagrams/src/ch01-process-tree.drawio) ↔ [`ch01-process-tree.svg`](../diagrams/rendered/ch01-process-tree.svg) *(מעודכן ל-7 עולמות תוכן ו-28 עלים חישוביים)*
  * [`ch01-context-diagram.drawio`](../diagrams/src/ch01-context-diagram.drawio) ↔ [`ch01-context-diagram.svg`](../diagrams/rendered/ch01-context-diagram.svg)
