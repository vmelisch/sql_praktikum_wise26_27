<script setup lang="ts">
import type { Tint } from '../tints'
import { TINT } from '../tints'

// A table from data, styled by the theme like a Markdown table, with hooks for
// the slide timelines (as in week 4): row i (1-based) has class r<i>, column j
// class c<j>, and every value sits in a .chip, the small rounded label that
// carries a tint instead of colouring the whole cell. `tints` colours the chips
// of a row, in the columns `tintCols` (1-based) or in all of them. `caption`
// and the column heads may contain markup, e.g. a CTE's name as
// <code class="cte">factorial</code>; `null` in `rows` is shown as NULL. `code`
// sets the caption in the code font (for an operator such as UNION ALL). `html`
// shows the values as markup (a cell that a slide's timeline changes).
const props = withDefaults(defineProps<{
  caption?: string
  head: string[]
  rows: (string | number | null)[][]
  tints?: (Tint | null)[]
  tintCols?: number[]
  code?: boolean
  html?: boolean
}>(), { caption: '', tints: () => [], tintCols: () => [], code: false, html: false })

const tintOf = (i: number, j: number) => {
  const t = props.tints[i]
  const marked = !props.tintCols.length || props.tintCols.includes(j + 1)
  return t && marked ? { backgroundColor: TINT[t] } : undefined
}
</script>

<template>
  <div class="dbt">
    <p v-if="props.caption">
      <span class="table-caption" :class="{ 'dbt__code': props.code }" v-html="props.caption" />
    </p>
    <table>
      <thead>
        <tr>
          <th v-for="(h, j) in props.head" :key="j" :class="`c${j + 1}`" v-html="h" />
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in props.rows" :key="i" :class="`r${i + 1}`">
          <td v-for="(cell, j) in row" :key="j" :class="`c${j + 1}`">
            <span v-if="props.html" class="chip" :class="{ 'chip--null': cell === null }" :style="tintOf(i, j)" v-html="cell ?? 'NULL'" />
            <span v-else class="chip" :class="{ 'chip--null': cell === null }" :style="tintOf(i, j)">{{ cell ?? 'NULL' }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
/* A faint zebra (as in weeks 3 and 4): on the theme's grey rows the chips'
   tints hardly show. */
.dbt {
  --db-table-stripe: #f2f2f2;
  display: grid;
  grid-template-columns: max-content;
}
.dbt table {
  width: 100%;
}
/* Even rows get an explicit white, so a colour tween starts from white rather
   than from transparent black. */
.dbt tbody tr:nth-child(even) {
  background-color: #fff;
}
.dbt__code {
  font-family: var(--slidev-code-font-family);
}
/* A value's chip: clear until `tints` or a slide's timeline colours it. As
   high as the cell's line of text; the negative margin takes the padding back
   out of the layout, so the chip reaches into the cell's own padding and the
   table is exactly as wide as without chips. */
.chip {
  display: inline-block;
  margin: 0 -0.45em;
  padding: 0 0.45em;
  border-radius: 0.75em;
  line-height: 1.4;
}
/* NULL in the SQL constant colour, in the code font, as inline `NULL` is */
.chip--null {
  font-family: var(--slidev-code-font-family);
  font-size: 0.85em;
  color: #fe640b;
}
</style>
