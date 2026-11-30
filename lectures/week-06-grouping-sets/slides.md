---
theme: tud-db
title: "Week 6: Grouping Sets"
layout: cover
---

# Week 6:<br>Grouping Sets

Data Management Lab, Winter Semester 2026/27

<SlidesQr class="cover-qr" />

---
layout: default
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'
import { FADED } from './tints'

// The running example of the week: GDP per continent, country and sector, in
// billions
const eo = [
  [1, 'Europe', 'Germany', 'Manufacturing', 680], [2, 'Europe', 'Germany', 'Services', 1450],
  [3, 'Europe', 'France', 'Manufacturing', 410], [4, 'Europe', 'France', 'Services', 1120],
  [5, 'Asia', 'Japan', 'Manufacturing', 890], [6, 'Asia', 'Japan', 'Services', 2100],
  [7, 'Asia', 'India', 'Manufacturing', 560], [8, 'Asia', 'India', 'Services', 1340],
]

const tl = useTl()
onMounted(() => {
  // The goal's items appear one per click. Each level groups by fewer
  // columns: the columns it no longer groups by (continent, country,
  // sector: columns 2 to 4) fade in the table.
  const cols = (from: number) => [2, 3, 4].filter(c => c >= from).map(c => `.eo .c${c}`).join(', ')
  tl.step()
  for (let i = 0; i < 4; i++) {
    tl.fadeIn(`.goals ol > li:nth-child(${i + 1})`)
    if (i > 0) tl.to(cols(5 - i), { opacity: FADED, duration: 0.4 }, '<')
    tl.step()
  }
  // click 5: the naïve approach
  tl.fadeIn('.naive').step()
})
</script>

# Motivation

<div class="aside">
<DbTable class="eo" caption="economic_output" :head="['id', 'continent', 'country', 'sector', 'gdp']" :rows="eo" />
<p class="table-footer">Tab. 1: Economic output by continent, country and<br>sector (gdp in billions)</p>
</div>

## General

<div class="goals">

- Goal: produce a report showing
  1. Total GDP by continent + country + sector
  2. Total GDP by continent + country
  3. Total GDP by continent
  4. Grand total across everything

</div>

<div class="naive">

## Naïve Approach

- Create a query for each information need
- Use `{sql} UNION ALL` to combine everything into a single table (i.e. the report)

</div>

---
layout: two-cols-header
columns: 55fr 45fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useSlide, useTl } from 'slidev-addon-gsap'
import { FADED, lines } from './tints'

// The report the four queries produce together (checked in PostgreSQL 16,
// on the table of the slide "Motivation"); the rows of the first query are
// abbreviated. Row i is shown at the click of its query.
const out = [
  ['Europe', 'Germany', 'Manufacturing', 680], ['…', '…', '…', '…'], ['Asia', 'India', 'Services', 1340],
  ['Europe', 'Germany', null, 2130], ['Europe', 'France', null, 1530], ['Asia', 'Japan', null, 2990], ['Asia', 'India', null, 1900],
  ['Europe', null, null, 3660], ['Asia', null, null, 4890],
  [null, null, null, 8550],
]
const parts = [[1, 2, 3], [4, 5, 6, 7], [8, 9], [10]]
const rows = (g: number[]) => g.map(r => `.out .r${r}`).join(', ')

const tl = useTl()
const slide = useSlide()

onMounted(() => {
  const code = lines(slide.value!, '.q-union')
  // the lines of query k (its comment to its UNION ALL), by position
  const query = [code.slice(0, 4), code.slice(4, 9), code.slice(9, 14), code.slice(14)]
  // only the lines `keep` stand out, the rest of the query fades
  const focus = (keep: HTMLElement[]) => tl
    .to(code.filter(l => !keep.includes(l)), { opacity: FADED, duration: 0.4 })
    .to(keep, { opacity: 1, duration: 0.4 }, '<')

  const before = (k: number) => rows(parts.slice(0, k).flat())
  tl.step()
  // clicks 1 to 4: the queries one after the other, each with its rows: a
  // bar beside the output moves to the new rows (see style.css), the rows
  // before them fade
  for (let k = 0; k < 4; k++) {
    focus(query[k]).fadeIn(rows(parts[k]), {}, '<')
    if (k === 0) tl.fadeIn('.bar', {}, '<')
    else tl.to(before(k), { opacity: FADED, duration: 0.4 }, '<')
    tl.to('.bar', { '--start': parts[k][0], '--n': parts[k].length, duration: 0.5 }, '<')
      .step()
  }
  // click 5: all of them together, and the drawbacks
  tl.to(code, { opacity: 1, duration: 0.4 })
    .to('.out tbody tr', { opacity: 1, duration: 0.4 }, '<')
    .fadeOut('.bar', {}, '<')
    .fadeIn('.drawbacks', {}, '<')
    .step()
})
</script>

