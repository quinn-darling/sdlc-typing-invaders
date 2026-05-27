/** Local stub word pool — no external API. */

export type WordTier = 'easy' | 'medium' | 'hard'

export const WORDS_BY_TIER: Record<WordTier, readonly string[]> = {
  easy: [
    'code',
    'ship',
    'star',
    'laser',
    'orbit',
    'pixel',
    'blast',
    'alien',
    'nova',
    'comet',
    'drift',
    'pulse',
    'lunar',
    'flare',
    'probe',
    'dock',
    'warp',
    'void',
    'beam',
    'grid',
  ],
  medium: [
    'asteroid',
    'nebula',
    'capsule',
    'thruster',
    'gravity',
    'quantum',
    'station',
    'defense',
    'invader',
    'mission',
    'console',
    'vector',
    'module',
    'signal',
    'shield',
    'plasma',
    'galaxy',
    'rocket',
    'typing',
    'cursor',
  ],
  hard: [
    'supernova',
    'trajectory',
    'hyperspace',
    'workshop',
    'repository',
    'deployment',
    'interface',
    'algorithm',
    'simulation',
    'navigation',
    'acceleration',
    'constellation',
    'engineering',
    'performance',
    'architecture',
  ],
}

export function pickRandomWord(tier: WordTier): string {
  const pool = WORDS_BY_TIER[tier]
  return pool[Math.floor(Math.random() * pool.length)]!
}

export function tierForLevel(level: number): WordTier {
  if (level >= 5) return 'hard'
  if (level >= 3) return 'medium'
  return 'easy'
}
