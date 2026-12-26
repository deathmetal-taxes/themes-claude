// Builds the four theme preview artboards and the canvas index into ./project/
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const out = join(dirname(fileURLToPath(import.meta.url)), 'project')
mkdirSync(out, { recursive: true })

const W = 1400
const H = 880
const MONO = 'ui-monospace,Consolas,monospace'
const SANS = 'system-ui,-apple-system,Segoe UI,sans-serif'
const SERIF = 'Georgia,Times New Roman,serif'

const vars = o => Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(';')

// A generic white pre-runner, side view, facing right. 200 x 80 units.
const truck = (x, y, s, kind) => `<g transform="translate(${x} ${y}) scale(${s})">
<ellipse cx="100" cy="77" rx="96" ry="4" fill="#000000" opacity="0.2"></ellipse>
${kind === 'camp'
    ? `<path d="M12 29 V19 M62 29 V19" stroke="#26282b" stroke-width="2.5" fill="none"></path>
<rect x="6" y="13" width="62" height="6" rx="2" fill="#30343a"></rect>
<path d="M8 13 H66 V-12 Z" stroke="#33363a" stroke-width="1" style="fill: var(--tent)"></path>
<path class="n" d="M44 10 H62 V-2 Z" opacity="0.9" style="fill: var(--fire)"></path>`
    : `<circle cx="28" cy="25" r="12" fill="#161616"></circle><circle cx="28" cy="25" r="5.5" fill="#70757a"></circle>
<path d="M62 29 V14 H46 L40 29" stroke="#26282b" stroke-width="2.5" stroke-linejoin="round" fill="none"></path>`}
<path d="M6 52 V31 Q6 29 8 29 H66 L72 10 Q73 8 76 8 H122 Q126 8 128 11 L141 29 L184 32 Q194 33 194 41 V52 Z" fill="#f6f6f3" stroke="#33363a" stroke-width="1.2"></path>
<path d="M77 13 H97 V28 H73 Z M101 13 H121 L132 28 H101 Z" fill="#2b3640"></path>
<path d="M99 29 V46 M70 29 V46 M136 29 V46" stroke="#c2c2bd" stroke-width="1" fill="none"></path>
<path d="M64 47 H136 V52 H64 Z M184 44 H198 L196 52 H184 Z M2 44 H10 V52 H4 Z" fill="#26282b"></path>
<path d="M23 55 A21 21 0 0 1 65 55 Z M135 55 A21 21 0 0 1 177 55 Z" fill="#26282b"></path>
<circle cx="44" cy="59" r="18" fill="#141414"></circle><circle cx="156" cy="59" r="18" fill="#141414"></circle>
<circle cx="44" cy="59" r="8" fill="#8d9195"></circle><circle cx="156" cy="59" r="8" fill="#8d9195"></circle>
<circle cx="44" cy="59" r="3" fill="#26282b"></circle><circle cx="156" cy="59" r="3" fill="#26282b"></circle>
<path d="M96 8 H125" stroke="#26282b" stroke-width="1.5" fill="none"></path>
<g fill="#26282b"><circle cx="100" cy="5" r="3"></circle><circle cx="107" cy="5" r="3"></circle><circle cx="114" cy="5" r="3"></circle><circle cx="121" cy="5" r="3"></circle></g>
<g class="n" style="fill: var(--glow)"><circle cx="100" cy="5" r="2.1"></circle><circle cx="107" cy="5" r="2.1"></circle><circle cx="114" cy="5" r="2.1"></circle><circle cx="121" cy="5" r="2.1"></circle></g>
<rect x="186" y="33" width="7" height="4" fill="#ffd98a"></rect>
<rect x="6" y="32" width="3" height="8" fill="#c8362b"></rect>
</g>`

const scene = inner => `<svg aria-hidden="true" viewBox="0 0 640 740" preserveAspectRatio="xMidYMax slice" style="position: absolute; inset: 0; width: 100%; height: 100%">
${inner}
</svg>`

const stars = pts => `<g class="n tw" fill="#ffffff">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"></circle>`).join('')}</g>`

const P = 'margin: 0; font-size: 15px; line-height: 23px'
const USER_TEXT = `Plan fuel stops for Saturday's 340-mile desert loop.`
const BODY_TEXT = 'Soft sand cuts range to about 190 miles, so the loop needs two stops. Top off at mile 118 and again at mile 231.'
const TOOL_TEXT = 'Read routes/desert-loop.gpx'

