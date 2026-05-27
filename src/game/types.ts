export type GamePhase = 'ready' | 'playing' | 'gameover'

export interface Invader {
  id: number
  text: string
  x: number
  y: number
}

export interface Burst {
  x: number
  y: number
  ttl: number
}

export interface GameSnapshot {
  phase: GamePhase
  score: number
  lives: number
  level: number
  buffer: string
  invaders: readonly Invader[]
  wordsDestroyed: number
  fallSpeed: number
  highlightedId: number | null
  bursts: readonly Burst[]
}
