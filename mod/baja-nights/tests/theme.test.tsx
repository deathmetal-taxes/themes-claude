import { expect, test } from 'claude-code/testing'
import type { CommandRunInput, On, ThemeSetArgs } from 'claude-code'

const KEYS = ['camp', 'race', 'roadbook', 'cockpit'] as const
// The app leaves out a backdrop that passes this once it has rewritten the markup.
const LIMIT = 110000

/** Stands in for the engine, and records every theme the mod sets. */
const engine = (on: On, stored?: string, percent?: number) => {
  const themes: ThemeSetArgs[] = []
  const saved: unknown[] = []
  const store = new Map<string, unknown>(stored === undefined ? [] : [['scene', stored]])
  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => {
    store.set(e.key, e.value)
    saved.push(e.value)

    return { value: undefined }
  })
  on('command.register', () => ({ value: { command: 'scene' } }))
  on('theme.set', (_, e) => {
    themes.push(e)

    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  on('session.usage', () => ({
    value: { startedAt: 0, context: percent === undefined ? { window: 200000 } : { window: 200000, percent }, rateLimits: [] },
  }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.toast', () => ({ value: undefined }))

  return { themes, saved }
}

/** What the engine stamps on a command a person typed. */
const typed = (args: string): CommandRunInput => ({
  command: 'scene',
  args,
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
})

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const
const BAND = {
  plugin: 'baja-nights',
  component: 'AbovePrompt',
  surface: 'desktop',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 4, bodyColumns: 80, scroll: { offset: 0, bodyRows: 4 }, view: {} },
} as const

/** The scene a theme's backdrop is for: its name with the theme's prefix taken off. */
const backdropOf = (theme: ThemeSetArgs | undefined) =>
  theme?.backdrop !== undefined && 'scene' in theme.backdrop ? theme.backdrop.scene?.replace(/^baja-nights-/, '') : undefined

test('a new session starts on the camp scene, with sound and styles', async ($, on) => {
  const { themes } = engine(on)
  await $.session.start(START)

  expect(themes.length).toBe(1)
  expect(backdropOf(themes[0])).toBe('camp')
  expect(themes[0]?.overrideColorScheme).toBe('dark')
  expect(themes[0]?.colors?.inputs.dark).toBeDefined()
  expect(themes[0]?.style).toBeDefined()
  expect(themes[0]?.sound?.ambience).toBeDefined()
})

test('a session comes back on the scene that was stored', async ($, on) => {
  const { themes } = engine(on, 'cockpit')
  await $.session.start(START)

  expect(backdropOf(themes[0])).toBe('cockpit')
})

test('/scene with a name sets that scene and stores it', async ($, on) => {
  const { themes, saved } = engine(on)
  await $.session.start(START)

  for (const key of KEYS) {
    const ran = await $.command.run(typed(key))
    expect(backdropOf(themes.at(-1))).toBe(key)
    expect(saved.at(-1)).toBe(key)
    // The art is never blurred behind the panels.
    const backdrop = themes.at(-1)?.backdrop
    expect(backdrop !== undefined && 'glass' in backdrop && backdrop.glass !== false ? backdrop.glass?.blur : undefined).toBe(0)
    expect(ran.text).toMatch(/^Scene: /)
  }
})

test('/scene alone steps to the next scene, and wraps', async ($, on) => {
  const { themes } = engine(on, 'cockpit')
  await $.session.start(START)
  await $.command.run(typed(''))

  expect(backdropOf(themes.at(-1))).toBe('camp')
})

test('an unknown scene name sets nothing', async ($, on) => {
  const { themes, saved } = engine(on)
  await $.session.start(START)
  const ran = await $.command.run(typed('moon'))

  expect(themes.length).toBe(1)
  expect(saved.length).toBe(0)
  expect(ran.text).toMatch(/no scene called/)
})

test('each scene draws a pure vector backdrop the app will keep', async ($, on) => {
  engine(on)
  await $.session.start(START)

  // The app names an installed plugin differently from one loaded from a folder,
  // so the art must draw whatever name the backdrop carries.
  for (const key of KEYS) {
    for (const [surface, setBy] of [['desktop', 'baja-nights@themes-claude'], ['mobile', 'baja-nights']] as const) {
      const ui = await $.ui.mount({
        plugin: 'baja-nights',
        component: 'Backdrop',
        surface,
        props: { scene: `baja-nights-${key}`, plugin: setBy, glass: { blur: 0, opacity: 0.3 } },
      })
      const svg = await ui.find({ type: 'Svg' })
      const source = String(svg?.props.source)

      expect(source.startsWith('<svg ')).toBe(true)
      expect(source.endsWith('</svg>')).toBe(true)
      expect(source.length).toBeLessThan(LIMIT)
      expect(source).toMatch(/preserveAspectRatio="x(Mid|Max)YMid slice"/)
      expect(/<image|href|url\(|data:|<\?|\\/.test(source)).toBe(false)
      // No control character but a line feed: a carriage return would count as one.
      expect(/[\u0000-\u0009\u000b-\u001f\u007f]/.test(source)).toBe(false)
      expect(String(svg?.props.alt).length).toBeGreaterThan(20)
      await ui.unmount()
    }
  }
})

test('the band shows the fuel gauge, and its button switches the scene', async ($, on) => {
  const { themes, saved } = engine(on, undefined, 38)
  await $.session.start(START)
  const ui = await $.ui.mount(BAND)

  expect((await ui.find({ type: 'Text', text: /context left/ }))?.text).toBe('62% context left')
  expect((await ui.find({ key: 'scene' }))?.props.label).toBe('Scene: Camp')

  await ui.press({ key: 'scene' })
  expect(backdropOf(themes.at(-1))).toBe('race')
  expect(saved.at(-1)).toBe('race')
  expect((await ui.find({ key: 'scene' }))?.props.label).toBe('Scene: Race')
  await ui.unmount()
})

test('the gauge reads a full tank before the first reply', async ($, on) => {
  engine(on)
  await $.session.start(START)
  const ui = await $.ui.mount(BAND)

  expect(await ui.find({ type: 'Text', text: /Full tank/ })).toBeDefined()
  await ui.unmount()
})

test('the plain working word becomes trail talk, and a real step is left alone', async ($, on) => {
  engine(on, 'race')
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>{e.component === 'Spinner' ? e.props.word : ''}</Text>
  })
  await $.session.start(START)
  await $.prompt.submit({ text: 'plan the loop', wait: false, origin: { kind: 'composer' } })
  const spinner = (word: string) =>
    $.ui.mount({
      plugin: 'baja-nights',
      component: 'Spinner',
      surface: 'desktop',
      props: { word, message: null, suffix: '…', mode: 'thinking' },
    })

  const plain = await spinner('Working')
  const shown = (await plain.find({ type: 'Text' }))?.text ?? ''
  expect(shown).not.toBe('Working')
  expect(shown.length).toBeGreaterThan(5)
  await plain.unmount()

  // The band says the same word while the turn runs.
  const band = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking: true } })
  expect((await band.find({ key: 'word' }))?.text).toBe(`${shown}…`)
  await band.unmount()

  const step = await spinner('Creating notes.md')
  expect((await step.find({ type: 'Text' }))?.text).toBe('Creating notes.md')
  await step.unmount()
})

test('the fuel light comes on once when context runs low', async ($, on) => {
  const toasts: string[] = []
  let percent = 40
  on('store.get', () => ({ value: undefined }))
  on('command.register', () => ({ value: { command: 'scene' } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'theme' } }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000, percent }, rateLimits: [] } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.complete', () => ({ text: '' }))
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined }
  })
  await $.session.start(START)
  const turn = { answer: 'ok', durationMs: 10, isAborted: false, turnId: 't', reason: 'answer' } as const

  percent = 88
  await $.turn.complete(turn)
  await $.turn.complete(turn)
  expect(toasts).toEqual(['Fuel light on: 12% context left'])
})

test("another theme's backdrop is left to its own plugin", async ($, on) => {
  engine(on)
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })
  await $.session.start(START)
  const ui = await $.ui.mount({
    plugin: 'baja-nights',
    component: 'Backdrop',
    surface: 'desktop',
    props: { scene: 'camp', plugin: 'someone-else', glass: false },
  })

  expect(await ui.find({ type: 'Svg' })).toBeUndefined()
  expect((await ui.find({ type: 'Text' }))?.text).toBe('engine')
  await ui.unmount()
})
