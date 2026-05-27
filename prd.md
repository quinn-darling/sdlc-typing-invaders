# Product Requirements Document (PRD) — Space Typing Invaders

| Field | Value |
| --- | --- |
| Status | Draft |
| Version | 1.0 |
| Last updated | 2026-05-27 |
| Owner | Workshop participant |
| Source | [Planning for SDLC Workshop](https://www.notion.so/cursorai/Planning-for-SDLC-Workshop-36dda74ef045802caa0dc6a009112c42) |

## 1. Executive summary

Build a browser-based typing practice game inspired by Space Invaders. Words descend the screen; the player destroys them by typing each word correctly before it reaches the bottom. The product is intentionally simple: no external APIs, stubbed/local word data only, and a public static deployment suitable for the SDLC workshop.

## 2. Problem statement

Typing drills are repetitive. A game-like experience with clear feedback and escalating difficulty can make practice more engaging while still measuring accuracy and speed.

## 3. Goals and success metrics

### Goals

- Improve typing accuracy and speed through repeated word completion under time pressure.
- Deliver a playable MVP in a single static web app with no backend.

### Success metrics

- Player can start a round, type words, see score increase, and lose when words reach the bottom.
- Median session length ≥ 2 minutes (qualitative workshop demo).
- Zero runtime dependency on third-party APIs.

## 4. Target users

- **Primary:** Individual learners practicing typing (workshop attendee).
- **Secondary:** Casual players who want a short arcade-style typing break.

## 5. User stories

| ID | Story | Priority |
| --- | --- | --- |
| US-1 | As a player, I see words falling from the top so I know what to type. | P0 |
| US-2 | As a player, when I type a word correctly, it is destroyed and I earn points. | P0 |
| US-3 | As a player, I see my current input and which falling word I am targeting. | P0 |
| US-4 | As a player, I lose lives or the round when too many words reach the bottom. | P0 |
| US-5 | As a player, difficulty increases over time (faster fall speed and/or more spawns). | P1 |
| US-6 | As a player, I can restart after game over without reloading dependencies from the network. | P1 |

## 6. Scope

### In scope (MVP)

- Canvas or DOM-based playfield with multiple simultaneous falling words.
- Keyboard input capture; match longest prefix against active targets.
- Local stub word list (bundled JSON/TS module); no dictionary API.
- Score, lives, game over, and restart.
- Responsive layout for desktop workshop demo.
- Public repo with static hosting instructions (e.g. GitHub Pages).

### Out of scope

- User accounts, cloud saves, or leaderboards.
- External word APIs (Datamuse, Oxford, etc.).
- Multiplayer.
- Mobile-optimized touch keyboard (nice-to-have later).

## 7. Functional requirements

### FR-1 Game loop

- Spawn words at random horizontal positions at the top on a timer.
- Each word moves downward at a configurable pixels-per-second rate.

### FR-2 Typing and targeting

- Keystrokes append to a buffer; Backspace removes one character.
- When buffer exactly matches a visible word (case-insensitive), that word is removed and score += word length × multiplier.
- Partial matches highlight the best matching target (longest prefix match).

### FR-3 Failure conditions

- If a word’s bottom edge crosses a danger line, remove the word and decrement lives.
- At 0 lives: game over overlay with final score and Play Again.

### FR-4 Progression

- Every N seconds, increase spawn rate or fall speed up to a cap.

### FR-5 Data (stubbed)

- Word pool loaded from `src/data/words.ts` (or equivalent) with ≥ 50 curated words; optional difficulty tiers in the same file.
- No `fetch()` to third-party hosts in production build.

## 8. Non-functional requirements

- **NFR-1 Performance:** 60 FPS target on modern laptop; game loop via `requestAnimationFrame`.
- **NFR-2 Privacy:** No analytics SDKs required for MVP.
- **NFR-3 Accessibility:** Visible focus on input area; high-contrast text; document keyboard-only play.
- **NFR-4 Portability:** Runs via `npm run dev` and `npm run build`; output is static files only.
- **NFR-5 Licensing:** Public repository with permissive license (MIT).

## 9. UX and visual design

- Retro space theme: dark background, monospace or pixel-adjacent font, neon accents.
- HUD: score (top), lives (hearts or numeric), level/wave indicator.
- Falling words rendered as “invader” chips with current match highlighted.
- Game over modal: final score, words destroyed count, restart button.

## 10. Technical approach

| Layer | Choice | Rationale |
| --- | --- | --- |
| Stack | Vite + TypeScript + vanilla DOM/canvas | Minimal deps, fast workshop setup |
| Data | In-repo stub word list | No API keys or network failure modes |
| Deploy | Static `dist/` to GitHub Pages | Satisfies “public project” requirement |

## 11. Acceptance criteria (MVP done when)

- [x] Words spawn and fall continuously during play.
- [x] Correct full word input destroys exactly one matching invader and updates score.
- [x] Words reaching the bottom reduce lives; at 0 lives, game stops with restart.
- [x] Difficulty ramps during a single session.
- [x] App runs with no calls to external APIs (verified in Network tab).
- [x] README documents local run, build, and public deploy steps.

## 12. Milestones

1. **M1 — Scaffold:** Repo, PRD (this doc), stub words, empty playfield.
2. **M2 — Core loop:** Spawn, fall, type-to-destroy, score.
3. **M3 — Polish:** Lives, game over, ramp, styling.
4. **M4 — Publish:** Public remote, Pages workflow, demo URL in README.

## 13. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Ambiguous target when multiple words share prefixes | Prefer longest match; break ties by lowest word on screen |
| Scope creep (sound, skins, online LB) | Defer to post-MVP backlog |

## 14. Open questions

- Should incorrect Enter key clear buffer or penalize score? *(Default: clear buffer, no penalty.)*
- Maximum concurrent invaders on screen? *(Default: 8.)*

## 15. Appendix — Original workshop note

> I want to build a simple typing game that will improve my typing through a space invaders style game where i need to type words correctly in order to score. The words should slowly move down the screen and be destroyed when i type them

## 16. Implementation

This repository is the implementation of the PRD. See [README.md](./README.md) for run, build, and deploy instructions.