# Using `UNION ALL`

::left::

<div class="q-union">

```sql
-- 1. Total GDP by continent + country + sector
SELECT continent, country, sector, SUM(gdp) AS s_gdp
FROM economic_output GROUP BY continent, country, sector
UNION ALL
```

```sql
-- 2. Total GDP by continent + country
SELECT continent, country, NULL AS sector,
       SUM(gdp) AS s_gdp
FROM economic_output GROUP BY continent, country
UNION ALL
```

```sql
-- 3. Total GDP by continent
SELECT continent, NULL AS country, NULL AS sector,
       SUM(gdp) AS s_gdp
FROM economic_output GROUP BY continent
UNION ALL
```

```sql
-- 4. Grand total
SELECT NULL AS continent, NULL AS country,
       NULL AS sector, SUM(gdp) AS s_gdp
FROM economic_output GROUP BY ();
```

</div>

::right::

<div class="out">
<div class="tbl">
<DbTable :head="['continent', 'country', 'sector', 's_gdp']" :rows="out" />
<div class="bar" />
</div>
</div>

<div class="drawbacks">

- Verbose: the query is very lengthy
- Performance: the table is read multiple times

</div>

<style>
/* The rows appear one query at a time: each cell draws its own rules, so the
   rows still hidden show none. */
.out :deep(table) {
  border-collapse: separate;
  border-spacing: 0;
}
.drawbacks {
  margin-top: 6px;
}
/* some air between the four queries */
.q-union pre {
  margin-bottom: 14px;
}
</style>

---
layout: two-cols-header
columns: 50fr 50fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useSlide, useTl } from 'slidev-addon-gsap'
import { ACCENT, FADED, markColor, outside } from './tints'

// The output of the example (checked in PostgreSQL 16, on the table of the
// slide "Motivation"); the detail rows are abbreviated. Rows 1 to 3 come from
// the first grouping set, 4 to 7 from the second, 8 and 9 from the third,
// row 10 from the last.
const out = [
  ['Europe', 'Germany', 'Manufacturing', 680], ['…', '…', '…', '…'], ['Asia', 'India', 'Services', 1340],
  ['Europe', 'Germany', null, 2130], ['Europe', 'France', null, 1530], ['Asia', 'Japan', null, 2990], ['Asia', 'India', null, 1900],
  ['Europe', null, null, 3660], ['Asia', null, null, 4890],
  [null, null, null, 8550],
]
const sets = [
  { mark: '.mark-s1', color: 'teal', rows: [1, 2, 3] },
  { mark: '.mark-s2', color: 'purple', rows: [4, 5, 6, 7] },
  { mark: '.mark-s3', color: 'blue', rows: [8, 9] },
  { mark: '.mark-s4', color: 'red', rows: [10] },
] as const

const tl = useTl()
const slide = useSlide()

