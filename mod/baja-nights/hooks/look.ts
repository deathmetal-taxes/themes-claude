import type { ThemeAmbience, ThemeBackdropGlass, ThemeCue, ThemeSetArgs, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
import type { SceneKey } from './scenes'

// Night desert: deep blue surfaces and one warm light.
const { theme, problems } = makeColors({
  label: 'Baja Nights',
  only: 'dark',
  roles: { accent: '#f0a24e', danger: '#e5645a', success: '#6fbf8a', warning: '#e6c84f', pro: '#b9a2f0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0a1020',
        'surface-1': '#0e1528',
        'surface-2': '#121a30',
        'surface-3': '#162038',
        'text-primary': '#ece8f2',
        'text-secondary': '#c3c7da',
        'text-muted': '#9da4bd',
      },
    },
  },
})

/** The line that would stop the desktop app painting the colors, if there is one. */
export const UNPAINTED = problems.find(line => line.startsWith("Desktop won't paint"))

/** The order `/scene` steps through. */
export const ORDER: readonly SceneKey[] = ['camp', 'race', 'roadbook', 'cockpit']

type Scene = {
  /** The short name on the switch button. */
  button: string
  /** What the context gauge is called. */
  gauge: string
  /** Shown while Claude works. */
  words: readonly string[]
  glass: ThemeBackdropGlass
  ambience: ThemeAmbience
}

const wind = (gain: number): ThemeAmbience['layers'][number] => ({
  wave: 'pink',
  drone: true,
  gain,
  filter: { type: 'lowpass', hz: 320, to: 620 },
})

export const DETAILS: Record<SceneKey, Scene> = {
  camp: {
    button: 'Camp',
    gauge: 'Range',
    words: ['Stoking the fire', 'Airing down', 'Leveling the truck', 'Pitching the tent', 'Brewing coffee', 'Reading the stars'],
    glass: { blur: 0, tint: '#080d1c', opacity: 0.3 },
    ambience: {
      layers: [
        wind(0.1),
        { wave: 'crackle', scatter: 5, gain: 0.16, release: 0.05, filter: { type: 'bandpass', hz: 1800 } },
        { wave: 'brown', drone: true, gain: 0.08, filter: { type: 'lowpass', hz: 180 } },
      ],
    },
  },
  race: {
    button: 'Race',
    gauge: 'Fuel',
    words: ['Spooling up', 'Hitting the whoops', 'Chasing dust', 'Reading the terrain', 'Holding the line', 'Passing in the silt'],
    glass: { blur: 0, tint: '#080d1c', opacity: 0.3 },
    ambience: {
      layers: [
        { wave: 'saw', notes: ['E1', 'B1'], drone: true, gain: 0.07, filter: { type: 'lowpass', hz: 110, to: 170 }, tremolo: { hz: 9, depth: 0.25 } },
        { wave: 'brown', drone: true, gain: 0.12, filter: { type: 'lowpass', hz: 260 } },
        wind(0.08),
      ],
    },
  },
  roadbook: {
    button: 'Roadbook',
    gauge: 'Range',
    words: ['Checking the roadbook', 'Plotting waypoints', 'Reading the map', 'Marking the turn', 'Scouting the line', 'Resetting the trip meter'],
    // The moonlit valley is the lightest scene, so its panels are tinted a little darker.
    glass: { blur: 0, tint: '#070b18', opacity: 0.42 },
    ambience: {
      layers: [
        wind(0.12),
        { wave: 'sine', notes: ['E6', 'F#6', 'E6', 'D6'], scatter: 0.5, gain: 0.03, attack: 0.02, release: 0.12, pan: 0.5, tremolo: { hz: 22, depth: 0.9 } },
      ],
    },
  },
  cockpit: {
    button: 'Cockpit',
    gauge: 'Fuel',
    words: ['Shifting to 4H', 'Locking the diff', 'Watching the gauges', 'Dialing in the shocks', 'Flipping on the lights', 'Feathering the throttle'],
    glass: { blur: 0, tint: '#080d1c', opacity: 0.3 },
    ambience: {
      layers: [
        { wave: 'triangle', notes: ['E1', 'E2'], drone: true, gain: 0.08, filter: { type: 'lowpass', hz: 140 }, tremolo: { hz: 6, depth: 0.15 } },
        { wave: 'brown', drone: true, gain: 0.1, filter: { type: 'lowpass', hz: 200, to: 320 } },
      ],
    },
  },
}

// Short and soft: they play beside someone's work all day.
const CUES: NonNullable<ThemeSound['cues']> = {
  send: { layers: [{ wave: 'sine', notes: ['E4', 'B4'], step: 0.06, gain: 0.12, release: 0.18 }] } satisfies ThemeCue,
  tool: { layers: [{ wave: 'crackle', gain: 0.06, release: 0.04, filter: { type: 'bandpass', hz: 2400 } }] } satisfies ThemeCue,
  done: { layers: [{ wave: 'bell', notes: ['E5', 'G#5', 'B5'], step: 0.09, gain: 0.14, release: 0.9 }], reverb: 0.25 } satisfies ThemeCue,
  ask: { layers: [{ wave: 'bell', notes: ['B4', 'E5'], step: 0.12, gain: 0.14, release: 0.6 }] } satisfies ThemeCue,
  error: { layers: [{ wave: 'triangle', notes: ['E3', 'D#3'], step: 0.14, gain: 0.14, release: 0.35 }] } satisfies ThemeCue,
}

// See-through boxes, so the scene shows behind the words. They stay dark enough for the
// app's light text: under about 0.55 the app may judge the words unreadable and drop the box.
const PANEL = '#090e1e99'
const EDGE = '#ffffff1f'

const STYLE: ThemeStyle = {
  UserMessage: {
    backgroundColor: '#222a4eb3',
    borderColor: '#ffffff26',
    borderWidth: 1,
    radius: [18, 18, 4, 18],
    paddingX: 16,
    paddingY: 10,
  },
  AssistantMessage: { backgroundColor: PANEL, borderColor: EDGE, borderWidth: 1, radius: 14, paddingX: 16, paddingY: 12 },
  ToolUse: { backgroundColor: PANEL, borderColor: EDGE, borderWidth: 1, radius: 12, paddingX: 10, paddingY: 4 },
}

/**
 * The whole theme for a scene. `level` leaves parts out for a build that refuses them:
 * 0 is everything, 1 has no sound, 2 has no sound and no message styles.
 */
export const look = (scene: SceneKey, level: 0 | 1 | 2): ThemeSetArgs => ({
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: backdropName(scene), glass: DETAILS[scene].glass },
  ...(level < 2 ? { style: STYLE } : {}),
  ...(level < 1 ? { sound: { ambience: DETAILS[scene].ambience, cues: CUES } } : {}),
})

export const isScene = (name: string): name is SceneKey => (ORDER as readonly string[]).includes(name)

// A backdrop is told apart by its own name, not by who the app says set it: an installed
// plugin is named differently from one loaded from a folder.
const PREFIX = 'baja-nights-'

/** The name a scene's backdrop is set under. */
export const backdropName = (scene: SceneKey): string => `${PREFIX}${scene}`

/** The scene a backdrop's name stands for, or undefined for another theme's backdrop. */
export const sceneOf = (backdrop: string): SceneKey | undefined => {
  const key = backdrop.startsWith(PREFIX) ? backdrop.slice(PREFIX.length) : ''

  return isScene(key) ? key : undefined
}
