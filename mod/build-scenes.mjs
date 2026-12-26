// Builds the theme's backdrops: each traced painting from art/out with its stars, glows and
// slow animation merged in, written as one pure-vector SVG string per scene.
// usage: node mod/build-scenes.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { scenes, starGroups } from '../art/overlays.mjs'

const here = dirname(fileURLToPath(import.meta.url))
// The app leaves out a scene whose markup passes 131,072 characters once it has rewritten it.
const LIMIT = 104000

// Stars are round dots on six paths: three twinkle groups, each in two sizes.
const stars = sky =>
  starGroups(sky)
    .map((group, i) => {
      const dots = big => group.filter(([, , r]) => r >= 0.8 === big).map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`).join('')
      const path = (d, width) => (d === '' ? '' : `<path d="${d}" stroke-width="${width}"></path>`)
      return `<g class="t${i + 1}">${path(dots(false), 1.3)}${path(dots(true), 2.1)}</g>`
    })
    .join('')

const STYLE = `<style>
@keyframes tw{from{opacity:1}to{opacity:.3}}
@keyframes ember{from{opacity:.65}to{opacity:1}}
.t1{animation:tw 5s ease-in-out infinite alternate}
.t2{animation:tw 7s ease-in-out -2s infinite alternate}
.t3{animation:tw 9s ease-in-out -5s infinite alternate}
.fire{animation:ember 3.4s ease-in-out infinite alternate}
</style>`

const REFUSED = [/<\?/, /<!DOCTYPE/i, /<image/i, /href/i, /url\(/i, /\\/, /@import/i, /@font-face/i, /data:/i, /foreignObject/i, /&(?!amp;|lt;|gt;|quot;|apos;)/, /[\u0000-\u0008\u000b-\u001f\u007f]/]

let out = '// Written by mod/build-scenes.mjs from the traced paintings in art/out. Do not edit by hand.\n\n'
out += 'export type SceneKey = ' + scenes.map(s => `'${s.key}'`).join(' | ') + '\n\n'
out += 'export const SCENES: Record<SceneKey, { name: string; alt: string; svg: string }> = {\n'

for (const s of scenes) {
  const traced = readFileSync(join(here, '..', 'art', 'out', `${s.key}.svg`), 'utf8').replace(/\r\n?/g, '\n').trim()
  if (!traced.endsWith('</svg>') || !traced.includes(`preserveAspectRatio="${s.par}"`)) throw new Error(`${s.key}: not the trace this script expects`)
  const overlay = `${STYLE}\n<g fill="none" stroke="#dfe6ff" stroke-linecap="round">${stars(s.sky)}</g>\n${s.lights}\n`
  const svg = traced.slice(0, -'</svg>'.length) + overlay + '</svg>'
  const bad = REFUSED.find(re => re.test(svg))
  if (bad) throw new Error(`${s.key}: holds ${bad}, which the app refuses in a backdrop`)
  if (svg.length > LIMIT) throw new Error(`${s.key}: ${svg.length} characters, over ${LIMIT}. Retrace it with a smaller --budget.`)
  out += `  ${s.key}: {\n    name: ${JSON.stringify(s.name)},\n    alt: ${JSON.stringify(s.alt)},\n    svg: ${JSON.stringify(svg)},\n  },\n`
  console.log(`${s.key}: ${svg.length} characters (overlay ${overlay.length})`)
}
out += '}\n'
writeFileSync(join(here, 'baja-nights', 'hooks', 'scenes.ts'), out)
