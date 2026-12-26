// What sits on top of each traced painting: stars, glows and the Roadbook moon.
// Shared by the preview boards (canvas/build-traced.mjs) and the theme (mod/build-scenes.mjs).
// Everything is in the 960 x 540 space of the traced paintings.

// Seeded so each star field is the same on every build.
let seed = 1
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}

// Three groups of [x, y, radius], which twinkle out of step.
// sky: { seed, count, maxY, keep(x, y), band: [x0, y0, x1, y1, count] }
export const starGroups = sky => {
  seed = sky.seed
  const groups = [[], [], []]
  const star = (x, y, r) => {
    if (y < 0 || y > sky.maxY || !sky.keep(x, y)) return
    groups[Math.floor(rnd() * 3)].push([x, y, r])
  }
  for (let i = 0; i < sky.count; i++) star(rnd() * 960, rnd() * rnd() * sky.maxY * 1.05, 0.5 + rnd() * 0.8)
  if (sky.band) {
    const [x0, y0, x1, y1, n] = sky.band
    for (let i = 0; i < n; i++) {
      const t = rnd()
      star(x0 + t * (x1 - x0) + (rnd() - 0.5) * 90, y0 + t * (y1 - y0) + (rnd() - 0.5) * 60, 0.4 + rnd() * 0.6)
    }
  }
  return groups
}

export const glow = (cx, cy, radii) => radii.map(([r, o]) => `<circle cx="${cx}" cy="${cy}" r="${r}" opacity="${o}"></circle>`).join('')

export const scenes = [
  {
    key: 'camp',
    name: 'Camp After Dark',
    alt: 'A night desert camp: a white pickup with a lit rooftop tent beside a small campfire, under a starry sky',
    par: 'xMaxYMid slice',
    sky: { seed: 20261225, count: 110, maxY: 285, keep: (x, y) => !(x > 615 && y > 195), band: [470, 0, 770, 240, 70] },
    lights: `<g class="fire" fill="#ff9d4a">${glow(787, 447, [[58, 0.05], [38, 0.07], [22, 0.1], [10, 0.16]])}${glow(861, 414, [[26, 0.06], [14, 0.1], [6, 0.18]])}</g>`,
  },
  {
    key: 'race',
    name: 'Race Day',
    alt: 'A white pickup racing along a desert track at night, roof lights blazing, with a long plume of lit dust behind it',
    par: 'xMaxYMid slice',
    sky: { seed: 79, count: 120, maxY: 250, keep: (x, y) => !(x > 600 && y > 215), band: [500, 0, 720, 250, 80] },
    lights: `<g class="fire" fill="#ffc45a">${glow(665, 289, [[46, 0.05], [28, 0.07], [14, 0.1]])}${glow(733, 350, [[40, 0.04], [20, 0.07]])}</g>`,
  },
  {
    key: 'roadbook',
    name: 'Roadbook',
    alt: 'A white pickup parked on a ridge at night with a map and lantern on its tailgate, above a dirt road winding across a moonlit valley',
    par: 'xMaxYMid slice',
    sky: { seed: 340, count: 90, maxY: 160, keep: (x, y) => !(Math.hypot(x - 116, y - 153) < 34), band: null },
    lights: `<g fill="#f3ead2">${glow(116, 153, [[40, 0.05], [26, 0.07]])}<path d="M123 140.9 A14 14 0 1 0 123 165.1 A15 15 0 0 1 123 140.9 Z"></path></g>
<g class="fire" fill="#ffb45a">${glow(820, 303, [[40, 0.05], [24, 0.08], [10, 0.14]])}</g>`,
  },
  {
    key: 'cockpit',
    name: 'Cockpit',
    alt: 'The view from the driver seat at night: glowing amber gauges, a white hood, and headlights on a desert track under the stars',
    par: 'xMidYMid slice',
    sky: { seed: 4, count: 120, maxY: 185, keep: (x, y) => x > 40 && x < 920 && y > 22 + Math.abs(x - 480) * 0.02, band: [470, 10, 340, 175, 60] },
    lights: `<g class="fire" fill="#ffb45a">${glow(491, 439, [[44, 0.05], [26, 0.07]])}${glow(580, 439, [[44, 0.05], [26, 0.07]])}${glow(668, 439, [[44, 0.05], [26, 0.07]])}</g>`,
  },
]
