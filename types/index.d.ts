export type Undo = { original: string; refined: string }

declare module 'claude-code' {
  interface PluginState {
    raffiner: { isBusy: boolean; undo: Undo | null }
  }
}