onMounted(() => {
  const root = slide.value!
  const everything = [...root.querySelectorAll<HTMLElement>('.q-gs pre .line > *')]
  const rows = (r: readonly number[]) => r.map(n => `.out .r${n}`).join(', ')
  const others = (r: readonly number[]) => rows([...Array(10).keys()].map(n => n + 1).filter(n => !r.includes(n)))
  tl.step()
  // clicks 1 to 4: the grouping sets one after the other. A bar beside the
  // output marks the rows of the active set: it appears at the first set and
  // moves to the next set's rows (its position is two numbers, --start and
  // --n, in rows of fixed height; see the style below).
  for (const [i, s] of sets.entries()) {
    tl.to(outside(root, '.q-gs', s.mark), { opacity: FADED, duration: 0.4 })
      .to([...root.querySelectorAll<HTMLElement>(s.mark)], { opacity: 1, duration: 0.4 }, '<')
      .to(...markColor(s.mark, s.color), '<')
      .to(others(s.rows), { opacity: FADED, duration: 0.4 }, '<')
      .to(rows(s.rows), { opacity: 1, duration: 0.4 }, '<')
    if (i === 0) tl.fadeIn('.bar', {}, '<')
    tl.to('.bar', { '--start': s.rows[0], '--n': s.rows.length, backgroundColor: ACCENT[s.color], duration: 0.5 }, '<')
      .step()
  }
  // click 5: the whole query again, and what the one query gains
  tl.to(everything, { opacity: 1, duration: 0.4 })
    .to('.out tbody tr', { opacity: 1, duration: 0.4 }, '<')
    .fadeOut('.bar', {}, '<')
    .fadeIn('.advantages', {}, '<')
    .step()
})
</script>

# Using `GROUPING SETS` (1)

::left::

## 1. General

- Goal: compute aggregates at multiple grouping levels in a single query
- Syntax: `{sql} GROUP BY GROUPING SETS ((col1, col2, col3), (col1, …), …, ())`

<div class="q-gs bullet-indent">

```sql
SELECT continent, country, sector,
       SUM(gdp) AS s_gdp
FROM economic_output
GROUP BY GROUPING SETS (
    ⟦s1:(continent, country, sector)⟧,
    ⟦s2:(continent, country)⟧,
    ⟦s3:(continent)⟧,
    ⟦s4:()⟧
);
```

</div>

<div class="advantages">

## 2. Advantages

- The table is scanned only once
- Less code: better readability and maintainability

</div>

::right::

<div class="out">
<p><span class="table-caption">Output</span></p>
<div class="tbl">
<DbTable :head="['continent', 'country', 'sector', 's_gdp']" :rows="out" />
<div class="bar" />
</div>
</div>

<style>
</style>

---
layout: default
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'

const tl = useTl()
onMounted(() => {
  // (the two shorthands are there from the start)
  tl.step()
    // click 1: what ROLLUP stands for
    .fadeIn('.rollup .equiv, .rollup .long')
    .step()
    // click 2: what CUBE stands for
    .fadeIn('.cube .equiv, .cube .long')
    .step()
})
</script>

# Using `GROUPING SETS` (2)

## 3. Shorthands

1. `{sql} ROLLUP`: hierarchical grouping sets. Removes columns one by one from the right.
2. `{sql} CUBE`: shorthand for all possible subsets of the specified columns

<div class="row bullet-indent">
<div class="rollup">

```sql
SELECT continent, country, sector,
       SUM(gdp) AS s_gdp
FROM economic_output
GROUP BY ROLLUP(continent, country, sector);
```

<div class="equiv">≙</div>

<div class="long">

```sql
...
GROUP BY GROUPING SETS (
    (continent, country, sector),
    (continent, country),
    (continent),
    ()
);
```

</div>
</div>
<div class="cube">

```sql
SELECT continent, country, sector,
       SUM(gdp) AS s_gdp
FROM economic_output
GROUP BY CUBE(continent, country, sector);
```

<div class="equiv">≙</div>

<div class="long">

```sql
...
GROUP BY GROUPING SETS (
    (continent, country, sector),
    (continent, country),
    (continent, sector),
    (country, sector),
    (continent), (country), (sector),
    ()
);
```

</div>
</div>
</div>

<style>
/* ≙ centred between a query and what it stands for */
.equiv {
  text-align: center;
  margin: 4px 0;
}
</style>

---
layout: two-cols-header
columns: 50fr 50fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useSlide, useTl } from 'slidev-addon-gsap'
import { ACCENT, FADED, markColor, outside } from './tints'

// A table of the data, first without a NULL, then with one: the sector of row
// 3 is changed to NULL at the third click (both values are in the cell, see
// the style). The output of the query on it (checked in PostgreSQL 16; the
// rows in the order of the grouping sets).
const swap = '<span class="swap"><span class="was">Agriculture</span><span class="now">NULL</span></span>'
const eo = [[1, 'Europe', 'Germany', 'Manufacturing', 680], [2, 'Europe', 'Germany', 'Services', 1450], [3, 'Europe', 'Germany', swap, 30]]
const out = [['Europe', 'Germany', 'Manufacturing', 680], ['Europe', 'Germany', 'Services', 1450], ['Europe', 'Germany', swap, 30], ['Europe', 'Germany', null, 2160]]

