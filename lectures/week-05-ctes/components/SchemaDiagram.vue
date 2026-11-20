<script setup lang="ts">
import { computed, useId } from 'vue'

// A schema diagram: tables as boxes (the table's name over its columns) and
// foreign keys as arrows from a column to the column it references. Geometry
// in canvas px; the SVG is drawn at that size, so text sizes from the theme
// fit it. An arrow leaves its column on side `out` ('l' or 'r' of the box),
// runs horizontally to x = `via`, vertically to the referenced column's row,
// and enters that box on side `in`.
interface Table { name: string, cols: string[], x: number, y: number, w: number }
interface Link { from: [string, string], to: [string, string], out: 'l' | 'r', in: 'l' | 'r', via: number }

const props = defineProps<{
  tables: Table[]
  links: Link[]
  width: number
  height: number
}>()

const HEAD = 26 // header row (the table's name)
const ROW = 22 // one column
const R = 6 // corner radius of the boxes and the arrows' bends

const arrowId = `sd-arrow-${useId()}`
const byName = computed(() => new Map(props.tables.map(t => [t.name, t])))
const boxHeight = (t: Table) => HEAD + t.cols.length * ROW

/** The y of the middle of column `col`'s row in table `name`. */
function rowY(name: string, col: string): number {
  const t = byName.value.get(name)!
  return t.y + HEAD + (t.cols.indexOf(col) + 0.5) * ROW
}
function sideX(name: string, side: 'l' | 'r'): number {
  const t = byName.value.get(name)!
  return side === 'l' ? t.x : t.x + t.w
}

/** An orthogonal polyline with rounded bends, as an SVG path. */
function rounded(pts: [number, number][]): string {
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1]
    const [x, y] = pts[i]
    const [nx, ny] = pts[i + 1]
    const r = Math.min(R, Math.hypot(x - px, y - py) / 2, Math.hypot(nx - x, ny - y) / 2)
    const before: [number, number] = [x - Math.sign(x - px) * r, y - Math.sign(y - py) * r]
    const after: [number, number] = [x + Math.sign(nx - x) * r, y + Math.sign(ny - y) * r]
    d += ` L${before[0]} ${before[1]} Q${x} ${y} ${after[0]} ${after[1]}`
  }
  const [lx, ly] = pts[pts.length - 1]
  return `${d} L${lx} ${ly}`
}

const paths = computed(() => props.links.map((l) => {
  const y0 = rowY(...l.from)
  const y1 = rowY(...l.to)
  return rounded([
    [sideX(l.from[0], l.out), y0],
    [l.via, y0],
    [l.via, y1],
    [sideX(l.to[0], l.in), y1],
  ])
}))

/** The outline of a box's header: rounded at the top, square at the bottom. */
function headPath(t: Table): string {
  const { x, y, w } = t
  return `M${x} ${y + HEAD} V${y + R} Q${x} ${y} ${x + R} ${y} H${x + w - R} Q${x + w} ${y} ${x + w} ${y + R} V${y + HEAD} Z`
}
</script>

<template>
  <svg class="schema" :viewBox="`0 0 ${props.width} ${props.height}`" :width="props.width" :height="props.height">
    <defs>
      <marker :id="arrowId" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 1L9 5L0 9z" class="schema__head" />
      </marker>
    </defs>
    <g v-for="t in props.tables" :key="t.name">
      <rect :x="t.x" :y="t.y" :width="t.w" :height="boxHeight(t)" :rx="R" class="schema__box" />
      <path :d="headPath(t)" class="schema__header" />
      <line
        v-for="(c, i) in t.cols" :key="c"
        :x1="t.x" :x2="t.x + t.w" :y1="t.y + HEAD + i * ROW" :y2="t.y + HEAD + i * ROW"
        class="schema__rule"
      />
      <text :x="t.x + t.w / 2" :y="t.y + HEAD / 2" class="schema__name">{{ t.name }}</text>
      <text
        v-for="(c, i) in t.cols" :key="c"
        :x="t.x + t.w / 2" :y="t.y + HEAD + (i + 0.5) * ROW"
        class="schema__col"
      >{{ c }}</text>
      <!-- the box's outline again on top, over the header's fill -->
      <rect :x="t.x" :y="t.y" :width="t.w" :height="boxHeight(t)" :rx="R" class="schema__outline" />
    </g>
    <path v-for="(d, i) in paths" :key="i" :d="d" class="schema__link" :marker-end="`url(#${arrowId})`" />
  </svg>
</template>

<style scoped>
/* Sizes and weights here, not as attributes on <text> (UnoCSS would turn a
   font-size attribute into a rem size). */
.schema {
  display: block;
  overflow: visible;
}
.schema__box {
  fill: #fff;
}
.schema__header {
  fill: #f2f2f2;
}
.schema__outline {
  fill: none;
  stroke: var(--db-text);
  stroke-width: 1.2;
}
.schema__rule {
  stroke: var(--db-table-rule);
  stroke-width: 1;
}
.schema__name,
.schema__col {
  text-anchor: middle;
  dominant-baseline: central;
  fill: var(--db-text-soft);
}
.schema__name {
  font-size: var(--db-fs-caption);
  font-weight: 700;
}
.schema__col {
  font-family: var(--slidev-code-font-family);
  font-size: var(--db-fs-table);
}
.schema__link {
  fill: none;
  stroke: var(--db-text);
  stroke-width: 1.5;
}
.schema__head {
  fill: var(--db-text);
}
</style>
