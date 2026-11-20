---
theme: tud-db
title: "Week 5: Common Table Expressions (CTEs)"
layout: cover
---

# Week 5:<br>Common Table Expressions (CTEs)

Data Management Lab, Winter Semester 2026/27

<SlidesQr class="cover-qr" />

---
layout: default
---

# Introduction

## General

- Common Table Expression
  - Common: a reusable component for queries
  - Table Expression: a piece of SQL producing a set of rows
- CTEs let you split your query into components!

<div v-click>

## Flavors

1. **Simple CTEs**: `{sql} WITH cte_name AS (…)`
   - For query readability
   - To change the evaluation order of operations
   - To reuse results within a query
2. **Recursive CTEs**: `{sql} WITH RECURSIVE cte_name AS (…)`
   - For traversal of deeply linked data (e.g. social networks)
   - For arbitrary calculations (Turing-complete)

</div>

---
layout: section-num
num: 1
---

# Simple CTEs

`{sql} WITH cte_name AS (…)`

---
layout: default
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useSlide, useTl } from 'slidev-addon-gsap'
import { chips, FADED, lines, tintIn } from './tints'

// The running example of the simple CTEs: one row per sale (product 2 sold
// twice). Outputs checked in PostgreSQL 16.
const sales = [[1, 'Books', 120], [2, 'Games', 300], [3, 'Books', 250], [2, 'Games', 150], [4, 'Music', 80], [5, 'Books', 200]]
const top = [[2, 'Games'], [3, 'Books'], [5, 'Books']]
const out = [['Books', 2], ['Games', 1]]
const topCaption = '<code class="cte">top_products</code>'
// top_products' first column is product_id, or id once the CTE names its
// columns (click 3): both names are there, one of them hidden
const topHead = ['<span class="h-old">product_id</span><span class="h-new">id</span>', 'category']

const tl = useTl()
const slide = useSlide()

onMounted(() => {
  const code = lines(slide.value!, '.q-top')
  const [body, main] = [code.slice(1, 4), code[5]]
  tl.step()
    // click 1: the CTE's query runs first (the main query faded); its rows
    // are top_products, the three products with the highest revenue (their
    // ids in blue, in sales and in top_products)
    .to(main, { opacity: FADED, duration: 0.4 })
    .fadeIn('.top', {}, '<')
    .fromTo(...tintIn(chips('.sales', [2, 3, 4, 6], 1), 'blue'), '<')
    .fromTo(...tintIn(chips('.top', [1, 2, 3], 1), 'blue'), '<')
    .step()
    // click 2: the main query reads top_products like a table (the CTE's
    // query faded): one output row per category
    .to(main, { opacity: 1, duration: 0.4 })
    .to(body, { opacity: FADED, duration: 0.4 }, '<')
    .fadeIn('.flow, .out', {}, '<')
    .step()
    // click 3: optionally, the CTE names its columns: the list opens up in
    // the general form and in the example, where top_products' first column
    // becomes id. (The width is in ch: the code font is monospaced, and a
    // width measured at mount would be 0 on a preloaded, hidden slide.)
    .to(body, { opacity: 1, duration: 0.4 })
    .to('.mark-cols', { width: (_: number, el: HTMLElement) => `${el.textContent!.length}ch`, duration: 0.5 }, '<')
    .fadeIn('.mark-opt', {}, '<')
    .to('.top .h-old', { opacity: 0, duration: 0.4 }, '<')
    .to('.top .h-new', { opacity: 1, duration: 0.4 }, '<')
    .step()
})
</script>

# Simple CTEs (1)

<div class="aside">
<DbTable class="sales" caption="sales" :head="['product_id', 'category', 'revenue']" :rows="sales" />
</div>

## 1.1 Syntax

- Similar to a logical view, but only defined for one query:

<div class="q-form bullet-indent">

```sql
WITH ⟦cte:cte_name⟧⟦cols: (col_1, col_2)⟧ AS (SELECT …)  ⟦opt:-- optional: column names⟧
SELECT … FROM ⟦cte:cte_name⟧;
```

</div>

- Example: the top three products by revenue, counted per category

<div class="q-top bullet-indent">

```sql
WITH ⟦cte:top_products⟧⟦cols: (id, category)⟧ AS (
    SELECT product_id, category FROM sales
    GROUP BY product_id, category
    ORDER BY sum(revenue) DESC LIMIT 3
)
SELECT category, count(*) FROM ⟦cte:top_products⟧ GROUP BY category;
```

</div>

<div class="flow-row bullet-indent">
<DbTable class="top" :caption="topCaption" :head="topHead" :rows="top" />
<FlowArrow class="flow" />
<DbTable class="out" caption="Output" :head="['category', 'count']" :rows="out" />
</div>

<style>
/* The optional column list: closed (no width) until click 3 opens it. Its
   text keeps its spaces and sits on the line like the code around it. */