const tl = useTl()
const slide = useSlide()

onMounted(() => {
  const root = slide.value!
  const everything = [...root.querySelectorAll<HTMLElement>('.q-null pre .line > *')]
  tl.step()
    // click 1: the detail rows, from the first grouping set (teal)
    .to(outside(root, '.q-null', '.mark-s1'), { opacity: FADED, duration: 0.4 })
    .fadeIn('.out .r1, .out .r2, .out .r3', {}, '<')
    .to(...markColor('.mark-s1', 'teal'), '<')
    .fadeIn('.bar', {}, '<')
    .step()
    // click 2: the total, from the second grouping set (purple)
    .to(outside(root, '.q-null', '.mark-s2'), { opacity: FADED, duration: 0.4 })
    .to([...root.querySelectorAll<HTMLElement>('.mark-s2')], { opacity: 1, duration: 0.4 }, '<')
    .fadeIn('.out .r4', {}, '<')
    .to(...markColor('.mark-s2', 'purple'), '<')
    .to('.bar', { '--start': 4, '--n': 1, backgroundColor: ACCENT.purple, duration: 0.5 }, '<')
    .to('.out .r1, .out .r2, .out .r3', { opacity: FADED, duration: 0.4 }, '<')
    .step()
    // click 3: the sector of row 3 is NULL now, and the two steps run again:
    // the detail rows (teal) ...
    .to('.swap .was', { opacity: 0, duration: 0.4 })
    .to('.swap .now', { opacity: 1, duration: 0.4 }, '<')
    .to(outside(root, '.q-null', '.mark-s1'), { opacity: FADED, duration: 0.4 }, '<')
    .to([...root.querySelectorAll<HTMLElement>('.mark-s1')], { opacity: 1, duration: 0.4 }, '<')
    .to('.out .r4', { opacity: FADED, duration: 0.4 }, '<')
    .to('.out .r1, .out .r2, .out .r3', { opacity: 1, duration: 0.4 }, '<')
    .to('.bar', { '--start': 1, '--n': 3, backgroundColor: ACCENT.teal, duration: 0.5 }, '<')
    .step()
    // click 4: ... and the total (purple)
    .to(outside(root, '.q-null', '.mark-s2'), { opacity: FADED, duration: 0.4 })
    .to([...root.querySelectorAll<HTMLElement>('.mark-s2')], { opacity: 1, duration: 0.4 }, '<')
    .to('.out .r1, .out .r2, .out .r3', { opacity: FADED, duration: 0.4 }, '<')
    .to('.out .r4', { opacity: 1, duration: 0.4 }, '<')
    .to('.bar', { '--start': 4, '--n': 1, backgroundColor: ACCENT.purple, duration: 0.5 }, '<')
    .step()
    // click 5: the whole table and query, and what the two NULLs mean
    .to(everything, { opacity: 1, duration: 0.4 })
    .to('.out tbody tr', { opacity: 1, duration: 0.4 }, '<')
    .fadeOut('.bar', {}, '<')
    .fadeIn('.legend, .db-takeaway', {}, '<')
    .step()
})
</script>

# Using `GROUPING SETS` (3)

::left::

## 4.1 Working with NULL values (Problem)

- Interpreting `NULL` values in grouping columns
- Example:

<div class="q-null bullet-indent">

```sql
SELECT continent,
       country,
       sector,
       SUM(gdp) AS s_gdp
FROM economic_output
GROUP BY GROUPING SETS (
    ⟦s1:(continent, country, sector)⟧,
    ⟦s2:(continent, country)⟧
);
```

</div>

<div class="ask">

::takeaway{label="Question"}
How can we tell them apart?
::

</div>

::right::

<div class="tables">
<DbTable html caption="economic_output" :head="['id', 'continent', 'country', 'sector', 'gdp']" :rows="eo" />
<div class="out">
<p><span class="table-caption">Output</span></p>
<div class="tbl">
<DbTable html :head="['continent', 'country', 'sector', 's_gdp']" :rows="out" />
<div class="bar" />
</div>
</div>
<div class="legend">

