---
theme: tud-db
title: "Week 8: JSON in SQL"
layout: cover
---

# Week 8:<br>JSON in SQL

Data Management Lab, Winter Semester 2026/27

<SlidesQr class="cover-qr" />

---
layout: two-cols-header
columns: 52fr 48fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useSlide, useTl } from 'slidev-addon-gsap'
import { FADED, markColor, markReset, outside } from './tints'

const tl = useTl()
const slide = useSlide()

onMounted(() => {
  const root = slide.value!
  const reset = markReset(root, '.mark-o, .mark-a')
  // click 1: the object in the document (teal, the rest fades); click 2: the
  // array (purple); click 3: the whole document again, and what JSON is for
  const show = (mark: string, color: 'teal' | 'purple') => tl
    .to(outside(root, '.doc', mark), { opacity: FADED, duration: 0.4 })
    .to([...root.querySelectorAll<HTMLElement>(mark)], { opacity: 1, duration: 0.4 }, '<')
    .to(...markColor(mark, color), '<')
  tl.step()
  show('.mark-o', 'teal').step()
  show('.mark-a', 'purple')
    .to(...markReset(root, '.mark-o'), '<')
    .to(outside(root, '.doc', '.mark-a'), { opacity: FADED, duration: 0.4 }, '<')
    .step()
  tl.to([...root.querySelectorAll<HTMLElement>('.doc pre .line > *')], { opacity: 1, duration: 0.4 })
    .to(...reset, '<')
    .fadeIn('.db-takeaway', {}, '<')
    .step()
})
</script>

# Introduction to JSON

::left::

## JSON building blocks

- Object: unordered key-value pairs
  - e.g., `{json} {"name": "Daniel Krueger", "salary": 4867}`
- Array: ordered list of values
  - e.g., `{json} ["Python", "SQL", "C++"]`
- Values can be: string, number, `null`, object, array

<div class="doc bullet-indent">

```json
{
  "name": "Daniel Krueger",
  "salary": 4867,
  "city": "Dresden",
  "performance": ⟦o:{"rating": 4, "projects": 7, "reviews": 12}⟧,
  "skills": ⟦a:["Python", "SQL", "C++"]⟧
}
```

</div>

::right::

## Idea

- Relational tables need a fixed schema, i.e. every row has the same columns
- Some data is semi-structured, e.g., some employees have many skills, some don't
- JSON allows to store a flexible document inside a single column

::takeaway
JSON support is varying by database vendors!
::

---
layout: two-cols-header
columns: 52fr 48fr
---

<script setup lang="ts">
const emp = [
  [1, '{"name": "Daniel Krueger", "salary": 4867, …}'],
  [2, '{"name": "Sofia Weber", "salary": 6074, …}'],
  [3, '{"name": "Lukas Brandt", "salary": 3854, …}'],
  [4, '{"name": "Amelie Fischer", "salary": 5291, …}'],
]
</script>

# JSON in PostgreSQL

::left::

## How is JSON stored?

- As a column value: One JSON document per row
- PostgreSQL offers two types: `{sql} json` and `{sql} jsonb`

## Performance

- `{sql} jsonb` reads are faster
  - no repeated parsing + supports indexes (e.g., GIN)
- `{sql} json` writes are faster
  - stores original text as-is, so less processing during insert/update
- Use `{sql} jsonb` by default (focus of this lecture)

::right::

<div class="tables">
<div>
<DbTable :head="['id', 'profile']" :rows="emp" />
<p class="table-footer">Tab. 1: Employees</p>
</div>
<div>

|  | `{sql} json` | `{sql} jsonb` |
| --- | --- | --- |
| Storage | Raw text | Parsed binary structure |
| Access | Re-parses text every time | Reads pre-parsed structure |
| Indexable | No | Yes |
| Operators | Limited | Full set |

<p class="table-footer">Tab. 2: <code>json</code> vs. <code>jsonb</code></p>
</div>
</div>

