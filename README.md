# Space Typing Invaders

A browser typing game for the SDLC workshop: destroy falling “invader” words by typing them before they cross the danger line.

- **No external APIs** — words come from `src/data/words.ts` only.
- **Static deploy** — build output is plain HTML/JS/CSS.

## Quick start

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Click the playfield or press **Enter** to start. Type letters to match falling words; **Backspace** edits your buffer.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve `dist/` locally |

## Make the repo public

1. Create a new **public** repository on GitHub (for example `sdlc-typing-invaders`).
2. Push this project:

```bash
git remote add origin git@github.com:YOUR_USER/sdlc-typing-invaders.git
git push -u origin main
```

3. In the repo: **Settings → Pages → Build and deployment → GitHub Actions** (workflow included).

After the workflow runs, the game is available at:

`https://YOUR_USER.github.io/sdlc-typing-invaders/`

## PRD

- Local copy: [prd.md](./prd.md)
- Notion: [Planning for SDLC Workshop](https://www.notion.so/cursorai/Planning-for-SDLC-Workshop-36dda74ef045802caa0dc6a009112c42)

## License

MIT — see [LICENSE](LICENSE).