- `NULL` in the third row: genuinely NULL in the data
- `NULL` in the fourth row: aggregated over

</div>
</div>

<style>
.tables {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.out :deep(table) {
  border-collapse: separate;
  border-spacing: 0;
}
.legend {
  margin-top: 4px;
}
/* the question in the middle of the space under the query */
.ask {
  margin-top: 44px;
}
/* a cell that changes: both values stacked, the second one clear until the
   change; it is NULL as the tables show it */
.tables :deep(.swap) {
  display: inline-grid;
  align-items: baseline;
}
.tables :deep(.swap > *) {
  grid-area: 1 / 1;
}
.tables :deep(.swap .now) {
  opacity: 0;
  font-family: var(--slidev-code-font-family);
  font-size: 0.85em;
  color: #fe640b;
}
</style>

---
layout: two-cols-header
columns: 50fr 50fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useSlide, useTl } from 'slidev-addon-gsap'
import { ACCENT, FADED, markColor, outside } from './tints'

// As on the slide before, now with GROUPING(sector) (checked in PostgreSQL
// 16): 0 where the sector is part of the grouping, 1 where it is aggregated over
const eo = [[1, 'Europe', 'Germany', 'Manufacturing', 680], [2, 'Europe', 'Germany', 'Services', 1450], [3, 'Europe', 'Germany', null, 30]]
const out = [
  ['Europe', 'Germany', 'Manufacturing', 680, 0], ['Europe', 'Germany', 'Services', 1450, 0],
  ['Europe', 'Germany', null, 30, 0], ['Europe', 'Germany', null, 2160, 1],
]

const tl = useTl()
const slide = useSlide()

onMounted(() => {
  const root = slide.value!
  tl.step()
    // click 1: the new column comes from GROUPING(sector) in the query (the
    // rest fades)
    .to(outside(root, '.q-grp', '.mark-grp'), { opacity: FADED, duration: 0.4 })
    .to(...markColor('.mark-grp', 'blue'), '<')
    .step()
    // click 2: what 0 says: the rows of the first grouping set (the total
    // fades)
    .fadeIn('.meaning')
    .to('.out .r4', { opacity: FADED, duration: 0.4 }, '<')
    .fadeIn('.bar', {}, '<')
    .step()
    // click 3: what 1 says: the total (the other rows fade)
    .fadeIn('.meaning li li:nth-child(2)')
    .to('.out .r4', { opacity: 1, duration: 0.4 }, '<')
    .to('.out :is(.r1, .r2, .r3)', { opacity: FADED, duration: 0.4 }, '<')
    .to('.bar', { '--start': 4, '--n': 1, backgroundColor: ACCENT.purple, duration: 0.5 }, '<')
    .step()
})
</script>

# Using `GROUPING SETS` (4)

::left::

## 4.2 Working with NULL values (Solution)

- Solution: use the `{sql} GROUPING` function

<div class="q-grp bullet-indent">

```sql
SELECT continent,
       country,
       sector,
       SUM(gdp) AS s_gdp,
       ⟦grp:GROUPING(sector) AS grp_sector⟧
FROM economic_output
GROUP BY GROUPING SETS (
    (continent, country, sector),
    (continent, country)
);
```

</div>

<div class="meaning">

- Example:
  - `{sql} grp_sector = 0`: `sector` is part of the grouping
  - `{sql} grp_sector = 1`: `sector` is aggregated over

</div>


::right::

<div class="tables">
<DbTable caption="economic_output" :head="['id', 'continent', 'country', 'sector', 'gdp']" :rows="eo" />
<div class="out">
<p><span class="table-caption">Output</span></p>
<div class="tbl">
<DbTable :head="['continent', 'country', 'sector', 's_gdp', 'grp_sector']" :rows="out" />
<div class="bar" />
</div>
</div>
</div>

