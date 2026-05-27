import { pickRandomWord, tierForLevel } from '../data/words'
import type { Burst, GameSnapshot, Invader, GamePhase } from './types'

const MAX_INVADERS = 8
const SPAWN_INTERVAL_MS = 2200
const DANGER_PADDING = 48
const BASE_FALL_SPEED = 42

export class TypingInvadersEngine {
  private phase: GamePhase = 'ready'
  private score = 0
  private lives = 3
  private level = 1
  private buffer = ''
  private wordsDestroyed = 0
  private invaders: Invader[] = []
  private nextId = 1
  private fallSpeed = BASE_FALL_SPEED
  private spawnTimer = 0
  private levelTimer = 0
  private width = 800
  private height = 520
  private lastTime = 0
  private bursts: Burst[] = []

  private readonly rng: () => number

  constructor(rng: () => number = Math.random) {
    this.rng = rng
  }

  resize(width: number, height: number): void {
    this.width = width
    this.height = height
  }

  start(): void {
    this.phase = 'playing'
    this.score = 0
    this.lives = 3
    this.level = 1
    this.buffer = ''
    this.wordsDestroyed = 0
    this.invaders = []
    this.nextId = 1
    this.fallSpeed = BASE_FALL_SPEED
    this.spawnTimer = 0
    this.levelTimer = 0
    this.bursts = []
    this.spawnInvader()
  }

  tick(now: number): void {
    if (this.phase !== 'playing') return
    const dt = this.lastTime ? (now - this.lastTime) / 1000 : 0
    this.lastTime = now
    if (dt <= 0 || dt > 0.2) return

    this.bursts = this.bursts
      .map((b) => ({ ...b, ttl: b.ttl - dt }))
      .filter((b) => b.ttl > 0)

    this.spawnTimer += dt * 1000
    const spawnInterval = Math.max(900, SPAWN_INTERVAL_MS - this.level * 140)
    while (this.spawnTimer >= spawnInterval) {
      this.spawnTimer -= spawnInterval
      this.spawnInvader()
    }

    this.levelTimer += dt
    if (this.levelTimer >= 18) {
      this.levelTimer = 0
      this.level += 1
      this.fallSpeed = Math.min(160, this.fallSpeed + 8)
    }

    const dangerY = this.height - DANGER_PADDING
    for (const inv of this.invaders) {
      inv.y += this.fallSpeed * dt
    }

    const escaped = this.invaders.filter((inv) => inv.y >= dangerY)
    if (escaped.length > 0) {
      this.lives -= escaped.length
      const escapedIds = new Set(escaped.map((i) => i.id))
      this.invaders = this.invaders.filter((i) => !escapedIds.has(i.id))
      if (this.lives <= 0) {
        this.lives = 0
        this.phase = 'gameover'
        this.buffer = ''
      }
    }
  }

  handleKey(key: string): void {
    if (key === 'Enter') {
      if (this.phase === 'ready' || this.phase === 'gameover') {
        this.lastTime = 0
        this.start()
      } else if (this.phase === 'playing') {
        this.buffer = ''
      }
      return
    }

    if (this.phase !== 'playing') return

    if (key === 'Backspace') {
      this.buffer = this.buffer.slice(0, -1)
      return
    }

    if (key.length !== 1 || !/^[a-zA-Z]$/.test(key)) return

    this.buffer += key.toLowerCase()
    this.tryDestroyMatch()
  }

  snapshot(): GameSnapshot {
    const highlightedId = this.findHighlightTarget()?.id ?? null
    return {
      phase: this.phase,
      score: this.score,
      lives: this.lives,
      level: this.level,
      buffer: this.buffer,
      invaders: [...this.invaders],
      wordsDestroyed: this.wordsDestroyed,
      fallSpeed: this.fallSpeed,
      highlightedId,
      bursts: [...this.bursts],
    }
  }

  private spawnInvader(): void {
    if (this.invaders.length >= MAX_INVADERS) return
    const text = pickRandomWord(tierForLevel(this.level))
    const margin = 80
    const x = margin + this.rng() * (this.width - margin * 2)
    this.invaders.push({
      id: this.nextId++,
      text,
      x,
      y: -20,
    })
  }

  private tryDestroyMatch(): void {
    const buf = this.buffer
    if (!buf) return

    const matches = this.invaders.filter((inv) =>
      inv.text.toLowerCase().startsWith(buf),
    )
    const exactMatches = matches.filter((inv) => inv.text.toLowerCase() === buf)
    if (exactMatches.length === 0) return
    const exact = exactMatches.reduce((best, cur) => (cur.y > best.y ? cur : best))

    this.bursts.push({ x: exact.x, y: exact.y + 18, ttl: 0.35 })
    this.invaders = this.invaders.filter((i) => i.id !== exact.id)
    this.score += exact.text.length * 10 * this.level
    this.wordsDestroyed += 1
    this.buffer = ''
  }

  private findHighlightTarget(): Invader | undefined {
    const buf = this.buffer
    if (!buf) return undefined

    const matches = this.invaders.filter((inv) =>
      inv.text.toLowerCase().startsWith(buf),
    )
    if (matches.length === 0) return undefined

    return matches.reduce((best, cur) => (cur.y > best.y ? cur : best))
  }
}