const code = `<pre style="margin: 0; padding: 10px 12px; border-radius: 8px; background: var(--s2); border: 1px solid var(--ln); font: 12.5px/18px ${MONO}; white-space: pre-wrap"><span style="color: var(--ac)">const</span> <span style="color: var(--wn)">range</span> = <span style="color: var(--wn)">tankGal</span> * <span style="color: var(--wn)">mpg</span> * <span style="color: var(--pr)">0.9</span>  <span style="color: var(--mu)">// keep 10% back</span></pre>`

const bar = (extra = '') => `<span aria-hidden="true" style="display: block; flex: none; width: 150px; height: 8px; background: var(--ln); overflow: hidden; ${extra}"><span style="display: block; width: 62%; height: 100%; background: var(--ac)"></span></span>`

const band = (style, inner) => `<div style="display: flex; align-items: center; gap: 12px; margin: 0 18px; padding: 8px 12px; background: var(--s1); border: 1px solid var(--ln); font-size: 12.5px; line-height: 18px; white-space: nowrap; ${style}">${inner}</div>`

const themes = [
  {
    file: 'Main.dc.html',
    title: '1 Race Day',
    name: 'Race Day',
    tagline: 'Sun-bleached Baja by day. After dark, the night stage under a light bar.',
    font: SANS,
    day: { s0: '#eadfc8', s1: '#f3ead7', s2: '#f8f2e4', tx: '#261d14', mu: '#6b5a45', ln: '#cdbd9f', ac: '#ad3d16', wn: '#7d6000', ok: '#3f6b2e', pr: '#7a4a8c', far: '#dcc7a2', mid: '#cfae82', near: '#b98f5f', dust: '#f6ecd8', sun: '#f2c66a', glow: '#ffd98a', hz: '#e2b100' },
    night: { s0: '#16120e', s1: '#201a14', s2: '#2a231b', tx: '#f2e7d3', mu: '#ab9c85', ln: '#3a3025', ac: '#ff7d45', wn: '#e2b93b', ok: '#8fc270', pr: '#c79adf', far: '#221b14', mid: '#2c2218', near: '#3a2a1c', dust: '#6b5a45', sun: '#f2c66a', glow: '#ffd98a', hz: '#e2b93b' },
    css: `@keyframes drift{from{transform:translateX(0)}to{transform:translateX(-26px)}}
.dust{animation:drift 8s ease-in-out infinite alternate}`,
    scene: scene(`<circle class="d" cx="548" cy="452" r="30" style="fill: var(--sun)"></circle>
${stars([[40, 420, 1.4], [120, 446, 1], [210, 410, 1.6], [300, 438, 1], [392, 416, 1.3], [470, 452, 1], [560, 424, 1.5], [612, 462, 1]])}
<path d="M0 536 H50 L72 506 H168 L192 536 H318 L346 494 H436 L462 536 H640 V740 H0 Z" style="fill: var(--far)"></path>
<path d="M0 572 Q130 538 270 566 T530 560 T640 562 V740 H0 Z" style="fill: var(--mid)"></path>
<g style="fill: var(--near)"><rect x="96" y="522" width="10" height="56" rx="5"></rect><rect x="82" y="538" width="8" height="20" rx="4"></rect><rect x="84" y="552" width="16" height="7" rx="3"></rect><rect x="112" y="530" width="8" height="22" rx="4"></rect><rect x="102" y="546" width="16" height="7" rx="3"></rect></g>
<path d="M0 604 Q210 588 420 600 T640 598 V740 H0 Z" style="fill: var(--near)"></path>
<g class="dust" style="fill: var(--dust)"><ellipse cx="338" cy="598" rx="34" ry="12" opacity="0.75"></ellipse><ellipse cx="282" cy="590" rx="48" ry="17" opacity="0.55"></ellipse><ellipse cx="212" cy="582" rx="60" ry="21" opacity="0.38"></ellipse><ellipse cx="130" cy="574" rx="72" ry="24" opacity="0.22"></ellipse></g>
<path class="n" d="M563 553 L640 532 V602 Z" opacity="0.22" style="fill: var(--glow)"></path>
${truck(344, 513, 1.15)}`),
    user: `<div style="align-self: flex-end; max-width: 440px; display: flex; align-items: stretch; background: #fbfaf6; color: #17130f; border: 2px solid #17130f; border-radius: 6px; overflow: hidden">
<span aria-hidden="true" style="display: flex; align-items: center; padding: 0 12px; background: #17130f; color: #fbfaf6; font-weight: 800; font-size: 22px; letter-spacing: 1px">79</span>
<p style="${P}; padding: 10px 14px">${USER_TEXT}</p>
</div>`,
    tool: `<div style="display: flex; align-items: center; gap: 10px; padding: 6px 10px; background: var(--s1); border: 1px dashed var(--ln); border-radius: 4px; font: 12.5px/18px ${MONO}">
<span style="font-weight: 700; color: var(--ac)">CP 2</span><span>${TOOL_TEXT}</span><span style="margin-left: auto; color: var(--mu)">0.4 s</span>
</div>`,
    assistant: `<div style="background: var(--s1); border: 1px solid var(--ln); border-radius: 4px; overflow: hidden">
<div aria-hidden="true" style="height: 8px; background: repeating-linear-gradient(135deg, var(--tx) 0 10px, var(--hz) 10px 20px)"></div>
<div style="display: flex; flex-direction: column; gap: 10px; padding: 14px 16px">
<h2 style="margin: 0; font-size: 15px; line-height: 20px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase">Two fuel stops</h2>
<p style="${P}">${BODY_TEXT}</p>
${code}
</div>
</div>`,
    band: band('border-radius: 6px', `<span style="font-weight: 700; letter-spacing: 1px">FUEL</span>${bar('border-radius: 2px')}<span style="color: var(--mu)">62% context left</span><span style="margin-left: auto; color: var(--mu)">Race mile 214</span><span style="font-weight: 600; color: var(--ac)">Spooling up…</span>`),
  },
  {
    file: 'CampAfterDark.dc.html',
    title: '2 Camp After Dark',
    name: 'Camp After Dark',
    tagline: 'Overlanding camp under the stars. In light mode, the same camp at golden hour.',
    font: SERIF,
    day: { s0: '#f2ddd0', s1: '#f8e9df', s2: '#fcf3ec', tx: '#2c2233', mu: '#6a5967', ln: '#dcc3b6', ac: '#9c4a1c', wn: '#7d6000', ok: '#3f6b4a', pr: '#6a4aa0', far: '#dba99c', mid: '#7d5a6a', near: '#5a4152', sun: '#f7b267', fire: '#e8742c', tent: '#c2ae84', glow: '#ffd98a', ub: '#ecd0c0', sh: '#5a415226' },
    night: { s0: '#131726', s1: '#1b2033', s2: '#232a40', tx: '#ece6da', mu: '#a3a6b8', ln: '#2f3654', ac: '#f0a24e', wn: '#e6c84f', ok: '#86c08a', pr: '#b9a2f0', far: '#1c2340', mid: '#0f1322', near: '#0b0e19', sun: '#f7b267', fire: '#ff9d4a', tent: '#c9b78f', glow: '#ffd98a', ub: '#2b3150', sh: '#00000066' },
    css: `@keyframes tw{from{opacity:1}to{opacity:.35}}
.tw{animation:tw 5s ease-in-out infinite alternate}`,
    scene: scene(`<circle class="d" cx="150" cy="522" r="44" style="fill: var(--sun)"></circle>
${stars([[36, 412, 1.4], [98, 440, 1], [170, 404, 1.6], [236, 430, 1], [310, 408, 1.2], [372, 446, 1], [438, 412, 1.6], [500, 438, 1], [596, 410, 1.3], [620, 456, 1]])}
<g class="n"><circle cx="560" cy="432" r="16" fill="#f3ead2"></circle><circle cx="567" cy="426" r="14" style="fill: var(--s0)"></circle></g>
<path d="M0 548 L80 486 L140 522 L226 462 L318 530 L396 492 L468 536 L556 480 L640 524 V740 H0 Z" style="fill: var(--far)"></path>
<path d="M22 604 L40 548 L58 604 Z M52 606 L74 536 L96 606 Z M568 606 L590 530 L612 606 Z M602 606 L622 552 L642 606 Z" style="fill: var(--mid)"></path>
<path d="M0 604 Q320 586 640 602 V740 H0 Z" style="fill: var(--near)"></path>
<g class="n" style="fill: var(--fire)"><circle cx="262" cy="592" r="70" opacity="0.08"></circle><circle cx="262" cy="592" r="42" opacity="0.14"></circle><circle cx="262" cy="592" r="22" opacity="0.28"></circle></g>
<path d="M246 603 L278 597 M246 597 L278 603" stroke="#3b2a20" stroke-width="4" stroke-linecap="round" fill="none"></path>
<path d="M262 599 C251 590 257 580 262 571 C267 580 273 590 262 599 Z" style="fill: var(--fire)"></path>
${truck(322, 513, 1.15, 'camp')}`),
    user: `<div style="align-self: flex-end; max-width: 440px; padding: 11px 16px; border-radius: 18px 18px 4px 18px; background: var(--ub)">
<p style="${P}">${USER_TEXT}</p>
</div>`,
    tool: `<div style="align-self: flex-start; display: flex; align-items: center; gap: 8px; padding: 5px 12px; background: var(--s1); border: 1px solid var(--ln); border-radius: 999px; font: 12.5px/18px ${SANS}; color: var(--mu)">
<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14"><path d="M1 12 L7 2 L13 12 Z M7 12 V8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"></path></svg><span>${TOOL_TEXT}</span>
</div>`,
    assistant: `<div style="display: flex; flex-direction: column; gap: 10px; padding: 16px 18px; background: var(--s1); border-radius: 14px; box-shadow: 0 6px 18px var(--sh)">
<h2 style="margin: 0; font-size: 19px; line-height: 24px; font-weight: 600; font-style: italic">Two fuel stops</h2>
<p style="${P}">${BODY_TEXT}</p>
${code}
</div>`,
    band: band(`border-radius: 999px; padding: 8px 16px; font-family: ${SANS}`, `<span style="font-weight: 600">Range</span>${bar('border-radius: 999px')}<span style="color: var(--mu)">62% context left</span><span style="margin-left: auto; color: var(--mu)">Camp 14</span><span style="font-weight: 600; color: var(--ac)">Stoking the fire…</span>`),
  },
  {
    file: 'Roadbook.dc.html',
    title: '3 Roadbook',
    name: 'Roadbook',
    tagline: 'A paper topo map and rally notes by day. A GPS screen at night.',
    font: SANS,
    day: { s0: '#f0ead9', s1: '#f7f2e4', s2: '#fbf8ee', tx: '#24211b', mu: '#655f50', ln: '#cfc6ad', ac: '#1f6a8a', wn: '#7d5c00', ok: '#3d6e3a', pr: '#7b4a86', ctr: '#c2a373', rt: '#c2452d', nt: '#f6df7a', ntx: '#24211b', tp: '#e9dcae', glow: '#ffd98a', sh: '#24211b33' },
    night: { s0: '#0e1719', s1: '#152124', s2: '#1c2b2f', tx: '#dfeae6', mu: '#94a8a4', ln: '#26393d', ac: '#62c6d4', wn: '#e0bd4a', ok: '#86c98c', pr: '#c3a3e6', ctr: '#2c5650', rt: '#ff8a5c', nt: '#cdb85a', ntx: '#1c1a12', tp: '#8e7f3e', glow: '#ffd98a', sh: '#00000066' },
    css: `@keyframes march{from{stroke-dashoffset:0}to{stroke-dashoffset:-36}}
.rt{animation:march 6s linear infinite}`,
    scene: scene(`<path d="M0 420 H640 M0 500 H640 M0 580 H640 M80 392 V740 M160 392 V740 M240 392 V740 M320 392 V740 M400 392 V740 M480 392 V740 M560 392 V740" stroke-width="1" fill="none" opacity="0.6" style="stroke: var(--ln)"></path>
<g fill="none" transform="rotate(-14 190 560)" style="stroke: var(--ctr)"><ellipse cx="190" cy="560" rx="210" ry="120" stroke-width="1.3"></ellipse><ellipse cx="190" cy="560" rx="170" ry="96" stroke-width="1.3"></ellipse><ellipse cx="190" cy="560" rx="130" ry="72" stroke-width="2.4"></ellipse><ellipse cx="190" cy="560" rx="92" ry="50" stroke-width="1.3"></ellipse><ellipse cx="190" cy="560" rx="56" ry="30" stroke-width="1.3"></ellipse><ellipse cx="190" cy="560" rx="24" ry="12" stroke-width="2.4"></ellipse></g>
<g fill="none" transform="rotate(18 500 470)" style="stroke: var(--ctr)"><ellipse cx="500" cy="470" rx="150" ry="84" stroke-width="1.3"></ellipse><ellipse cx="500" cy="470" rx="112" ry="62" stroke-width="2.4"></ellipse><ellipse cx="500" cy="470" rx="76" ry="42" stroke-width="1.3"></ellipse><ellipse cx="500" cy="470" rx="42" ry="22" stroke-width="1.3"></ellipse></g>
<path class="rt" d="M-10 650 C110 610 150 500 300 520 S440 610 470 540 S560 440 660 430" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="10 8" style="stroke: var(--rt)"></path>
<g stroke-width="3" style="fill: var(--s0); stroke: var(--ac)"><circle cx="300" cy="520" r="7"></circle><circle cx="470" cy="540" r="7"></circle></g>
<g font-family="${MONO}" font-size="11" style="fill: var(--mu)"><text x="312" y="512">WPT 014</text><text x="398" y="532">WPT 015</text><text x="46" y="424">N</text></g>
<path d="M42 458 L50 432 L58 458 L50 451 Z" style="fill: var(--tx)"></path>
${truck(492, 566, 0.62)}
<path d="M494 622 H614 M494 617 V627 M554 619 V625 M614 617 V627" fill="none" stroke-width="1.5" style="stroke: var(--tx)"></path>`),
    user: `<div style="align-self: flex-end; max-width: 430px; position: relative; padding: 15px 16px 12px; background: var(--nt); color: var(--ntx); border-radius: 2px; box-shadow: 0 3px 8px var(--sh); transform: rotate(-1deg)">
<span aria-hidden="true" style="position: absolute; top: -7px; left: 40%; width: 64px; height: 14px; background: var(--tp); opacity: 0.85; transform: rotate(-2deg)"></span>
<p style="${P}">${USER_TEXT}</p>
</div>`,
    tool: `<div style="display: flex; align-items: center; gap: 10px; padding: 4px 2px; border-bottom: 1px dotted var(--mu); font: 12.5px/18px ${MONO}; color: var(--mu)">
<span style="font-weight: 700; color: var(--ac)">WPT 014</span><span aria-hidden="true">▸</span><span>${TOOL_TEXT}</span>
</div>`,
    assistant: `<div style="display: grid; grid-template-columns: 64px minmax(0, 1fr); background: var(--s1); border: 1.5px solid var(--tx); border-radius: 2px">
<div aria-hidden="true" style="display: flex; justify-content: center; padding-top: 14px; border-right: 1.5px solid var(--tx)">
<svg width="36" height="50" viewBox="0 0 36 50"><path d="M18 46 V12 M18 28 L5 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"></path><path d="M18 2 L25 14 H11 Z" fill="currentColor"></path><circle cx="18" cy="46" r="3.5" fill="currentColor"></circle></svg>
</div>
<div style="display: flex; flex-direction: column; gap: 10px; padding: 14px 16px">
<h2 style="margin: 0; font: 700 13px/18px ${MONO}; letter-spacing: 1.5px; text-transform: uppercase">Two fuel stops</h2>
<p style="${P}">${BODY_TEXT}</p>
${code}
</div>
</div>`,
    band: band(`border-radius: 2px; border-color: var(--tx); font-family: ${MONO}`, `<span style="font-weight: 700">RANGE</span>${bar('height: 10px; box-sizing: border-box; border: 1px solid var(--tx); background: var(--s2)')}<span style="color: var(--mu)">62% context left</span><span style="margin-left: auto; color: var(--mu)">Mile 214</span><span style="font-weight: 700; color: var(--ac)">Checking the roadbook…</span>`),
  },
  {
    file: 'Cockpit.dc.html',
    title: '4 Cockpit',
    name: 'Cockpit',
    tagline: 'An instrument cluster: tight, squared and technical, with one hot accent.',
    font: SANS,
    day: { s0: '#e4e7ea', s1: '#eef0f2', s2: '#f6f7f8', tx: '#14171a', mu: '#555e66', ln: '#c3c9cf', ac: '#c43d12', wn: '#7d5d00', ok: '#2f7040', pr: '#6a4fb0', glow: '#ffd98a' },
    night: { s0: '#0e1012', s1: '#15181b', s2: '#1d2125', tx: '#e9ecee', mu: '#9aa2a9', ln: '#2c3238', ac: '#ff5f2e', wn: '#e8c14a', ok: '#7fd18b', pr: '#b8a4f2', glow: '#ffd98a' },
    css: `@keyframes sweep{from{transform:rotate(-70deg)}to{transform:rotate(40deg)}}
.needle{transform:rotate(-20deg);transform-origin:530px 548px;animation:sweep 7s ease-in-out infinite alternate}`,
    scene: scene(`<g fill="none" stroke-width="1" style="stroke: var(--ln)"><path d="M320 560 L-200 740 M320 560 L60 740 M320 560 L240 740 M320 560 L400 740 M320 560 L580 740 M320 560 L840 740 M0 580 H640 M0 606 H640 M0 644 H640 M0 700 H640"></path><path d="M0 560 H640" stroke-width="2"></path></g>
<g class="n" opacity="0.07" style="fill: var(--glow)"><path d="M294 510 L350 504 V552 L294 518 Z"></path><path d="M294 510 L395 499 V556 L294 518 Z"></path><path d="M294 510 L440 494 V560 L294 518 Z"></path></g>
${truck(64, 467.6, 1.2)}
<path d="M465.9 585 A74 74 0 1 1 594.1 585" fill="none" stroke-width="9" style="stroke: var(--mu)"></path>
<path d="M599.5 522.7 A74 74 0 0 1 594.1 585" fill="none" stroke-width="9" style="stroke: var(--ac)"></path>
<path d="M465.9 585 A74 74 0 1 1 594.1 585" fill="none" stroke-width="10" stroke-dasharray="3 16" style="stroke: var(--s0)"></path>
<path class="needle" d="M530 548 L530 490" fill="none" stroke-width="3.5" stroke-linecap="round" style="stroke: var(--ac)"></path>
<circle cx="530" cy="548" r="7" style="fill: var(--tx)"></circle>
<text x="530" y="580" text-anchor="middle" font-family="${MONO}" font-size="11" style="fill: var(--mu)">RPM</text>`),
    user: `<div style="align-self: flex-end; max-width: 440px; display: flex; flex-direction: column; gap: 4px; padding: 10px 14px; background: var(--s2); border: 1px solid var(--ln); border-radius: 2px">
<span style="font: 700 10.5px/14px ${MONO}; letter-spacing: 2px; color: var(--ac)">DRIVER</span>
<p style="${P}">${USER_TEXT}</p>
</div>`,
    tool: `<div style="display: flex; align-items: center; gap: 10px; padding: 6px 10px; background: var(--s1); border: 1px solid var(--ln); border-radius: 2px; font: 12.5px/18px ${MONO}">
<span aria-hidden="true" style="width: 8px; height: 8px; border-radius: 50%; background: var(--ok)"></span><span>${TOOL_TEXT}</span><span style="margin-left: auto; font-weight: 700; color: var(--ok)">OK</span>
</div>`,
    assistant: `<div style="display: flex; flex-direction: column; gap: 10px; padding-top: 10px; border-top: 2px solid var(--tx)">
<span style="font: 700 10.5px/14px ${MONO}; letter-spacing: 2px; color: var(--mu)">CO-DRIVER</span>
<h2 style="margin: 0; font-size: 18px; line-height: 22px; font-weight: 700">Two fuel stops</h2>
<p style="${P}">${BODY_TEXT}</p>
${code}
</div>`,
    band: band(`border-radius: 2px; font-family: ${MONO}`, `<span style="font-weight: 700; letter-spacing: 1px">FUEL</span><span aria-hidden="true" style="display: flex; gap: 3px">${Array.from({ length: 10 }, (_, i) => `<span style="width: 11px; height: 10px; background: var(${i < 6 ? '--ac' : '--ln'})"></span>`).join('')}</span><span style="color: var(--mu)">CTX 62%</span><span style="margin-left: auto; color: var(--mu)">TURN 14</span><span style="font-weight: 700; color: var(--ac)">Shifting to 4H…</span>`),
  },
]

