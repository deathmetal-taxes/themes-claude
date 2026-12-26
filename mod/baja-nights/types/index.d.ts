export type BajaScene = 'camp' | 'race' | 'roadbook' | 'cockpit'

declare module 'claude-code' {
  interface PluginState {
    'baja-nights': {
      /** The scene behind the chat. */
      scene: BajaScene
      /** Whole percent of the context window still free, or null before the first reply. */
      left: number | null
      /** The trail-talk word for the turn that is running. */
      word: string
    }
  }
}
