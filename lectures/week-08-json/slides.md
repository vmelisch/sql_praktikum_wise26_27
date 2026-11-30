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

# Introduction to JSON

::left::

## JSON building blocks

- Object: unordered key-value pairs
  - e.g., `{json} {"name": "Daniel Krueger", "salary": 4867}`
- Array: ordered list of values
  - e.g., `{json} ["Python", "SQL", "C++"]`
- Values can be: string, number, `null`, object, array

<div class="bullet-indent">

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

</div>

::right::

## Idea

- Relational tables need a fixed schema, i.e. every row has the same columns
- Some data is semi-structured, e.g., some employees have many skills, some don't
- JSON allows to store a flexible document inside a single column

<v-click>

::takeaway
JSON support is varying by database vendors!
::

</v-click>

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
columns: 54fr 46fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'

// The employees: the skills of the first four; the result of the query
// (checked in PostgreSQL 16)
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
  tl.step().fadeIn('.result').step()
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
  _skill #>> '{}'      AS skill
FROM employees e,
  LATERAL jsonb_array_elements(e.profile -> 'skills') AS _skill;
```

</div>

- Referencing another table's column from a function in `{sql} FROM` requires `{sql} LATERAL`

::right::

<DbTable :head="['id', 'profile']" :rows="emp" />
<p class="table-footer">Tab. 1: Employees</p>

<div class="result">
<p><span class="table-caption">Result</span></p>
<DbTable :head="['name', 'skill']" :rows="out" />
</div>

---
layout: two-cols-header
columns: 54fr 46fr
codeSize: "calc(10 * var(--db-pt))"
---

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTl } from 'slidev-addon-gsap'

// The performance of the first four employees; the result of the query
// (checked in PostgreSQL 16; jsonb keeps the keys of an object ordered by
// length, then alphabetically, so that is the order the rows come in)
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
  tl.step().fadeIn('.result').step()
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

::right::

<DbTable :head="['id', 'profile']" :rows="emp" />
<p class="table-footer">Tab. 1: Employees</p>

<div class="result">
<p><span class="table-caption">Result</span></p>
<DbTable :head="['name', 'discipline', 'cnt']" :rows="out" />
</div>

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