const page = t => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${t.name} theme preview</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
body{margin:0}
.day{${vars(t.day)}}
.night{${vars(t.night)}}
.day .n,.night .d{display:none}
${t.css}
@media (prefers-reduced-motion: reduce){.dust,.tw,.rt,.needle{animation:none}}
</style>
</helmet>
<div style="width: ${W}px; height: ${H}px; box-sizing: border-box; padding: 34px 40px; display: flex; flex-direction: column; gap: 20px; background: #f3f1ec; color: #1c1a17; font-family: ${SANS}">
<header style="display: flex; align-items: baseline; gap: 18px">
<h1 style="margin: 0; font-size: 30px; line-height: 36px; font-weight: 800">${t.name}</h1>
<p style="margin: 0; font-size: 16px; line-height: 24px; color: #55514a">${t.tagline}</p>
</header>
<div style="display: flex; gap: 40px">
<sc-for list="{{ modes }}" as="m" hint-placeholder-count="2">
<section class="{{ m.cls }}" style="position: relative; flex: none; width: 640px; height: 740px; box-sizing: border-box; border-radius: 14px; overflow: hidden; background: var(--s0); color: var(--tx); border: 1px solid var(--ln); font-family: ${t.font}">
${t.scene}
<div style="position: relative; display: flex; flex-direction: column; height: 100%">
<div style="display: flex; align-items: center; gap: 10px; padding: 12px 18px; background: var(--s1); border-bottom: 1px solid var(--ln); font: 13px/18px ${SANS}">
<span style="font-weight: 600">Fuel plan for the desert loop</span>
<span style="color: var(--mu)">{{ m.label }}</span>
<span aria-hidden="true" style="margin-left: auto; display: flex; gap: 6px">
<span style="width: 12px; height: 12px; border-radius: 50%; border: 1px solid var(--mu); background: var(--s0)"></span>
<span style="width: 12px; height: 12px; border-radius: 50%; border: 1px solid var(--mu); background: var(--ac)"></span>
<span style="width: 12px; height: 12px; border-radius: 50%; border: 1px solid var(--mu); background: var(--ok)"></span>
<span style="width: 12px; height: 12px; border-radius: 50%; border: 1px solid var(--mu); background: var(--wn)"></span>
<span style="width: 12px; height: 12px; border-radius: 50%; border: 1px solid var(--mu); background: var(--pr)"></span>
</span>
</div>
<div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; padding: 20px 26px">
${t.user}
${t.tool}
${t.assistant}
</div>
${t.band}
<div style="display: flex; align-items: center; margin: 10px 18px 16px; padding: 12px 14px; background: var(--s2); border: 1px solid var(--ln); border-radius: 12px; font: 14px/20px ${SANS}; color: var(--mu)">
<span>Reply to Claude…</span><span style="margin-left: auto; font-size: 12px">The message box keeps the app's own look</span>
</div>
</div>
</section>
</sc-for>
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${H}}}'>
class Component extends DCLogic {
renderVals() {
return { modes: [{ cls: 'day', label: 'Light mode' }, { cls: 'night', label: 'Dark mode' }] };
}
}
</script>
</body>
</html>
`

for (const t of themes) {
  writeFileSync(join(out, t.file), page(t))
}

const pos = [[0, 0], [W + 80, 0], [0, H + 150], [W + 80, H + 150]]
const boards = {}
themes.forEach((t, i) => {
  boards[t.file] = { x: pos[i][0], y: pos[i][1], w: W, h: H, title: t.title }
})

writeFileSync(join(out, 'canvas.json'), JSON.stringify({
  v: 3,
  createdOnFiles: { v: 1, at: new Date().toISOString().replace(/\.\d+Z$/, 'Z') },
  title: 'Baja and overlanding theme previews',
  launch: { view: 'canvas' },
  pages: [],
  boards,
  order: themes.map(t => t.file),
  notes: { heading: { x: 0, y: -300, text: 'Four theme directions, light and dark', kind: 'title1', maxW: 2 * W + 80 } },
  designSystems: [],
}))

console.log(themes.map(t => `${t.file} ${page(t).length}`).join('\n'))

