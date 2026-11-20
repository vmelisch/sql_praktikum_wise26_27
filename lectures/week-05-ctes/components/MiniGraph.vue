<script setup lang="ts">
import { computed, useId } from 'vue'

// A small directed graph: named nodes as pills (like the chips in the tables)
// and edges as straight arrows between their borders. Geometry in canvas px:
// each node is given by its centre. A node's pill has the class
// `node-<name>`, so a slide's timeline can tint it like a chip; an edge has
// the class `edge-<from>-<to>`.
interface GraphNode { name: string, x: number, y: number }
const props = withDefaults(defineProps<{
  nodes: GraphNode[]
  edges: [string, string][]
  width: number
  height: number
  nodeWidth?: number
}>(), { nodeWidth: 52 })

const NH = 22 // a pill's height
const GAP = 3 // between an arrow's ends and the pills
const marker = `mg-arrow-${useId()}`
const at = computed(() => new Map(props.nodes.map(n => [n.name, n])))

/** Where the ray from a pill's centre along (ux, uy) leaves the pill. */
function border(n: GraphNode, ux: number, uy: number): [number, number] {
  const t = Math.min(
    ux ? (props.nodeWidth / 2) / Math.abs(ux) : Infinity,
    uy ? (NH / 2) / Math.abs(uy) : Infinity,
  ) + GAP
  return [n.x + ux * t, n.y + uy * t]
}

const lines = computed(() => props.edges.map(([from, to]) => {
  const a = at.value.get(from)!
  const b = at.value.get(to)!
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const [ux, uy] = [(b.x - a.x) / len, (b.y - a.y) / len]
  const [x1, y1] = border(a, ux, uy)
  const [x2, y2] = border(b, -ux, -uy)
  return { key: `edge-${from}-${to}`, d: `M${x1} ${y1}L${x2} ${y2}` }
}))
</script>

<template>
  <svg class="mg" :viewBox="`0 0 ${props.width} ${props.height}`" :width="props.width" :height="props.height">
    <defs>
      <marker :id="marker" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M1 1.5L9 5L1 8.5z" class="mg__head" />
      </marker>
    </defs>
    <path v-for="l in lines" :key="l.key" :class="['mg__edge', l.key]" :d="l.d" :marker-end="`url(#${marker})`" />
    <g v-for="n in props.nodes" :key="n.name">
      <rect :class="['mg__node', `node-${n.name}`]" :x="n.x - props.nodeWidth / 2" :y="n.y - NH / 2" :width="props.nodeWidth" :height="NH" :rx="NH / 2" />
      <text class="mg__name" :x="n.x" :y="n.y + 4">{{ n.name }}</text>
    </g>
  </svg>
</template>

<style scoped>
.mg {
  display: block;
  overflow: visible;
}
.mg__node {
  fill: #fff;
  stroke: var(--db-table-rule);
  stroke-width: 1;
}
.mg__name {
  font-size: var(--db-fs-table);
  text-anchor: middle;
  fill: var(--db-text-soft);
}
.mg__edge {
  fill: none;
  stroke: var(--db-text);
  stroke-width: 1.5;
}
.mg__head {
  fill: var(--db-text);
}
</style>
