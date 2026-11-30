// The deck's highlight colours, as in weeks 1 to 4: the brand accents for text,
// and the same accents mixed with white for the chips that mark values in
// tables (see DbTable). A part of a query is highlighted by recolouring its
// text and fading the rest of the code, like Slidev's line highlighting; the
// table values that go with it get a chip in the matching tint. (No yellow
// text: it is unreadable on white.)
//
// On the grouping-sets slides the colours link a grouping set in the query to
// the rows it produces: teal, purple, blue and red for the first to the fourth
// grouping set of the example, in the code and in the output rows.
export const ACCENT = {
  teal: '#40b498', // --db-accent1
  blue: '#1f8299', // --db-accent3
  red: '#ea4f30', // --db-accent5
  purple: '#994781', // --db-accent6
} as const

export const TINT = {
  teal: '#c6e8e0', // --db-accent1 at 30%
  yellow: '#fdebac', // --db-accent4 at 35%
  blue: '#bcdae0', // --db-accent3 at 30%
  red: '#f9cac1', // --db-accent5 at 30%
  purple: '#e2ccdc', // --db-accent6 at 28%
} as const

export type Color = keyof typeof ACCENT
export type Tint = keyof typeof TINT

/** How far the code outside the highlighted part fades, as Slidev's line highlighting does. */
export const FADED = 0.3

/** The same colour at zero alpha, to fade a tint in from nothing cleanly. */
export function clear(hex: string): string {
  const n = Number.parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, 0)`
}

/** fromTo() arguments that fade a tint into chips that are still clear. (As in weeks 3 and 4.) */
export function tintIn(target: string | HTMLElement[], tint: Tint, duration = 0.4) {
  return [target, { backgroundColor: clear(TINT[tint]) }, { backgroundColor: TINT[tint], duration }] as const
}

/**
 * Selector for the chips in column `col` of the rows `rows` (both 1-based) of
 * the DbTable matching `table`. (As in week 4.)
 */
export function chips(table: string, rows: number[], col: number): string {
  return `${table} :is(${rows.map(r => `.r${r}`).join(', ')}) .c${col} .chip`
}

/** A selector list extended to the syntax-coloured tokens inside each match. */
function withTokens(target: string): string {
  return target.split(',').map(t => `${t.trim()}, ${t.trim()} span`).join(', ')
}

/**
 * to() arguments that recolour the text of the theme's code marks
 * (⟦name:text⟧), or of inline code. A mark can span several syntax-coloured
 * tokens, so the tokens inside it are recoloured too. (As in weeks 1 to 3.)
 */
export function markColor(target: string, color: Color, vars: Record<string, unknown> = {}) {
  return [withTokens(target), { color: ACCENT[color], duration: 0.4, ...vars }] as const
}

/**
 * to() arguments that undo markColor: every element back to the colour it
 * has now. Call it in onMounted while building the timeline, before anything
 * is recoloured. (As in week 2.)
 */
export function markReset(root: ParentNode, target: string) {
  const own = new Map([...root.querySelectorAll<HTMLElement>(withTokens(target))]
    .map(el => [el, getComputedStyle(el).color]))
  return [withTokens(target), { color: (_: number, el: HTMLElement) => own.get(el)!, duration: 0.4 }] as const
}

/** The lines of the fenced code blocks inside `code`, in order. */
export function lines(root: ParentNode, code: string): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(`${code} pre .line`)]
}

/**
 * Everything in the code blocks matching `code` that lies outside the marks
 * matching `marks`: each line's tokens and other marks, to fade so that only
 * the marked part stands out. (As in weeks 1 and 3.)
 */
export function outside(root: ParentNode, code: string, marks: string): HTMLElement[] {
  const keep = new Set(root.querySelectorAll(marks))
  return [...root.querySelectorAll<HTMLElement>(`${code} pre .line > *`)].filter(el => !keep.has(el))
}

/** Selector for the chips of all columns of the rows `rows` (1-based) of the DbTable matching `table`. */
export function rowChips(table: string, rows: number[]): string {
  return `${table} :is(${rows.map(r => `.r${r}`).join(', ')}) .chip`
}
