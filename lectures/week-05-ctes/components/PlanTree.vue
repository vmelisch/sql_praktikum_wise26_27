<script setup lang="ts">
import { computed } from 'vue'

// A query plan as PostgreSQL's EXPLAIN prints it, drawn as a chain of
// operators: the root at the top, each operator reading the one below it. Each
// node is an operator in the code font, optionally with a detail line (a
// Filter) under it, in a .plan__detail the slide's timeline can colour. Nodes from
// index `cte.from` on make up a materialized CTE: they sit in a dashed box
// labelled with the CTE's name (red, as CTE names are on every slide).
interface Node { op: string, detail?: string }
const props = defineProps<{
  caption?: string
  nodes: Node[]
  cte?: { name: string, from: number }
}>()

const main = computed(() => props.cte ? props.nodes.slice(0, props.cte.from) : props.nodes)
const inner = computed(() => props.cte ? props.nodes.slice(props.cte.from) : [])
// whether an operator reads another one (the edge then runs past its detail)
const through = (i: number, chain: Node[], more: boolean) => i < chain.length - 1 || more
</script>

<template>
  <div class="plan">
    <p v-if="props.caption">
      <span class="table-caption" v-html="props.caption" />
    </p>
    <template v-for="(n, i) in main" :key="i">
      <div v-if="i" class="plan__edge" />
      <div class="plan__node">
        <span class="plan__op">{{ n.op }}</span>
        <span v-if="n.detail" class="plan__detail" :class="{ 'plan__detail--through': through(i, main, inner.length > 0) }">{{ n.detail }}</span>
      </div>
    </template>
    <template v-if="inner.length">
      <div class="plan__edge" />
      <div class="plan__cte">
        <code class="plan__cte-name cte">CTE {{ props.cte!.name }}</code>
        <template v-for="(n, i) in inner" :key="i">
          <div v-if="i" class="plan__edge" />
          <div class="plan__node">
            <span class="plan__op">{{ n.op }}</span>
            <span v-if="n.detail" class="plan__detail" :class="{ 'plan__detail--through': through(i, inner, false) }">{{ n.detail }}</span>
          </div>
        </template>
      </div>
    </template>
  </div>
</template>

<style scoped>
.plan {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.plan p {
  margin: 0 0 2px;
}
/* An operator: its name, and its detail under it, in the code font */
.plan__node {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  font-family: var(--slidev-code-font-family);
  font-size: var(--db-fs-table);
  line-height: 1.5;
  white-space: nowrap;
}
.plan__op {
  padding: 1px 8px;
  border: 1px solid var(--db-table-rule);
  border-radius: 4px;
  background: #f2f2f2;
  color: var(--db-text-soft);
}
.plan__detail {
  margin-left: 16px;
  padding: 1px 0 0 12px;
  border-left: 1.5px solid transparent;
  color: var(--db-text);
}
/* (the edge to the operator below runs on past the detail) */
.plan__detail--through {
  border-left-color: var(--db-table-rule);
}
/* The edge from an operator to the one it reads, under its left end */
.plan__edge {
  width: 0;
  height: 10px;
  margin-left: 16px;
  border-left: 1.5px solid var(--db-table-rule);
}
/* A materialized CTE: computed as a whole, apart from the query that reads it */
.plan__cte {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 2px 10px 8px;
  border: 1.5px dashed var(--db-accent5);
  border-radius: 6px;
}
.plan__cte .plan__edge {
  margin-left: 16px;
}
.plan__cte-name {
  margin-bottom: 4px;
  font-size: var(--db-fs-table);
}
</style>
