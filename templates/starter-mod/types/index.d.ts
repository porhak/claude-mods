export type Count = number

// Every value the mod keeps in `$.state` is declared here, under the mod's name.
declare module 'claude-code' {
  interface PluginState {
    'starter-mod': { count: Count }
  }
}
