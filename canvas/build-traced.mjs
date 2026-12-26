// Builds the "traced painting" preview artboards: each traced scene (an uploaded asset) behind a sample dark chat.
// usage: node build-traced.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { scenes as art, starGroups } from '../art/overlays.mjs'

const out = join(dirname(fileURLToPath(import.meta.url)), 'project')
const W = 1280
const H = 800
const SANS = 'system-ui,-apple-system,Segoe UI,sans-serif'
const MONO = 'ui-monospace,Consolas,monospace'

// Stars are drawn as circles in three groups, which twinkle out of step.
const stars = sky =>
  `<g fill="#dfe6ff">${starGroups(sky)
    .map((g, i) => `<g class="tw${i + 1}">${g.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"></circle>`).join('')}</g>`)
    .join('')}</g>`

const icons = {
  tent: 'M1 12 L7 2 L13 12 Z M7 12 V8',
  flag: 'M3 13 V2 M3 2.5 H11 L9 5 L11 7.5 H3',
  route: 'M2 12 C6 12 4 7 7 7 S9 2 12 2',
  gauge: 'M2 11 A5.5 5.5 0 1 1 12 11 M7 9 L9.5 5.5',
}
const icon = (name, size) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 14 14"><path d="${icons[name]}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"></path></svg>`

const boards = {
  camp: { file: 'CampTraced.dc.html', title: '5 Camp After Dark', button: 'Camp', icon: 'tent', asset: '/_blob/45d212a55ec909d88a1ddbe3b8944563', anchor: 'right center', accent: '#f0a24e', gauge: 'Range', counter: 'Camp 14', status: 'Stoking the fire…' },
  race: { file: 'RaceTraced.dc.html', title: '6 Race Day', button: 'Race', icon: 'flag', asset: '/_blob/7e5877a261c3febd3eaaa6963fa412fb', anchor: 'right center', accent: '#f2ae3e', gauge: 'Fuel', counter: 'Race mile 214', status: 'Spooling up…' },
  roadbook: { file: 'RoadbookTraced.dc.html', title: '7 Roadbook', button: 'Roadbook', icon: 'route', asset: '/_blob/05ab1ea2c1a785ea886a426575ab55a0', anchor: 'right center', accent: '#f0b566', gauge: 'Range', counter: 'Mile 214', status: 'Checking the roadbook…' },
  cockpit: { file: 'CockpitTraced.dc.html', title: '8 Cockpit', button: 'Cockpit', icon: 'gauge', asset: '/_blob/1aa7f0c4d6c0723142225983a4786962', anchor: 'center center', accent: '#f3b158', gauge: 'Fuel', counter: 'Turn 14', status: 'Shifting to 4H…' },
}
const scenes = art.map(s => ({ ...s, ...boards[s.key] }))

const glass = 'background: rgba(9, 14, 30, 0.68); border: 1px solid rgba(255, 255, 255, 0.12)'
const P = 'margin: 0; font-size: 15px; line-height: 23px'