.mark-cols {
  display: inline-block;
  width: 0;
  overflow: hidden;
  white-space: pre;
  vertical-align: top;
}
/* id over product_id, centred in the same header cell, hidden until click 3 */
.top :deep(th.c1) {
  position: relative;
}
.top :deep(.h-new) {
  position: absolute;
  left: 0;
  right: 0;
  opacity: 0;
}
</style>

---
layout: default
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'

const tl = useTl()
onMounted(() => {
  // (the query with a CTE, the one of the slide before, is there from the
  // start)
  tl.step()
    // click 1: the same query with a subquery
    .fadeIn('.equiv, .q-sub')
    .step()
    // click 2: the order in which each one is read
    .fadeIn('.order')
    .step()
})
</script>

# Simple CTEs (2)

## 1.2 CTEs vs. Subqueries

- Both can often achieve the same thing by encapsulating logic:

<div class="vs bullet-indent">
<div>

```sql
WITH ⟦cte:top_products⟧ AS (
    SELECT product_id, category FROM sales
    GROUP BY product_id, category
    ORDER BY sum(revenue) DESC LIMIT 3
)
SELECT category, count(*)
FROM ⟦cte:top_products⟧ GROUP BY category;
```

</div>
<div class="equiv">≙</div>
<div class="q-sub">

```sql
SELECT category, count(*)
FROM (
    SELECT product_id, category FROM sales
    GROUP BY product_id, category
    ORDER BY sum(revenue) DESC LIMIT 3
) AS ⟦cte:top_products⟧ GROUP BY category;
```

</div>
</div>

<div class="order">

- A query with a CTE reads top to bottom, in the order the steps run: first the top products, then the count per category. A subquery is read inside out.

</div>

<style>
/* The two forms side by side, top aligned, with ≙ between them */
.vs {
  display: flex;
  align-items: flex-start;
  gap: 32px;
}
.vs .equiv {
  margin-top: 46px;
}
</style>

---
layout: default
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'
import { ACCENT, markColor } from './tints'

const tl = useTl()
onMounted(() => {
  // (the differences are there from the start)
  tl.step()
    // click 1: a correlated subquery: it refers to s, a row of the outer
    // query (blue)
    .fadeIn('.q-corr')
    .to(...markColor('.q-corr .mark-outer', 'blue'), '<')
    .step()
    // click 2: the same as a CTE fails: s is not visible there (red, with a
    // squiggle), and PostgreSQL's error
    .fadeIn('.q-bad')
    .to(...markColor('.mark-bad', 'red'), '<')
    .to('.mark-bad', { textDecorationColor: ACCENT.red, duration: 0.4 }, '<')
    .to(...markColor('.mark-err', 'red'), '<')
    .step()
})
</script>

# Simple CTEs (3)

## 1.2 Differences between CTEs and Subqueries

<div class="table-w diffs">

|  | CTE | Subquery |
| --- | --- | --- |
| Reuse | can be read multiple times within a query (e.g. for a self-join) | written out again for each use |
| Nesting | one after the other: less deeply nested queries | nested inside each other |
| Correlation | cannot be correlated | can be correlated |

</div>

<div class="corr bullet-indent">
<div class="q-corr">

```sql [Correlated subquery]
SELECT product_id, revenue,
       (SELECT max(revenue) FROM sales s2
        WHERE s2.category = ⟦outer:s.category⟧) AS best
FROM sales s;
```

</div>
<div class="q-bad">

```sql [The same as a CTE]
WITH best AS (
    SELECT max(revenue) FROM sales s2
    WHERE s2.category = ⟦bad:s.category⟧
)
SELECT product_id, revenue FROM sales s, best;
```

```text
⟦err:ERROR:  missing FROM-clause entry for table "s"⟧
LINE 3:     WHERE s2.category = s.category
                                ^
```

</div>
</div>

<style>
/* The table's first column names the property */
.diffs td:first-child {
  font-weight: 600;
}
/* The two queries side by side */
.corr {
  display: flex;
  align-items: flex-start;
  gap: 40px;
  margin-top: 12px;
}
</style>

---
layout: two-cols-header
columns: 70fr 30fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useSlide, useTl } from 'slidev-addon-gsap'
import { chips, FADED, lines, tintIn } from './tints'

// What each CTE returns, and the output (on the sales of "Simple CTEs (1)";
// checked in PostgreSQL 16, in its row order)
const revenue = [[3, 'Books', 250], [2, 'Games', 450], [4, 'Music', 80], [1, 'Books', 120], [5, 'Books', 200]]
const avg = [['Music', 80], ['Games', 450], ['Books', 190]]
const out = [[3, 'Books', 250], [5, 'Books', 200]]
const revCaption = '<code class="cte">product_revenue</code>'
const avgCaption = '<code class="cte">category_avg</code>'