<style>
.tables {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>

---
layout: two-cols-header
columns: 50fr 50fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'
import { FADED } from './tints'

// The output of the example (checked in PostgreSQL 16, on the table of the
// slide "Motivation", for Europe); the rows in the order of the grouping sets.
// Rows 1 and 2 come with grp 0, row 3 with 1, rows 4 and 5 with 2, row 6 with 3.
const out = [
  ['Europe', 'Germany', 2130, 0], ['Europe', 'France', 1530, 0], ['Europe', null, 3660, 1],
  [null, 'Germany', 2130, 2], [null, 'France', 1530, 2], [null, null, 3660, 3],
]
const parts = [[1, 2], [3], [4, 5], [6]]
const rows = (g: number[]) => g.map(r => `.out .r${r}`).join(', ')

const tl = useTl()
onMounted(() => {
  tl.step()
  // clicks 1 to 4: the values of GROUPING one after the other, each with its
  // meaning and its rows (the bar moves to them, the other rows fade)
  parts.forEach((g, k) => {
    tl.fadeIn(`.legend li:nth-child(${k + 1})`)
    if (k === 0) tl.fadeIn('.bar', {}, '<')
    else tl.to(rows(parts[k - 1]), { opacity: FADED, duration: 0.4 }, '<')
    tl.to('.bar', { '--start': g[0], '--n': g.length, duration: 0.5 }, '<')
      .step()
  })
})
</script>

# Using `GROUPING SETS` (5)

::left::

## 4.3 Several columns

- `{sql} GROUPING(a, b)` takes several columns and returns a number with one bit per column: 1 where it is aggregated over, the first column as the highest bit

<div class="q-sev bullet-indent">

```sql
SELECT continent, country,
       SUM(gdp) AS s_gdp,
       GROUPING(continent, country) AS grp
FROM economic_output
WHERE continent = 'Europe'
GROUP BY GROUPING SETS (
    (continent, country), (continent), (country), ()
);
```

</div>

::right::

<div class="out">
<p><span class="table-caption">Output</span></p>
<div class="tbl">
<DbTable :head="['continent', 'country', 's_gdp', 'grp']" :rows="out" />
<div class="bar" />
</div>
</div>

<div class="legend">

- `{sql} grp = 0` (binary 00): both in the grouping
- `{sql} grp = 1` (binary 01): `country` aggregated over
- `{sql} grp = 2` (binary 10): `continent` aggregated over
- `{sql} grp = 3` (binary 11): both aggregated over

</div>

<style>
.legend {
  margin-top: 10px;
}
</style>

---
layout: two-cols-header
columns: 42fr 58fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'

const tl = useTl()
onMounted(() => {
  // (the short forms are there from the start)
  tl.step()
    // click 1: what the first short form stands for
    .fadeIn('.ex1')
    .step()
    // click 2: the second example, short form and expansion
    .fadeIn('.ex2')
    .step()
    // click 3: the summary table and the takeaway
    .fadeIn('.summary, .db-takeaway')
    .step()
})
</script>

# More Syntactic Sugar and Summary

::left::

## More Syntactic Sugar

```sql
GROUP BY GROUPING SETS ((a), (b)),
         GROUPING SETS ((c), (d))
```

<div class="equiv ex1">≙</div>

<div class="long ex1">

```sql
GROUP BY GROUPING SETS (
    (a, c), (a, d),
    (b, c), (b, d)
)
```

</div>

<div class="h-4" />

<div class="ex2">

```sql
GROUP BY a, GROUPING SETS ((b), (c))
```

</div>

<div class="equiv ex2">≙</div>

<div class="long ex2">

```sql
GROUP BY GROUPING SETS (
    (a, b), (a, c)
)
```

</div>

::right::

<div class="summary">

## Summary

<div class="table-w">

|  | Grouping sets | For n columns |
| --- | --- | --- |
| `{sql} GROUPING SETS` | the ones you list | as many as listed |
| `{sql} ROLLUP` | the columns removed one by one from the right | n + 1 |
| `{sql} CUBE` | all subsets of the columns | 2<sup>n</sup> |

</div>

</div>

<div class="h-4" />

::takeaway
One query with `{sql} GROUPING SETS` replaces a `{sql} UNION ALL` of group-bys, and reads the table only once.
::

<style>
.equiv {
  margin: 2px 0;
  padding-left: 4em;
}
/* the names of the three forms on one line */
.summary td:first-child {
  white-space: nowrap;
}
.summary td code {
  white-space: pre;
}
</style>
