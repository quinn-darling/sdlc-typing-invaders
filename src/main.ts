import './style.css'
import { TypingInvadersEngine } from './game/engine'
import type { Invader } from './game/types'

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <div class="shell">
    <header class="hud">
      <div class="brand">
        <span class="logo" aria-hidden="true">▮▮▮</span>
        <h1>Space Typing Invaders</h1>
      </div>
      <div class="stats" role="status" aria-live="polite">
        <div class="stat"><span class="label">Score</span><span id="score">0</span></div>
        <div class="stat"><span class="label">Lives</span><span id="lives">3</span></div>
        <div class="stat"><span class="label">Wave</span><span id="level">1</span></div>
      </div>
    </header>
    <main class="arena-wrap">
      <canvas id="arena" width="960" height="560" tabindex="0" aria-label="Playfield — click here then type"></canvas>
      <div id="overlay" class="overlay hidden">
        <p id="overlay-title" class="overlay-title"></p>
        <p id="overlay-sub" class="overlay-sub"></p>
        <button type="button" id="overlay-btn" class="btn">Play</button>
        <p class="hint">Press Enter or click to start · Type words to destroy invaders</p>
      </div>
    </main>
    <footer class="input-bar">
      <span class="input-label">Your input</span>
      <output id="typed" class="typed" aria-live="polite"></output>
      <p class="help">Letters only · Backspace edits · Enter starts or clears buffer</p>
    </footer>
  </div>
`

const canvas = document.querySelector<HTMLCanvasElement>('#arena')!
const ctx = canvas.getContext('2d')!
const scoreEl = document.querySelector('#score')!
const livesEl = document.querySelector('#lives')!
const levelEl = document.querySelector('#level')!
const typedEl = document.querySelector('#typed')!
const overlay = document.querySelector('#overlay')!
const overlayTitle = document.querySelector('#overlay-title')!
const overlaySub = document.querySelector('#overlay-sub')!
const overlayBtn = document.querySelector<HTMLButtonElement>('#overlay-btn')!

const engine = new TypingInvadersEngine()

function resizeCanvas(): void {
  const rect = canvas.getBoundingClientRect()
  const dpr = window.devicePixelRatio || 1
  canvas.width = Math.floor(rect.width * dpr)
  canvas.height = Math.floor(rect.height * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  engine.resize(rect.width, rect.height)
}

function drawInvader(inv: Invader, highlighted: boolean, buffer: string): void {
  const padX = 14
  ctx.font = '600 18px "JetBrains Mono", ui-monospace, monospace'
  const w = ctx.measureText(inv.text).width + padX * 2
  const h = 36
  const x = inv.x - w / 2
  const y = inv.y

  ctx.fillStyle = highlighted ? 'rgba(56, 189, 248, 0.25)' : 'rgba(15, 23, 42, 0.85)'
  ctx.strokeStyle = highlighted ? '#38bdf8' : '#64748b'
  ctx.lineWidth = highlighted ? 2 : 1
  roundRect(ctx, x, y, w, h, 8)
  ctx.fill()
  ctx.stroke()

  const lower = inv.text.toLowerCase()
  const matchLen = buffer.length && lower.startsWith(buffer) ? buffer.length : 0

  let cursorX = x + padX
  const baseY = y + h / 2
  ctx.textBaseline = 'middle'

  for (let i = 0; i < inv.text.length; i++) {
    const ch = inv.text[i]!
    const matched = i < matchLen
    ctx.fillStyle = matched ? '#f0abfc' : '#e2e8f0'
    ctx.fillText(ch, cursorX, baseY)
    cursorX += ctx.measureText(ch).width
  }
}

function roundRect(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}

function drawFrame(): void {
  const rect = canvas.getBoundingClientRect()
  const snap = engine.snapshot()

  const grd = ctx.createLinearGradient(0, 0, 0, rect.height)
  grd.addColorStop(0, '#020617')
  grd.addColorStop(1, '#0f172a')
  ctx.fillStyle = grd
  ctx.fillRect(0, 0, rect.width, rect.height)

  for (let i = 0; i < 40; i++) {
    const sx = (i * 97) % rect.width
    const sy = ((performance.now() / 50 + i * 31) % rect.height)
    ctx.fillStyle = 'rgba(148, 163, 184, 0.35)'
    ctx.fillRect(sx, sy, 2, 2)
  }

  ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)'
  ctx.setLineDash([6, 6])
  ctx.beginPath()
  const dangerY = rect.height - 48
  ctx.moveTo(0, dangerY)
  ctx.lineTo(rect.width, dangerY)
  ctx.stroke()
  ctx.setLineDash([])

  for (const inv of snap.invaders) {
    drawInvader(inv, inv.id === snap.highlightedId, snap.buffer)
  }

  for (const burst of snap.bursts) {
    const t = burst.ttl / 0.35
    const radius = 12 + (1 - t) * 28
    ctx.beginPath()
    ctx.arc(burst.x, burst.y, radius, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(240, 171, 252, ${t * 0.9})`
    ctx.lineWidth = 3 * t
    ctx.stroke()
    ctx.fillStyle = `rgba(56, 189, 248, ${t * 0.35})`
    ctx.fill()
  }

  scoreEl.textContent = String(snap.score)
  livesEl.textContent = String(snap.lives)
  levelEl.textContent = String(snap.level)
  typedEl.textContent = snap.buffer || '—'

  if (snap.phase === 'ready') {
    overlay.classList.remove('hidden')
    overlayTitle.textContent = 'Space Typing Invaders'
    overlaySub.textContent = 'Type falling words before they cross the red line.'
    overlayBtn.textContent = 'Start mission'
  } else if (snap.phase === 'gameover') {
    overlay.classList.remove('hidden')
    overlayTitle.textContent = 'Game over'
    overlaySub.textContent = `Final score ${snap.score} · ${snap.wordsDestroyed} words destroyed`
    overlayBtn.textContent = 'Play again'
  } else {
    overlay.classList.add('hidden')
  }
}

function loop(now: number): void {
  engine.tick(now)
  drawFrame()
  requestAnimationFrame(loop)
}

function onKeyDown(e: KeyboardEvent): void {
  if (e.key === 'Tab' || e.metaKey || e.ctrlKey || e.altKey) return
  e.preventDefault()
  engine.handleKey(e.key)
}

function focusArena(): void {
  canvas.focus({ preventScroll: true })
}

overlayBtn.addEventListener('click', () => {
  focusArena()
  engine.handleKey('Enter')
})
canvas.addEventListener('click', focusArena)
window.addEventListener('keydown', onKeyDown)
window.addEventListener('resize', resizeCanvas)

resizeCanvas()
focusArena()
requestAnimationFrame(loop)