const tl = useTl()
const slide = useSlide()

onMounted(() => {
  const code = lines(slide.value!, '.q-multi')
  // only the lines `keep` stand out, the rest of the query fades
  const focus = (keep: HTMLElement[]) => tl
    .to(code.filter(l => !keep.includes(l)), { opacity: FADED, duration: 0.4 })
    .to(keep, { opacity: 1, duration: 0.4 }, '<')

  tl.step()
  // click 1: CTE 1, the revenue per product
  focus(code.slice(0, 3))
    .fadeIn('.t-rev', {}, '<')
    .step()
  // click 2: CTE 2 reads CTE 1: the average per category (Books in yellow)
  focus(code.slice(3, 7))
    .fadeIn('.t-avg', {}, '<')
    .fromTo(...tintIn(chips('.t-rev', [1, 4, 5], 2), 'yellow'), '<')
    .fromTo(...tintIn(chips('.t-avg', [3], 1), 'yellow'), '<')
    .step()
  // click 3: the main query reads both: the products above their category's
  // average (in blue)
  focus(code.slice(7))
    .fadeIn('.t-out', {}, '<')
    .fromTo(...tintIn(chips('.t-rev', [1, 5], 3), 'blue'), '<')
    .fromTo(...tintIn(chips('.t-out', [1, 2], 3), 'blue'), '<')
    .step()
})
</script>

# Simple CTEs (4)

::left::

## 1.3 Multi-Step Processing

- Several CTEs in one `{sql} WITH`: each can read the ones before it

<div class="q-multi bullet-indent">

```sql
WITH ⟦cte:product_revenue⟧ AS (             -- CTE 1: revenue per product
    SELECT product_id, category, sum(revenue) AS revenue
    FROM sales GROUP BY product_id, category
), ⟦cte:category_avg⟧ AS (                  -- CTE 2: average per category
    SELECT category, round(avg(revenue)) AS avg_revenue
    FROM ⟦cte:product_revenue⟧ GROUP BY category
)
SELECT product_id, category, revenue  -- main query: products above average
FROM ⟦cte:product_revenue⟧ JOIN ⟦cte:category_avg⟧ USING (category)
WHERE revenue > avg_revenue;
```

<DbTable class="t-out mt-3" caption="Output" :head="['product_id', 'category', 'revenue']" :rows="out" />
</div>

::right::

<div class="steps">
<DbTable class="t-rev" :caption="revCaption" :head="['product_id', 'category', 'revenue']" :rows="revenue" />
<DbTable class="t-avg" :caption="avgCaption" :head="['category', 'avg_revenue']" :rows="avg" />
</div>

<style>
/* What each CTE returns, one under the other, in the order they run (the
   output goes under the query); both as wide as the wider one, right-aligned
   so the query's comments have room */
.steps {
  display: grid;
  grid-template-columns: max-content;
  justify-content: end;
  row-gap: 12px;
}
.steps :deep(.dbt) {
  grid-template-columns: auto;
}
</style>

---
layout: two-cols-header
columns: 53fr 47fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'
import { ACCENT, markColor } from './tints'

// EXPLAIN (COSTS OFF) of the query, without and with MATERIALIZED, on the
// sales of "Simple CTEs (1)" (PostgreSQL 16; group and sort keys left out)
const filter = 'Filter: (category = \'Books\'::text)'
const folded = [{ op: 'GroupAggregate' }, { op: 'Sort' }, { op: 'Seq Scan on sales', detail: filter }]
const materialized = [{ op: 'CTE Scan on product_revenue', detail: filter }, { op: 'HashAggregate' }, { op: 'Seq Scan on sales' }]
const matCaption = 'Plan with <code>MATERIALIZED</code>'

const tl = useTl()
onMounted(() => {
  const blue = { color: ACCENT.blue, duration: 0.4 }
  // (the query is there from the start)
  tl.step()
    // click 1: by default the CTE is folded: the outer query's filter (blue)
    // moves into the scan of sales
    .fadeIn('.plan-folded')
    .to(...markColor('.mark-filter', 'blue'), '<')
    .to('.plan-folded .plan__detail', blue, '<')
    .step()
    // click 2: with MATERIALIZED, the CTE is computed as a whole first, and
    // the filter only runs on its result
    .fadeIn('.mark-mat')
    .fadeIn('.plan-mat', {}, '<')
    .to('.plan-mat .plan__detail', blue, '<')
    .step()
})
</script>

# Simple CTEs (5)

::left::

## 1.4 CTE Materialization

- Depending on the query, a CTE may either be **materialized** fully, or **folded** into the parent query
  - Materialized CTEs make sense when the CTE is reused in multiple places
  - Folded CTEs make sense when filters of the parent query can be pushed into the CTE
- The query optimizer makes this choice for you (manual choice with `{sql} MATERIALIZED` or `{sql} NOT MATERIALIZED`)

