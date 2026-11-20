<script setup lang="ts">
import { ACCENT, TINT } from '../tints'

// How a recursive CTE runs, as rows (bars): the anchor clause
// gives the rows of iteration 1 (teal); the recursive clause turns the rows of
// each iteration into those of the next (purple), until an iteration returns no
// rows (dashed); the result is all rows together. Drawn at canvas size, so the
// theme's text sizes fit. Groups for a slide's timeline: .ic-anchor, .ic-rec,
// .ic-result.
const W = 56 // a row's width
const H = 12 // a row's height
const STEP = 16 // row pitch
const MID = 44 // the arrows' line
const boxes = [
  { x: 132, rows: [TINT.teal] },
  { x: 280, rows: [TINT.purple, TINT.purple] },
  { x: 428, rows: [TINT.purple] },
  { x: 576, rows: [] as string[] },
]
const result = { x: 684, rows: [TINT.teal, TINT.purple, TINT.purple, TINT.purple] }
const top = (n: number) => MID - (Math.max(n, 1) * STEP - (STEP - H)) / 2
const arrow = (x0: number, x1: number) => `M${x0} ${MID}H${x1}M${x1 - 5} ${MID - 4.5}l5 4.5-5 4.5`
const CAP = MID + 30 // the captions' baseline
// (the labels sit above the arrows, clear of the tallest box)
</script>

<template>
  <svg class="ic" viewBox="0 0 740 100" width="740" height="100">
    <g class="ic-anchor">
      <path class="ic__arrow" :d="arrow(4, boxes[0].x - 8)" :style="{ stroke: ACCENT.teal }" />
      <text class="ic__label" :x="(boxes[0].x - 4) / 2" :y="MID - 20" :fill="ACCENT.teal">anchor clause</text>
      <rect :x="boxes[0].x" :y="top(1)" :width="W" :height="H" rx="2" :fill="boxes[0].rows[0]" />
      <text class="ic__cap" :x="boxes[0].x + W / 2" :y="CAP">iteration 1</text>
    </g>
    <g class="ic-rec">
      <template v-for="(b, i) in boxes.slice(1)" :key="i">
        <path class="ic__arrow" :d="arrow(boxes[i].x + W + 8, b.x - 8)" :style="{ stroke: ACCENT.purple }" />
        <text class="ic__label" :x="(boxes[i].x + W + b.x) / 2" :y="MID - 20" :fill="ACCENT.purple">recursive clause</text>
        <rect v-for="(fill, j) in b.rows" :key="j" :x="b.x" :y="top(b.rows.length) + j * STEP" :width="W" :height="H" rx="2" :fill="fill" />
        <rect v-if="!b.rows.length" class="ic__empty" :x="b.x" :y="top(1)" :width="W" :height="H" rx="2" />
        <text class="ic__cap" :x="b.x + W / 2" :y="CAP">{{ b.rows.length ? `iteration ${i + 2}` : 'no rows: stop' }}</text>
      </template>
    </g>
    <g class="ic-result">
      <line class="ic__rule" :x1="result.x - 24" :x2="result.x - 24" y1="6" y2="94" />
      <rect v-for="(fill, j) in result.rows" :key="j" :x="result.x" :y="top(result.rows.length) + j * STEP" :width="W" :height="H" rx="2" :fill="fill" />
      <text class="ic__cap" :x="result.x + W / 2" :y="CAP + 18">result</text>
    </g>
  </svg>
</template>

<style scoped>
.ic {
  display: block;
  overflow: visible;
}
.ic rect {
  stroke: var(--db-table-rule);
  stroke-width: 0.75;
}
.ic .ic__empty {
  fill: none;
  stroke-dasharray: 3 2.5;
}
.ic__arrow {
  fill: none;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.ic__rule {
  stroke: var(--db-table-rule);
  stroke-dasharray: 3 3;
}
.ic__label,
.ic__cap {
  font-size: var(--db-fs-table);
  text-anchor: middle;
}
.ic__label {
  font-family: var(--slidev-code-font-family);
}
.ic__cap {
  fill: var(--db-text);
}
</style>
