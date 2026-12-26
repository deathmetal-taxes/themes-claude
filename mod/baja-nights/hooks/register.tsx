import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeResult } from 'claude-code'

import { DETAILS, ORDER, UNPAINTED, isScene, look } from './look'
import { SCENES } from './scenes'
import type { SceneKey } from './scenes'

const FIRST: SceneKey = 'camp'
// The key the chosen scene is kept under across sessions.
const STORE_KEY = 'scene'
// Whole percent of context left at which the gauge turns red.
const LOW = 15

const current = atom({ plugin: 'baja-nights', key: 'scene' } as const, FIRST)
const fuel = atom({ plugin: 'baja-nights', key: 'left' } as const, null)
const trail = atom({ plugin: 'baja-nights', key: 'word' } as const, '')

/** Sets the whole theme for a scene, leaving out what this build of the app refuses. */
const paint = async ($: EngineInterface, scene: SceneKey): Promise<ThemeResult | undefined> => {
  for (const level of [0, 1, 2] as const) {
    try {
      return await $.theme.set(look(scene, level))
    } catch (error) {
      $.ui.log(`baja-nights: theme refused at level ${level}: ${String(error)}`)
    }
  }

  return undefined
}

/** Shows a scene and remembers it for later sessions. */
const switchTo = async ($: EngineInterface, scene: SceneKey): Promise<ThemeResult | undefined> => {
  await update($, current, () => scene)
  await $.store.set(STORE_KEY, scene)

  return paint($, scene)
}

const after = (scene: SceneKey): SceneKey => ORDER[(ORDER.indexOf(scene) + 1) % ORDER.length] ?? FIRST

/** Reads how much of the context window is free into the gauge. */
const refuel = async ($: EngineInterface): Promise<number | null> => {
  const { context } = await $.session.usage()
  const left = context.percent === undefined ? null : Math.max(0, Math.min(100, 100 - Math.round(context.percent)))
  await update($, fuel, () => left)

  return left
}

/** The scene a typed name means: its key, or the start of its full name. */
const named = (typed: string): SceneKey | undefined => {
  const name = typed.trim().toLowerCase()

  if (isScene(name)) {
    return name
  }

  return name === '' ? undefined : ORDER.find(key => SCENES[key].name.toLowerCase().startsWith(name))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    try {
      await $.command.register({
        name: 'scene',
        description: 'Switch the night scene behind the chat: camp, race, roadbook or cockpit',
        argumentHint: '[camp|race|roadbook|cockpit]',
      })
      const stored = await $.store.get(STORE_KEY)
      const scene = typeof stored === 'string' && isScene(stored) ? stored : FIRST
      await update($, current, () => scene)

      if (UNPAINTED !== undefined) {
        $.ui.log(`baja-nights: ${UNPAINTED}`)
      }
      await paint($, scene)
      await refuel($)
    } catch (error) {
      $.ui.log(`baja-nights: could not start: ${String(error)}`)
    }

    return next(e)
  })

  on('command.run', { command: 'scene' }, async ($, e) => {
    const typed = e.args.trim()
    const scene = typed === '' ? after(await read($, current)) : named(typed)

    if (scene === undefined) {
      return { text: `There is no scene called "${typed}". Try camp, race, roadbook or cockpit.` }
    }
    const set = await switchTo($, scene)
    const note = set === undefined ? ' The app refused the theme.' : set.isDrawn ? '' : ` ${set.reason}`

    return { text: `Scene: ${SCENES[scene].name}.${note}` }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const isOurs = e.props.plugin === $.plugin.name

    if (!isOurs || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const scene = SCENES[isScene(e.props.scene) ? e.props.scene : FIRST]

    return <Svg source={scene.svg} alt={scene.alt} isInteractive />
  })

  // The band above the prompt: a fuel gauge for the context window, the trail-talk
  // word while a turn runs, and the scene switch.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || e.surface !== 'desktop') {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const scene = await read($, current)
    const left = await read($, fuel)
    const word = e.props.isWorking ? await read($, trail) : ''
    const detail = DETAILS[scene]

    return (
      <Box gap="sm" alignItems="center">
        <Text weight="semibold">{detail.gauge}</Text>
        {left !== null && (
          <Box width={14} height={0.3} backgroundColor="promptBorder">
            <Box width={`${left}%`} height={0.3} backgroundColor={left <= LOW ? 'error' : 'claude'} />
          </Box>
        )}
        <Text dimColor>{left === null ? 'Full tank' : `${left}% context left`}</Text>
        <Box flexGrow={1} />
        {word !== '' && (
          <Box key="word">
            <Text color="claude">{word}…</Text>
          </Box>
        )}
        <Button
          key="scene"
          label={`Scene: ${detail.button}`}
          onPress={async () => {
            await switchTo($, after(await read($, current)))
          }}
        />
      </Box>
    )
  })

  on('prompt.submit', async ($, e, next) => {
    try {
      const { words } = DETAILS[await read($, current)]
      const word = words[Math.floor(Math.random() * words.length)] ?? ''
      await update($, trail, () => word)
    } catch (error) {
      $.ui.log(`baja-nights: no status word: ${String(error)}`)
    }

    return next(e)
    // A status word is never a reason to hold a prompt back.
  }).catch(($, e, next) => next(e))

  // Trail talk while Claude works. The desktop app says what a step is doing
  // ("Creating notes.md"), so only its plain "Working" is replaced there.
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const isPlain = e.surface !== 'desktop' || e.props.word === 'Working'

    if (e.props.message !== null || !isPlain) {
      return next(e)
    }
    const word = await read($, trail)

    return word === '' ? next(e) : next({ ...e, props: { ...e.props, word } })
  })

  on('turn.complete', async ($, e, next) => {
    try {
      const before = await read($, fuel)
      const left = await refuel($)

      if (left !== null && left <= LOW && (before === null || before > LOW)) {
        $.ui.toast(`Fuel light on: ${left}% context left`)
      }
    } catch (error) {
      $.ui.log(`baja-nights: no gauge reading: ${String(error)}`)
    }

    return next(e)
  })
}