<div class="bullet-indent">

```sql
WITH ⟦cte:product_revenue⟧ AS ⟦mat:MATERIALIZED⟧ (
    SELECT product_id, category, sum(revenue) AS revenue
    FROM sales GROUP BY product_id, category
)
SELECT * FROM ⟦cte:product_revenue⟧ WHERE ⟦filter:category = 'Books'⟧;
```

</div>

## 1.5 CTEs for Data-Modifying Statements

- A CTE may also hold an `{sql} INSERT`/`{sql} UPDATE`/`{sql} DELETE`/`{sql} MERGE` statement: out of scope for this lab

::right::

<div class="plans">
<PlanTree class="plan-folded" caption="Plan by default: folded" :nodes="folded" />
<PlanTree class="plan-mat" :caption="matCaption" :nodes="materialized" :cte="{ name: 'product_revenue', from: 1 }" />
</div>

<style>
.plans {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-left: 12px;
}
</style>

---
layout: section-num
num: 2
---

# Recursive CTEs

`{sql} WITH RECURSIVE cte_name AS (…)`

---
layout: default
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'
import { markColor } from './tints'

const tl = useTl()
onMounted(() => {
  const item = (n: number) => `.syntax li:nth-child(${n})`
  // (declarative vs imperative is there from the start)
  tl.step()
    // click 1: the syntax
    .fadeIn('.syntax h2')
    .fadeIn('.syntax .slidev-code-wrapper', {}, '<')
    .step()
    // click 2: the anchor clause, in teal in the syntax, in the text and in
    // the picture (as on the next slides): the rows of iteration 1
    .fadeIn(item(1))
    .to(...markColor(`.syntax .mark-anchor, ${item(1)} code`, 'teal'), '<')
    .fadeIn('.ic-anchor', {}, '<')
    .step()
    // click 3: the recursive clause, in purple, and when the loop stops: the
    // iterations after the first, and the result
    .fadeIn(`${item(2)}, ${item(3)}`)
    .to(...markColor(`.syntax .mark-rec, ${item(2)} code, ${item(3)} code`, 'purple'), '<')
    .fadeIn('.ic-rec, .ic-result', {}, '<')
    .step()
})
</script>

# Recursive CTEs (1)

## Declarative vs. Imperative

- We use SQL to define **what** computations we want to perform on data (declarative), **not how** (imperative)
- Recursive CTEs soften this rule by introducing a “declarative” way of describing iterative computations

<div class="syntax">

## 2.1 Syntax

<div class="bullet-indent">

```sql
WITH RECURSIVE ⟦cte:cte_name⟧ AS ( ⟦anchor:anchor_clause⟧ UNION ALL ⟦rec:recursive_clause⟧ ) SELECT ... FROM ...;
```

</div>

- `anchor_clause` is our starting state, it is evaluated in the first iteration
- `recursive_clause` is iteratively evaluated, receiving the results of the last iteration as input
- When `recursive_clause` generates no rows, stop the loop

<div class="bullet-indent mt-3">
<IterationChain />
</div>
</div>

---
layout: default
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useSlide, useTl } from 'slidev-addon-gsap'
import { FADED, lines, markColor } from './tints'

// Each iteration: the clause it evaluates, the rows of the iteration before
// (the CTE as that iteration sees it) and the rows it returns. Checked in
// PostgreSQL 16.
const trace = [
  [1, 'anchor', '', '[(1, 1)]'],
  [2, 'recursive', '[(1, 1)]', '[(2, 2)]'],
  [3, 'recursive', '[(2, 2)]', '[(3, 6)]'],
  ['…', '…', '…', '…'],
  [10, 'recursive', '[(9, 362880)]', '[(10, 3628800)]'],
  [11, 'recursive', '[(10, 3628800)]', '[] (no rows → stop)'],
]
const traceHead = ['Step', 'Clause', 'with <code class="cte">factorial</code> =', 'Output']
const result = [[1, 1], [2, 2], [3, 6], ['…', '…'], [10, 3628800]]

const tl = useTl()
const slide = useSlide()

onMounted(() => {
  const code = lines(slide.value!, '.query')
  const [anchor, rec] = [code[1], code[3]]
  const step = (r: number) => `.trace .r${r}`
  tl.step()
    // click 1, step 1: only the anchor clause runs (teal, the rest of the
    // query faded)
    .to(code.filter(l => l !== anchor), { opacity: FADED, duration: 0.4 })
    .to(...markColor('.query .mark-anchor', 'teal'), '<')
    .fadeIn(`.trace thead, ${step(1)}`, {}, '<')
    .step()
    // click 2, step 2: from now on the recursive clause runs (purple), each
    // time on the rows of the step before
    .to(anchor, { opacity: FADED, duration: 0.4 })
    .to(rec, { opacity: 1, duration: 0.4 }, '<')
    .to(...markColor('.query .mark-rec', 'purple'), '<')
    .fadeIn(step(2), {}, '<')
    .step()
    // click 3: steps 3, …, 10, each like step 2
    .fadeIn(`${step(3)}, ${step(4)}, ${step(5)}`)
    .step()
    // click 4: step 11 returns no rows, which ends the loop; the result is the
    // rows of all steps together
    .fadeIn(step(6))
    .to(code, { opacity: 1, duration: 0.4 }, '<')
    .fadeIn('.result, .concat', {}, '<')
    .step()
})
</script>