const page = s => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${s.name}, traced painting</title>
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
<img src="${s.asset}" alt="${s.alt}" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: ${s.anchor}">
<svg aria-hidden="true" viewBox="0 0 960 540" preserveAspectRatio="${s.par}" style="position: absolute; inset: 0; width: 100%; height: 100%">
${stars(s.sky)}
${s.lights}
</svg>
<div style="position: relative; display: flex; flex-direction: column; height: 100%">
<div style="display: flex; align-items: center; gap: 10px; padding: 12px 20px; background: rgba(9, 14, 30, 0.55); border-bottom: 1px solid rgba(255, 255, 255, 0.1); font-size: 13px; line-height: 18px">
<h1 style="margin: 0; font-size: 13px; line-height: 18px; font-weight: 600">Fuel plan for the desert loop</h1>
<span style="margin-left: auto; color: #c3c7da">${s.name}</span>
</div>
<div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; width: 720px; max-width: 100%; box-sizing: border-box; margin: 0 auto; padding: 22px 0">
<div style="align-self: flex-end; max-width: 460px; padding: 11px 16px; border-radius: 18px 18px 4px 18px; background: rgba(34, 42, 78, 0.84); border: 1px solid rgba(255, 255, 255, 0.14)">
<p style="${P}">Plan fuel stops for Saturday's 340-mile desert loop.</p>
</div>
<div style="align-self: flex-start; display: flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 999px; ${glass}; font-size: 12.5px; line-height: 18px; color: #c3c7da">
${icon(s.icon, 14)}<span>Read routes/desert-loop.gpx</span>
</div>
<div style="display: flex; flex-direction: column; gap: 10px; padding: 16px 18px; border-radius: 14px; ${glass}">
<h2 style="margin: 0; font-size: 18px; line-height: 24px; font-weight: 600">Two fuel stops</h2>
<p style="${P}">Soft sand cuts range to about 190 miles, so the loop needs two stops. Top off at mile 118 and again at mile 231.</p>
<pre style="margin: 0; padding: 10px 12px; border-radius: 8px; background: rgba(0, 0, 0, 0.4); border: 1px solid rgba(255, 255, 255, 0.1); font: 12.5px/18px ${MONO}; white-space: pre-wrap"><span style="color: ${s.accent}">const</span> <span style="color: #e6c84f">range</span> = <span style="color: #e6c84f">tankGal</span> * <span style="color: #e6c84f">mpg</span> * <span style="color: #b9a2f0">0.9</span>  <span style="color: #c3c7da">// keep 10% back</span></pre>
</div>
</div>
<div style="display: flex; flex-direction: column; gap: 10px; width: 720px; max-width: 100%; margin: 0 auto; padding-bottom: 18px">
<div style="display: flex; align-items: center; gap: 12px; padding: 8px 16px; border-radius: 999px; ${glass}; font-size: 12.5px; line-height: 18px; white-space: nowrap">
<span style="font-weight: 600">${s.gauge}</span>
<span aria-hidden="true" style="display: block; flex: none; width: 150px; height: 8px; border-radius: 999px; background: rgba(255, 255, 255, 0.16); overflow: hidden"><span style="display: block; width: 62%; height: 100%; background: ${s.accent}"></span></span>
<span style="color: #c3c7da">62% context left</span>
<span style="margin-left: auto; color: #c3c7da">${s.counter}</span>
<span style="font-weight: 600; color: ${s.accent}">${s.status}</span>
</div>
<div style="display: flex; align-items: center; gap: 12px; padding: 6px 8px 6px 16px; border-radius: 14px; ${glass}; font-size: 14px; line-height: 20px; color: #c3c7da">
<span>Reply to Claude…</span>
<button type="button" aria-label="Switch scene, now ${s.name}" style="margin-left: auto; display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.16); background: rgba(255, 255, 255, 0.06); color: #ece8f2; font: 600 13px/18px ${SANS}; cursor: pointer">
${icon(s.icon, 16)}${s.button}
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

// Add the boards to the index in a 2 x 2 block under a heading, keeping every other key as it is.
const indexPath = join(out, 'canvas.json')
const index = JSON.parse(readFileSync(indexPath, 'utf8'))
const TOP = 2400
scenes.forEach((s, i) => {
  writeFileSync(join(out, s.file), page(s))
  index.boards[s.file] = { x: (i % 2) * (W + 80), y: TOP + Math.floor(i / 2) * (H + 150), w: W, h: H, title: s.title }
  if (!index.order.includes(s.file)) index.order.push(s.file)
})
index.notes.traced = { x: 0, y: TOP - 300, text: 'The four night scenes, traced from paintings', kind: 'title1', maxW: 2 * W + 80 }
writeFileSync(indexPath, JSON.stringify(index))
console.log(scenes.map(s => `${s.file} ${page(s).length}`).join('\n'))
