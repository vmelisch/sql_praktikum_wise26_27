// The rows of an input table and the rows they produce, one employee per click:
// a bar beside each table marks the active rows (see style.css), the other
// rows fade. An input row without result rows (an empty array or object) hides
// the result's bar and fades all its rows. The slide's input table is in
// `.inp`, the result in `.res`; `.result` holds the result (appears at the
// first click), `.note` the remark on the empty row (at its click), `.mark-c`
// an annotation in the query (at the first click).
import { FADED } from './tints'

export interface Group { inp: number, rows: number[] }

const sel = (scope: string, rows: number[]) => rows.map(r => `${scope} .r${r}`).join(', ')

export function linkRows(tl: any, groups: Group[], nIn: number, nOut: number) {
  const all = (n: number) => [...Array(n).keys()].map(i => i + 1)
  tl.step()
  groups.forEach((g, i) => {
    const inOthers = all(nIn).filter(r => r !== g.inp)
    const outOthers = all(nOut).filter(r => !g.rows.includes(r))
    if (i === 0) tl.fadeIn('.result').fadeIn('.mark-c', {}, '<')
    tl.to(sel('.inp', inOthers), { opacity: FADED, duration: 0.4 }, i === 0 ? '<' : undefined)
      .to(sel('.inp', [g.inp]), { opacity: 1, duration: 0.4 }, '<')
      .to(sel('.res', outOthers), { opacity: FADED, duration: 0.4 }, '<')
    if (g.rows.length) {
      tl.to(sel('.res', g.rows), { opacity: 1, duration: 0.4 }, '<')
        .to('.res .bar', { opacity: 1, '--start': g.rows[0], '--n': g.rows.length, duration: 0.5 }, '<')
    }
    else {
      tl.to('.res .bar', { opacity: 0, duration: 0.4 }, '<').fadeIn('.note', {}, '<')
    }
    tl.to('.inp .bar', { opacity: 1, '--start': g.inp, '--n': 1, duration: 0.5 }, '<')
      .step()
  })
  // the end: every row again, no bars
  tl.to('.inp tbody tr, .res tbody tr', { opacity: 1, duration: 0.4 })
    .to('.inp .bar, .res .bar', { opacity: 0, duration: 0.4 }, '<')
    .step()
}