# Recursive CTEs (2)

## 2.2 Example Query

<div class="query bullet-indent">

```sql
WITH RECURSIVE ⟦cte:factorial⟧ (step, value) AS (
    ⟦anchor:SELECT 1 AS step, 1 AS value⟧                                      ⟦why-anchor:-- anchor clause⟧
    UNION ALL
    ⟦rec:SELECT step + 1, value * (step+1) FROM⟧ ⟦cte:factorial⟧ ⟦rec:WHERE step < 10⟧  ⟦why-rec:-- recursive clause⟧
)
SELECT * FROM ⟦cte:factorial⟧;
```

</div>

<div class="row bullet-indent mt-4">
<DbTable
  class="trace"
  :head="traceHead"
  :rows="trace"
  :tints="['teal', 'purple', 'purple', null, 'purple', 'purple']"
  :tint-cols="[2]"
/>
<DbTable
  class="result"
  caption="Result"
  :head="['step', 'value']"
  :rows="result"
  :tints="['teal', 'purple', 'purple', null, 'purple']"
/>
<div class="concat">

::takeaway
The result is the concatenation of all intermediate results
::

</div>
</div>

<style>
/* The steps' rows appear one per click. With collapsed borders the table
   paints the rules of rows that are still hidden, so here each cell draws its
   own (in both tables, so they look alike). */
.row :deep(table) {
  border-collapse: separate;
  border-spacing: 0;
}
.concat {
  align-self: flex-end;
  width: 190px;
}
</style>

---
layout: default
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useSlide, useTl } from 'slidev-addon-gsap'
import { FADED, lines, markColor } from './tints'

const tl = useTl()
const slide = useSlide()

onMounted(() => {
  const code = lines(slide.value!, '.unrolled')
  // The CTE read as a function that calls itself: each reference to
  // factorial replaced by the whole definition again (the parentheses in the
  // CTE's colour). Its first level is there from the start; one level deeper
  // per click.
  tl.step()
    .fadeIn(code.slice(4, 7))
    .step()
    .fadeIn(code.slice(7))
    .step()
    // click 3: read like this, the anchor clause (teal, as on the slides
    // before) would run again at every level, the rest of the query faded:
    // this is not how it is evaluated
    .to(code.filter(l => !l.querySelector('.mark-anchor')), { opacity: FADED, duration: 0.4 })
    .to(...markColor('.unrolled .mark-anchor', 'teal'), '<')
    .fadeIn('.wrong', {}, '<')
    .step()
})
</script>

# Recursive CTEs (3)

<div class="pitfall">

## 2.3 Pitfalls

<div class="bullet-indent">

The query should **not** be interpreted like recursion in a general-purpose programming language!

<div class="flex items-center gap-12">
<div class="unrolled">

```sql
WITH RECURSIVE ⟦cte:factorial⟧ (step, value) AS (
    ⟦anchor:SELECT 1 AS step, 1 AS value⟧
    UNION ALL
    SELECT step + 1, value * (step+1) FROM ⟦cte:(⟧
        ⟦anchor:SELECT 1 AS step, 1 AS value⟧
        UNION ALL
        SELECT step + 1, value * (step+1) FROM ⟦cte:(⟧
            ⟦anchor:SELECT 1 AS step, 1 AS value⟧
            UNION ALL
            SELECT step + 1, value * (step+1) FROM ⟦cte:(⟧
                ⟦cte:…⟧
            ⟦cte:)⟧ WHERE step < 10
        ⟦cte:)⟧ WHERE step < 10
    ⟦cte:)⟧ WHERE step < 10
)
```

</div>
<div class="wrong">

::takeaway{label="Watch out" color="red"}
This is the wrong intuition!
::

</div>
</div>
</div>
</div>

---
layout: default
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useSlide, useTl } from 'slidev-addon-gsap'
import { lines } from './tints'

const tl = useTl()
const slide = useSlide()

onMounted(() => {
  const code = lines(slide.value!, '.pitfall')
  // (the first point is there from the start: it goes on from the slide
  // before) Then the query one iteration per click, each with the UNION ALL
  // after it: iteration 1 is the anchor clause alone, each further one the
  // recursive clause applied once more; the last click adds the rest.
  tl.step()
    .fadeIn('.pitfall li:nth-child(2)')
    .fadeIn(code.slice(0, 3), {}, '<')
    .step()
    .fadeIn(code.slice(3, 7))
    .step()
    .fadeIn(code.slice(7))
    .step()
})
</script>