<style>
.tables {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
</style>

---
layout: two-cols-header
columns: 54fr 46fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'

const emp = [
  [1, '{"name": "Daniel Krueger", "salary": 4867, …}'],
  [2, '{"name": "Sofia Weber", "salary": 6074, …}'],
  [3, '{"name": "Lukas Brandt", "salary": 3854, …}'],
  [4, '{"name": "Amelie Fischer", "salary": 5291, …}'],
]

const tl = useTl()
onMounted(() => {
  // the notes on the query's output, then on the comparison in WHERE
  tl.step()
    .fadeIn('.mark-c1, .mark-c2')
    .step()
    .fadeIn('.mark-c3, .mark-c4')
    .step()
})
</script>

# Access Operators (1)

::left::

## Simple Access

- Accessing individual JSON fields
  - `{sql} ->` returns `{sql} jsonb` (keeps JSON typing)
  - `{sql} ->>` returns `{sql} text` (plain value)

<div class="bullet-indent">

```sql
SELECT
  profile ->  'city' AS arrow1,  ⟦c1:-- "Dresden" (jsonb)⟧
  profile ->> 'city' AS arrow2   ⟦c2:-- Dresden (text)⟧
FROM employees WHERE id = 1;
```

</div>

## Usage in WHERE

- Typically `{sql} ->>` for string comparisons

<div class="bullet-indent">

```sql
SELECT
  profile ->> 'name'   AS name,
  profile ->> 'salary' AS salary
FROM employees
WHERE profile ->> 'name' = 'Amelie Fischer';
⟦c3:-- ->>  text  = text⟧
⟦c4:-- ->   jsonb = text  (error: invalid input syntax for type json)⟧
```

</div>

::right::

<div class="tables">
<div>
<DbTable :head="['id', 'profile']" :rows="emp" />
<p class="table-footer">Tab. 1: Employees</p>
</div>
<div>

## Casting values

- Use `{sql} ::int` to cast text to integers
- Needed for numeric `{sql} ORDER BY`, `{sql} AVG`, `{sql} >`, …

<div class="bullet-indent">

```sql
SELECT SUM(
  (profile ->> 'salary')::int)
FROM employees;
```

</div>
</div>
</div>

<style>
.tables {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 100%;
}
</style>

---
layout: two-cols-header
columns: 54fr 46fr
codeSize: "calc(10 * var(--db-pt))"
---

# Access Operators (2)

::left::

## Path Access

- For nested access, two styles
  - Chain: `{sql} profile -> 'performance' ->> 'reviews'`
  - Path: `{sql} profile #>> '{performance,reviews}'`
- Are more concise for deep nesting
- Array elements are addressed by index, counting from 0
  - e.g., `{sql} profile -> 'skills' ->> 0` returns Python

## Summary

- The 4 access operators

<div class="bullet-indent table-w">

|  | Returns `{sql} jsonb` | Returns `{sql} text` |
| --- | --- | --- |
| by key/index | `{sql} ->` | `{sql} ->>` |
| by path | `{sql} #>` | `{sql} #>>` |

</div>

::right::

```json
{
  "name": "Daniel Krueger",
  "salary": 4867,
  "city": "Dresden",
  "performance": {
    "rating": 4, "projects": 7, "reviews": 12
  },
  "skills": ["Python", "SQL", "C++"]
}
```

---
layout: two-cols-header
columns: 56fr 44fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
const emp = [
  [1, '{"name": "Daniel Krueger", "city": "Dresden", …}'],
  [2, '{"name": "Sofia Weber", "city": "Berlin", …}'],
  [3, '{"name": "Lukas Brandt", "city": "Munich", …}'],
  [4, '{"name": "Amelie Fischer", "city": "Berlin", …}'],
]
</script>

# Existence Operators (1)

::left::

## Containment `@>`

- "Does the left side contain the right side"
  - On an object: e.g. all employees living in Berlin

    ```sql
    SELECT profile -> 'name' AS name
    FROM employees
    WHERE profile @> '{"city": "Berlin"}';
    ```

  - On an array, e.g. all employees who speak Python AND SQL

    ```sql
    SELECT profile -> 'name' AS name
    FROM employees
    WHERE profile -> 'skills' @> '["Python", "SQL"]';
    ```

::right::

<DbTable :head="['id', 'profile']" :rows="emp" />
<p class="table-footer">Tab. 1: Employees</p>

---
layout: two-cols-header
columns: 56fr 44fr
codeSize: "calc(10 * var(--db-pt))"
---

# Existence Operators (2)

::left::

## Key existence `?`

- Does a key exist in an object, or a string among the elements of an array?
- Only on the level of the value it is applied to

<div class="bullet-indent">

```sql
SELECT profile ->> 'name' AS name
FROM employees
WHERE profile -> 'performance' ? 'rating';
-- Daniel Krueger

SELECT profile ->> 'name' AS name
FROM employees
WHERE profile -> 'skills' ?| array['Java', 'C++'];
-- Daniel Krueger, Sofia Weber

SELECT profile ->> 'name' AS name
FROM employees
WHERE profile -> 'skills' ?& array['Python', 'SQL'];
-- Daniel Krueger, Amelie Fischer
```

</div>

::right::

<div class="table-w">

| Operator | True if … |
| --- | --- |
| `{sql} ?` | the key or element exists |
| `{sql} ?\|` | any of the keys or elements exists |
| `{sql} ?&` | all of the keys or elements exist |

</div>

---
layout: two-cols-header
columns: 50fr 50fr
codeSize: "calc(10 * var(--db-pt))"
---

# Indexing `jsonb`

::left::

## GIN index

- One index over the whole document supports `{sql} @>`, `{sql} ?`, `{sql} ?|` and `{sql} ?&`

<div class="bullet-indent">

```sql
CREATE INDEX ON employees USING GIN (profile);
```

</div>

- A comparison on an extracted value does not use it: index that expression instead (B-tree)

<div class="bullet-indent">

```sql
CREATE INDEX ON employees ((profile ->> 'city'));
```

</div>

- Only `{sql} jsonb` can be indexed this way

::right::

<div class="table-w">

| Condition | Index | Plan |
| --- | --- | --- |
| `{sql} profile @> '{"city": "Berlin"}'` | GIN | Bitmap Index Scan |
| `{sql} profile ->> 'city' = 'Berlin'` | GIN | Seq Scan |
| `{sql} profile ->> 'city' = 'Dresden'` | B-tree | Bitmap Index Scan |

</div>

<p class="table-footer">Plans from PostgreSQL 16: 200,000 documents, five cities</p>

---
layout: default
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'

const tl = useTl()
onMounted(() => {
  // the way out of the problem
  tl.step().fadeIn('.solution').step()
})
</script>

# Unnesting functions (1)

## Motivation

- So far: Scalar field access, e.g., `{sql} profile -> 'name'`
- What about accessing arrays?
  - e.g., counting the skills per employee (`{json} "skills": ["Python", "SQL", "C++"]`)
- … or objects with dynamic keys?
  - e.g., listing performance per employee (`{json} "performance": {"rating": 4, "projects": 7, "reviews": 12}`)
- Problem: A fixed-key `{sql} ->>` can't iterate over unknown/variable contents

<div class="solution">

- Solution: Turn multi-element JSON structures into rows

</div>

---
layout: two-cols-grid
columns: 60fr 40fr
codeSize: "calc(10 * var(--db-pt))"
---

# Unnesting functions (2)

::grid::

<div>

## `{sql} jsonb_array_elements`

- Used to unpack over arrays
- Returns one row per array element
  - e.g.,

    ```sql
    SELECT jsonb_array_elements(
      '["Python", "SQL", "C++"]'::jsonb) AS skill;
    ```

</div>

<div class="self-center">

<DbTable :head="['skill']" :rows="[['&quot;Python&quot;'], ['&quot;SQL&quot;'], ['&quot;C++&quot;']]" />

</div>

<div>

## `{sql} jsonb_each`

- Used to unpack JSON objects
- Returns one row per key-value pair as two columns
  - e.g.,

    ```sql
    SELECT * FROM jsonb_each(
      '{"rating": 4, "projects": 7, "reviews": 12}'::jsonb);
    ```

- Both are set-returning functions
- How to expand e.g., skills per employee?

</div>

<div class="self-center">

<DbTable :head="['key', 'value']" :rows="[['rating', 4], ['reviews', 12], ['projects', 7]]" />

</div>

---
layout: two-cols-header
columns: 52fr 48fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'
import { linkRows } from './rowlink'

// The skills of the four employees; the result of the query (checked in
// PostgreSQL 16)
const emp = [
  [1, '{"skills": ["Python", "SQL", "C++"], …}'],
  [2, '{"skills": ["Java"], …}'],
  [3, '{"skills": [], …}'],
  [4, '{"skills": ["Python", "SQL"], …}'],
]
const out = [
  ['Daniel Krueger', 'Python'], ['Daniel Krueger', 'SQL'], ['Daniel Krueger', 'C++'],
  ['Sofia Weber', 'Java'], ['Amelie Fischer', 'Python'], ['Amelie Fischer', 'SQL'],
]

const tl = useTl()
onMounted(() => {
  // the employees one after the other, each with the rows it produces
  linkRows(tl, [{ inp: 1, rows: [1, 2, 3] }, { inp: 2, rows: [4] }, { inp: 3, rows: [] }, { inp: 4, rows: [5, 6] }], 4, 6)
})
</script>

# Unnesting functions (3)

::left::

## Unnest a column for every row (1)

- Example: Unnest "skills" per employee

<div class="bullet-indent">

```sql
SELECT
  e.profile ->> 'name' AS name,
  _skill #>> '{}'      AS skill  ⟦c:-- the string without its quotes⟧
FROM employees e,
  LATERAL jsonb_array_elements(e.profile -> 'skills') AS _skill;
```

</div>

- Referencing another table's column from a function in `{sql} FROM` requires `{sql} LATERAL`

<div class="inp-table">
<p><span class="table-caption">employees</span></p>
<div class="tbl inp">
<DbTable :head="['id', 'profile']" :rows="emp" />
<div class="bar" />
</div>
</div>

::right::

<div class="result">
<p><span class="table-caption">Result</span></p>
<div class="tbl res">
<DbTable :head="['name', 'skill']" :rows="out" />
<div class="bar" />
</div>
<p class="note">An employee with an empty array (id 3) produces no rows.</p>
</div>

<style>
.tbl .bar {
  opacity: 0;
}
.inp .bar {
  --n: 1;
}
.inp-table {
  margin-top: 6px;
}
.note {
  margin-top: 8px;
}
</style>

---
layout: two-cols-header
columns: 52fr 48fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'
import { linkRows } from './rowlink'

// The performance of the four employees; the result of the query (checked in
// PostgreSQL 16; jsonb keeps the keys of an object ordered by length, then
// alphabetically, so that is the order the rows come in)
const emp = [
  [1, '{"performance": {"rating": 4, "projects": 7, "reviews": 12}, …}'],
  [2, '{"performance": {"evaluations": 6}, …}'],
  [3, '{"performance": {}, …}'],
  [4, '{"performance": {"evaluations": 3}, …}'],
]
const out = [
  ['Daniel Krueger', 'rating', 4], ['Daniel Krueger', 'reviews', 12], ['Daniel Krueger', 'projects', 7],
  ['Sofia Weber', 'evaluations', 6], ['Amelie Fischer', 'evaluations', 3],
]

const tl = useTl()
onMounted(() => {
  linkRows(tl, [{ inp: 1, rows: [1, 2, 3] }, { inp: 2, rows: [4] }, { inp: 3, rows: [] }, { inp: 4, rows: [5] }], 4, 5)
})
</script>

# Unnesting functions (4)

::left::

## Unnest a column for every row (2)

- Example: Unnest "performance" per employee

<div class="bullet-indent">

```sql
SELECT
  e.profile ->> 'name' AS name,
  kv.key               AS discipline,
  (kv.value)::int      AS cnt
FROM employees e,
  LATERAL jsonb_each(e.profile -> 'performance') AS kv;
```

</div>

<div class="inp-table">
<p><span class="table-caption">employees</span></p>
<div class="tbl inp">
<DbTable :head="['id', 'profile']" :rows="emp" />
<div class="bar" />
</div>
</div>

::right::

<div class="result">
<p><span class="table-caption">Result</span></p>
<div class="tbl res">
<DbTable :head="['name', 'discipline', 'cnt']" :rows="out" />
<div class="bar" />
</div>
<p class="note">An employee with an empty object (id 3) produces no rows.</p>
</div>

<style>
.tbl .bar {
  opacity: 0;
}
.inp .bar {
  --n: 1;
}
.inp-table {
  margin-top: 6px;
}
.note {
  margin-top: 8px;
}
</style>

---
layout: two-cols-header
columns: 56fr 44fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
const stats = [[1, 'Daniel Krueger', 4, 7], [2, 'Sofia Weber', 8, 6]]
</script>

# Constructing JSON (1)

::left::

## `{sql} jsonb_build_object`

- Builds a JSON object from columns
- Nest calls to build nested objects
- Syntax: `{sql} jsonb_build_object('key1', val1, 'key2', val2, …)`
- Example:

<div class="bullet-indent">

```sql
SELECT jsonb_build_object(
         'name', e.name,
         'perf', jsonb_build_object(
                   'rating',   e.rating,
                   'projects', e.projects)) AS doc
FROM employee_stats e WHERE id = 1;
```

</div>

- Result:

<div class="bullet-indent">

```json
{"name": "Daniel Krueger", "perf": {"rating": 4, "projects": 7}}
```

</div>

::right::

<DbTable caption="employee_stats" :head="['id', 'name', 'rating', 'projects']" :rows="stats" />

---
layout: two-cols-header
columns: 54fr 46fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'

// The result of the query on the four employees (checked in PostgreSQL 16)
const out = [
  ['Berlin', '["Amelie Fischer", "Sofia Weber"]'],
  ['Dresden', '["Daniel Krueger"]'],
  ['Munich', '["Lukas Brandt"]'],
]

const tl = useTl()
onMounted(() => {
  tl.step().fadeIn('.result').step()
})
</script>

# Constructing JSON (2)

::left::

## `{sql} jsonb_agg`

- Aggregates many rows into one JSON array
- Supports `{sql} DISTINCT`, `{sql} ORDER BY` and `{sql} FILTER (WHERE …)` inside
- Example: "Get employees per city"

<div class="bullet-indent">

```sql
SELECT profile ->> 'city' AS city,
       jsonb_agg(
         profile ->> 'name'
         ORDER BY profile ->> 'name'
       ) AS members
FROM employees
GROUP BY profile ->> 'city';
```

</div>

::right::

<div class="result">
<p><span class="table-caption">Result</span></p>
<DbTable :head="['city', 'members']" :rows="out" />
</div>

---
layout: default
codeSize: "calc(10 * var(--db-pt))"
---

# Constructing JSON (3)

## `{sql} jsonb_object_agg`

- Aggregates key-value rows into one JSON object (what `{sql} jsonb_each` takes apart)
- Example: "Count the employees per city"

<div class="bullet-indent">

```sql
SELECT jsonb_object_agg(city, n) AS employees_per_city
FROM (
  SELECT profile ->> 'city' AS city, COUNT(*) AS n
  FROM employees
  GROUP BY city
) AS t;
```

</div>

- Result:

<div class="bullet-indent">

```json
{"Berlin": 2, "Munich": 1, "Dresden": 1}
```

</div>

---
layout: default
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'

const tl = useTl()
onMounted(() => {
  // the conclusion, once the table has been read
  tl.step().fadeIn('.db-takeaway').step()
})
</script>

# Summary

<div class="table-w">

| Task | Operators and functions |
| --- | --- |
| Access a value | `{sql} ->`, `{sql} ->>`, `{sql} #>`, `{sql} #>>` |
| Test a document | `{sql} @>`, `{sql} ?`, `{sql} ?\|`, `{sql} ?&` |
| Unnest into rows | `{sql} jsonb_array_elements`, `{sql} jsonb_each` (in `{sql} LATERAL`) |
| Construct JSON | `{sql} jsonb_build_object`, `{sql} jsonb_agg`, `{sql} jsonb_object_agg` |
| Index | `{sql} GIN` on the document, B-tree on an extracted value |

</div>

::takeaway
A `{sql} jsonb` column keeps flexible documents next to the relational data: query them with these operators, index them with GIN.
::
