// Builds the "traced painting" preview artboard: the traced scene (an uploaded asset) behind a sample dark chat.
// usage: node build-traced.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const out = join(dirname(fileURLToPath(import.meta.url)), 'project')
const FILE = 'CampTraced.dc.html'
const ASSET = '/_blob/45d212a55ec909d88a1ddbe3b8944563'
const W = 1280
const H = 800
const SANS = 'system-ui,-apple-system,Segoe UI,sans-serif'
const MONO = 'ui-monospace,Consolas,monospace'

// Seeded so the star field is the same on every build.
let seed = 20261225
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}

// Stars live in the 960 x 540 space of the traced painting. Three groups twinkle out of step.
const groups = [[], [], []]
const star = (x, y, r) => {
  if (y > 285 || (x > 615 && y > 195)) return
  groups[Math.floor(rnd() * 3)].push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"></circle>`)
}
for (let i = 0; i < 110; i++) star(rnd() * 960, rnd() * rnd() * 300, 0.5 + rnd() * 0.8)
// a denser band for the Milky Way, upper middle to right
for (let i = 0; i < 70; i++) {
  const t = rnd()
  star(470 + t * 300 + (rnd() - 0.5) * 90, t * 240 + (rnd() - 0.5) * 60, 0.4 + rnd() * 0.6)
}

const glow = (cx, cy, radii) => radii.map(([r, o]) => `<circle cx="${cx}" cy="${cy}" r="${r}" opacity="${o}"></circle>`).join('')

const overlay = `<svg aria-hidden="true" viewBox="0 0 960 540" preserveAspectRatio="xMaxYMid slice" style="position: absolute; inset: 0; width: 100%; height: 100%">
<g fill="#dfe6ff">
<g class="tw1">${groups[0].join('')}</g>
<g class="tw2">${groups[1].join('')}</g>
<g class="tw3">${groups[2].join('')}</g>
</g>
<g class="fire" fill="#ff9d4a">${glow(787, 447, [[58, 0.05], [38, 0.07], [22, 0.1], [10, 0.16]])}${glow(861, 414, [[26, 0.06], [14, 0.1], [6, 0.18]])}</g>
</svg>`

const glass = 'background: rgba(9, 14, 30, 0.66); border: 1px solid rgba(255, 255, 255, 0.12)'
const P = 'margin: 0; font-size: 15px; line-height: 23px'

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Camp After Dark, traced painting</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
body{margin:0}
@keyframes tw{from{opacity:1}to{opacity:.25}}
@keyframes ember{from{opacity:.65}to{opacity:1}}
.tw1{animation:tw 5s ease-in-out infinite alternate}
.tw2{animation:tw 7s ease-in-out -2s infinite alternate}
.tw3{animation:tw 9s ease-in-out -5s infinite alternate}
.fire{animation:ember 3.4s ease-in-out infinite alternate}
@media (prefers-reduced-motion: reduce){.tw1,.tw2,.tw3,.fire{animation:none}}
</style>
</helmet>
<div style="position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: #09101d; color: #ece8f2; font-family: ${SANS}">
<img src="${ASSET}" alt="A night desert camp: a white pickup with a lit rooftop tent beside a small campfire, under a starry sky" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: right center">
${overlay}
<div style="position: relative; display: flex; flex-direction: column; height: 100%">
<div style="display: flex; align-items: center; gap: 10px; padding: 12px 20px; background: rgba(9, 14, 30, 0.55); border-bottom: 1px solid rgba(255, 255, 255, 0.1); font-size: 13px; line-height: 18px">
<h1 style="margin: 0; font-size: 13px; line-height: 18px; font-weight: 600">Fuel plan for the desert loop</h1>
<span style="margin-left: auto; color: #b9bdd2">Camp After Dark</span>
</div>
<div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; width: 720px; max-width: 100%; box-sizing: border-box; margin: 0 auto; padding: 22px 0">
<div style="align-self: flex-end; max-width: 460px; padding: 11px 16px; border-radius: 18px 18px 4px 18px; background: rgba(34, 42, 78, 0.82); border: 1px solid rgba(255, 255, 255, 0.14)">
<p style="${P}">Plan fuel stops for Saturday's 340-mile desert loop.</p>
</div>
<div style="align-self: flex-start; display: flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 999px; ${glass}; font-size: 12.5px; line-height: 18px; color: #b9bdd2">
<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14"><path d="M1 12 L7 2 L13 12 Z M7 12 V8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"></path></svg><span>Read routes/desert-loop.gpx</span>
</div>
<div style="display: flex; flex-direction: column; gap: 10px; padding: 16px 18px; border-radius: 14px; ${glass}">
<h2 style="margin: 0; font-size: 18px; line-height: 24px; font-weight: 600">Two fuel stops</h2>
<p style="${P}">Soft sand cuts range to about 190 miles, so the loop needs two stops. Top off at mile 118 and again at mile 231.</p>
<pre style="margin: 0; padding: 10px 12px; border-radius: 8px; background: rgba(0, 0, 0, 0.38); border: 1px solid rgba(255, 255, 255, 0.1); font: 12.5px/18px ${MONO}; white-space: pre-wrap"><span style="color: #f0a24e">const</span> <span style="color: #e6c84f">range</span> = <span style="color: #e6c84f">tankGal</span> * <span style="color: #e6c84f">mpg</span> * <span style="color: #b9a2f0">0.9</span>  <span style="color: #b9bdd2">// keep 10% back</span></pre>
</div>
</div>
<div style="display: flex; flex-direction: column; gap: 10px; width: 720px; max-width: 100%; margin: 0 auto; padding-bottom: 18px">
<div style="display: flex; align-items: center; gap: 12px; padding: 8px 16px; border-radius: 999px; ${glass}; font-size: 12.5px; line-height: 18px; white-space: nowrap">
<span style="font-weight: 600">Range</span>
<span aria-hidden="true" style="display: block; flex: none; width: 150px; height: 8px; border-radius: 999px; background: rgba(255, 255, 255, 0.16); overflow: hidden"><span style="display: block; width: 62%; height: 100%; background: #f0a24e"></span></span>
<span style="color: #b9bdd2">62% context left</span>
<span style="margin-left: auto; color: #b9bdd2">Camp 14</span>
<span style="font-weight: 600; color: #f0a24e">Stoking the fire…</span>
</div>
<div style="display: flex; align-items: center; gap: 12px; padding: 6px 8px 6px 16px; border-radius: 14px; ${glass}; font-size: 14px; line-height: 20px; color: #b9bdd2">
<span>Reply to Claude…</span>
<button type="button" aria-label="Switch scene, now Camp After Dark" style="margin-left: auto; display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.16); background: rgba(255, 255, 255, 0.06); color: #ece8f2; font: 600 13px/18px ${SANS}; cursor: pointer">
<svg aria-hidden="true" width="16" height="16" viewBox="0 0 14 14"><path d="M1 12 L7 2 L13 12 Z M7 12 V8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"></path></svg>Camp
</button>
</div>
</div>
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${H}}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`

writeFileSync(join(out, FILE), page)

// Add the board to the index, keeping every other key as it is.
const indexPath = join(out, 'canvas.json')
const index = JSON.parse(readFileSync(indexPath, 'utf8'))
index.boards[FILE] = { x: 0, y: 2060, w: W, h: H, title: '5 Camp After Dark, traced painting' }
if (!index.order.includes(FILE)) index.order.push(FILE)
writeFileSync(indexPath, JSON.stringify(index))
console.log(FILE, page.length, 'stars', groups.map(g => g.length).join('+'))