# Recursive CTEs (4)

<div class="pitfall">

## 2.3 Pitfalls

- … Instead, the `{sql} UNION ALL` has special meaning in this context, making the anchor clause only evaluate once!
- The correct intuition is:

  ```sql
  WITH RECURSIVE ⟦cte:factorial⟧ (step, value) AS (
      SELECT 1 AS step, 1 AS value                    ⟦it:-- iteration 1⟧
      UNION ALL
      SELECT step + 1, value * (step+1) FROM ⟦cte:(⟧        ⟦it:-- iteration 2⟧
          SELECT 1 AS step, 1 AS value                -- (iteration 1)
      ⟦cte:)⟧ WHERE step < 10
      UNION ALL
      SELECT step + 1, value * (step+1) FROM ⟦cte:(⟧        ⟦it:-- iteration 3⟧
          SELECT step + 1, value * (step+1) FROM ⟦cte:(⟧    -- (iteration 2)
              SELECT 1 AS step, 1 AS value            -- (iteration 1)
          ⟦cte:)⟧ WHERE step < 10
      ⟦cte:)⟧ WHERE step < 10
      UNION ALL
      …
  )
  ```

</div>

<style>
.pitfall li {
  text-wrap: pretty;
}
/* The iteration a line starts in bold (as in the PowerPoint); the code font is
   monospaced, so bold moves nothing. */
.mark-it {
  font-weight: 700;
}
</style>

---
layout: section-num
num: 3
---

# Recursive CTEs for Graph Queries

e.g., hierarchies, social networks, money transfers

---
layout: two-cols-header
columns: 56fr 44fr
---

# Graph Queries (1)

::left::

## 3.1 Graph Data

- Graph data can be found anywhere, even when you don’t expect it!<br>e.g. connections between users in a social network, or currency transfers between accounts
- Without recursion, we are limited to relationships at a static depth:
  - Who transferred the most money to whom?
  - Which users have *direct* friends in common?
- With recursion, we can follow paths of any length:
  - Through which chain of friends are two users connected?
  - How did money flow from one company to another *indirectly*?

::right::

<div class="pictures">
<figure>
<img class="pic-network" src="/images/social_network.png" alt="A social network as a graph" />
<figcaption>Martin Grandjean, <a href="https://commons.wikimedia.org/wiki/File:Social_Network_Analysis_Visualization.png" target="_blank">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank">CC BY-SA 3.0</a></figcaption>
</figure>
<figure>
<img class="pic-ai" src="/images/ai_circular_economy.jpg" alt="Investments and deals between AI companies as a graph" />
<figcaption>Detail of a graphic by <a href="https://www.bloomberg.com/news/features/2025-10-07/openai-s-nvidia-amd-deals-boost-1-trillion-ai-boom-with-circular-deals" target="_blank">Bloomberg</a>, 7 Oct 2025</figcaption>
</figure>
</div>

<style>
/* The two pictures of graphs, one under the other, each with its credit, as
   large as fits above the footer */
.pictures {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.pictures figure {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0;
}
.pic-network {
  height: 168px;
}
.pic-ai {
  height: 182px;
}
.pictures figcaption {
  font-size: calc(8 * var(--db-pt));
  line-height: 1.3;
  margin-top: 2px;
  color: var(--db-text);
}
</style>

---
layout: two-cols-header
columns: 60fr 40fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { usePos, useTl, useTwo } from 'slidev-addon-gsap'
import { chips, markColor, tintIn } from './tints'

const employees = [
  [1, 'Anna', 'Sales', 2],
  [2, 'Ben', 'Sales', null],
  [3, 'Leo', 'Procurement', null],
  [4, 'Clara', 'Procurement', 3],
  [5, 'Mary', 'Sales', 1],
]
const output = [[1, 2], [2, 1], [3, 5]]

const tl = useTl()
const two = useTwo()
const pos = usePos() // also registers the '.sel@anchor' resolver the arrows need

onMounted(() => {
  // each employee's supervisor_id points to the supervisor's row: Mary's to
  // Anna, Anna's to Ben. The arrows leave and enter the table's right edge, a
  // few px above and below a row's middle where two of them meet.
  const edge = (row: number, dy = 0) => pos(`.employees .r${row}@r`)[0].add(0, dy)
  const arrow = { stroke: '#4c4d4d', linewidth: 1.5, head: 'triangle', radius: 6 }
  two.mkPath(arrow).M(edge(5)).h(26).V(edge(1, -4)).H(edge(1, -4))
  two.mkPath(arrow).M(edge(1, 4)).h(12).V(edge(2)).H(edge(2))

  // (the idea and the query are there from the start)
  tl.step()
    // click 1, step 1: the anchor clause (teal) finds Ben
    .to(...markColor('.graph .mark-anchor', 'teal'))
    .fadeIn('.output p, .output thead, .output .r1', {}, '<')
    .fromTo(...tintIn(chips('.employees', [2], 1), 'teal'), '<')
    .fromTo(...tintIn(chips('.output', [1], 2), 'teal'), '<')
    .step()
    // click 2, steps 2 and 3: the recursive clause (purple) finds the
    // employees one level lower each time: Anna, then Mary; then none
    .to(...markColor('.graph .mark-rec', 'purple'))
    .fadeIn('.output .r2, .output .r3, .graph li:nth-child(3)', {}, '<')
    .fromTo(...tintIn(chips('.employees', [1, 5], 1), 'purple'), '<')
    .fromTo(...tintIn(chips('.output', [2, 3], 2), 'purple'), '<')
    .step()
})
</script>

# Graph Queries (2)

::left::

<div class="graph">

## 3.2 Recursing into Graphs

- Our Recursive CTEs can collect all connections at level N, and in the next step find *their* connections at level N+1
- Example: Find all subordinates of Ben

  ```sql
  WITH RECURSIVE ⟦cte:subordinates⟧ (step, employee_id) AS (
      ⟦anchor:SELECT 1, 2⟧ -- employee_id for Ben
      UNION ALL
      ⟦rec:SELECT step + 1, e.id⟧
      ⟦rec:FROM⟧ ⟦cte:subordinates⟧ ⟦rec:s⟧
      ⟦rec:INNER JOIN employees e⟧
          ⟦rec:ON e.supervisor_id = s.employee_id⟧
  ) SELECT * FROM ⟦cte:subordinates⟧;
  ```

- Each step finds all employees one level lower; when the inner join finds no subordinates, the recursion stops

</div>

::right::

<div class="tables">
<DbTable class="employees" caption="employees" :head="['id', 'name', 'department', 'supervisor_id']" :rows="employees" />
<DbTable class="output" caption="Output" :head="['step', 'employee_id']" :rows="output" />
</div>

<style>
/* The data, and under it the output; room on the right for the arrows */
.tables {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  padding-right: 32px;
}
/* The output's rows appear step by step: each cell draws its own rules, so
   the rows still hidden show none */
.tables :deep(.output table) {
  border-collapse: separate;
  border-spacing: 0;
}
</style>

---
layout: default
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'
import { chips, tintIn } from './tints'

// Who follows whom: Anna → Ben → Clara → Anna is a cycle. Outputs checked in
// PostgreSQL 16 (with UNION ALL, the first rows of an endless output).
const follows = [['Anna', 'Ben'], ['Ben', 'Clara'], ['Clara', 'Anna'], ['Clara', 'Dave']]
const nodes = [
  { name: 'Anna', x: 30, y: 16 },
  { name: 'Ben', x: 150, y: 16 },
  { name: 'Clara', x: 90, y: 82 },
  { name: 'Dave', x: 210, y: 82 },
]
const edges: [string, string][] = [['Anna', 'Ben'], ['Ben', 'Clara'], ['Clara', 'Anna'], ['Clara', 'Dave']]
const all = [['Anna'], ['Ben'], ['Clara'], ['Anna'], ['Dave'], ['Ben'], ['…']]
const distinct = [['Anna'], ['Ben'], ['Clara'], ['Dave']]

const tl = useTl()
onMounted(() => {
  // (the cycle, the data and the query are there from the start)
  tl.step()
    // click 1: with UNION ALL, the names on the cycle come again and again
    // (red from their second time on)
    .fadeIn('.cyc li:nth-child(2), .flow-all, .out-all')
    .fromTo(...tintIn(chips('.out-all', [4, 6], 1), 'red'), '<')
    .step()
    // click 2: without ALL, rows found before are dropped, and the recursion
    // stops
    .to('.mark-all', { opacity: 0, duration: 0.4 })
    .fadeIn('.cyc li:nth-child(3), .out-union', {}, '<')
    .step()
})
</script>

# Graph Queries (3)

<div class="aside">
<MiniGraph :nodes="nodes" :edges="edges" :width="240" :height="98" />
</div>

<div class="cyc">

## 3.3 Cycles

- Graphs can contain cycles: Anna → Ben → Clara → Anna
- With `{sql} UNION ALL`, the recursion follows the cycle forever
- `{sql} UNION` discards rows that were found before, so the recursion stops
  - Only exact duplicates are discarded: with a `{sql} step` column, every row is new

</div>

<div class="pipeline bullet-indent">
<DbTable caption="follows" :head="['follower', 'followee']" :rows="follows" />
<FlowArrow />

```sql
WITH RECURSIVE ⟦cte:reachable⟧ (name) AS (
    SELECT 'Anna'
    UNION ⟦all:ALL⟧
    SELECT f.followee
    FROM ⟦cte:reachable⟧ r
    JOIN follows f ON f.follower = r.name
)
SELECT * FROM ⟦cte:reachable⟧;
```

<FlowArrow class="flow-all" />
<div class="outs">
<DbTable class="out-all" caption="UNION ALL" code :head="['name']" :rows="all" />
<DbTable class="out-union" caption="UNION" code :head="['name']" :rows="distinct" />
</div>
</div>

<style>
/* Input → query → outputs, read left to right (as in week 4) */
.pipeline {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 8px;
}
.outs {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}
</style>

---
layout: two-cols-header
columns: 55fr 45fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'

// The schemas: employees point to their supervisor; a like links a video to
// the user who likes it, a video to the user who uploaded it
const employees = [{ name: 'Employees', cols: ['id', 'name', 'supervisor_id'], x: 0, y: 0, w: 140 }]
const employeeLinks = [{ from: ['Employees', 'supervisor_id'], to: ['Employees', 'id'], out: 'r', in: 'r', via: 160 }]
const social = [
  { name: 'Likes', cols: ['video_id', 'user_id'], x: 16, y: 0, w: 120 },
  { name: 'Videos', cols: ['id', 'uploader_id'], x: 200, y: 56, w: 130 },
  { name: 'Users', cols: ['id', 'name'], x: 16, y: 150, w: 120 },
]
const socialLinks = [
  { from: ['Likes', 'video_id'], to: ['Videos', 'id'], out: 'r', in: 'l', via: 168 },
  { from: ['Videos', 'uploader_id'], to: ['Users', 'id'], out: 'l', in: 'r', via: 168 },
  { from: ['Likes', 'user_id'], to: ['Users', 'id'], out: 'l', in: 'l', via: 2 },
]

const tl = useTl()

onMounted(() => {
  // (graph queries beyond graph databases, and two schemas with a graph in
  // them, are there from the start)
  tl.step()
    // click 1: pre-process the data into a graph with a CTE, then recurse
    // over it: the query, without RECURSIVE for now
    .fadeIn('.own > ul > li:nth-child(2)')
    .step()
    // click 2: RECURSIVE belongs at the start all the same
    .fadeIn('.mark-recursive')
    .fadeIn('.recursive-note', {}, '<')
    .step()
})
</script>

# Graph Queries (4)

::left::

<div class="own">

## 3.4 Building Your Own Graphs

- Graph queries are not just limited to graph databases!
- Use CTEs to pre-process your data into a graph, then use recursive CTEs to process it

  ```sql
  WITH ⟦recursive:RECURSIVE⟧ ⟦cte:social_graph⟧ AS (
      SELECT DISTINCT u1.id AS uploader, u2.id AS liker
      FROM users u1
      INNER JOIN videos v ON u1.id = v.uploader_id
      INNER JOIN likes l ON v.id = l.video_id
      INNER JOIN users u2 ON l.user_id = u2.id
  ), ⟦cte:all_connected_users⟧ AS (
      … -- our recursive query
  ) …
  ```

<div class="recursive-note bullet-indent">

The `{sql} RECURSIVE` keyword is specified at the beginning, even when the first CTE is not recursive!

</div>
</div>

::right::

<div class="schemas">
<SchemaDiagram class="schema-employees" :tables="employees" :links="employeeLinks" :width="170" :height="96" />
<SchemaDiagram class="schema-social" :tables="social" :links="socialLinks" :width="332" :height="220" />
</div>

<style>
.schemas {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
}
</style>

---
layout: default
---

# Summary

<div class="table-w summary">

|  | Simple CTE | Recursive CTE |
| --- | --- | --- |
| Syntax | `{sql} WITH name AS (query)` | `{sql} WITH RECURSIVE name AS (anchor UNION [ALL] recursive)` |
| Evaluated | materialized once, or folded into the parent query | anchor clause once, then the recursive clause on the last iteration’s rows, until it returns none |
| Used for | readable multi-step queries, reusing intermediate results | hierarchies and graphs, iterative calculations |

</div>

<div class="h-4" />

::takeaway
CTEs split a query into named steps; with `{sql} RECURSIVE`, a step can build on its own result.
::

<div class="reading">

**Further reading:** Radim Marek, [Good CTE, bad CTE](https://boringsql.com/posts/good-cte-bad-cte/) (2026): when PostgreSQL materializes a CTE and when it folds it into the query, and what that costs

</div>

<style>
.reading {
  margin-top: 20px;
}
.summary td:first-child {
  font-weight: 600;
}
/* each syntax on one line (the inline code keeps its spaces, so it wraps
   there unless told not to; as in week 3) */
.summary td code {
  white-space: pre;
}
</style>
