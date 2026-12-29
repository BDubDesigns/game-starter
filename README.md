# game-starter

The starting point for QC Failed's browser games: portrait phone web games in TypeScript and
three.js, deployed on Cloudflare Pages. It's the setup of our first game with everything
game-specific taken out, so every new game starts with the same rules, checks and CI.

What's in it (a demo, not a game: a lit cube that spins):

- **Vite + TypeScript strict**, exact dependency versions.
- **`src/data`**: every number lives here, checked by zod at startup (`schema.ts` + `validate.ts`);
  bad data fails loudly.
- **`src/core`**: the rules, renderer-free (ESLint enforces it), with a seeded RNG for replays.
- **`src/view`**: a minimal three.js scene sized from the data, pixel ratio capped for cheap phones.
- **Playtest log**: kept on the phone, with JavaScript errors and the frame rate in it. A pattern of
  corner taps (`logs.gesture` in `src/data/logs.ts`) opens a menu that sends it to
  `functions/api/logs.ts`, a Cloudflare Pages Function, and shows a code to read it by. The code is
  [qc-kit](https://github.com/BDubDesigns/qc-kit)'s.
- **Live tuning**: change the game's numbers while it's being played, with sliders or from away by the
  device's short code (`src/data/tuning.ts` lists them, [qc-kit](https://github.com/BDubDesigns/qc-kit#tuning)
  does the rest). It's off until somebody switches it on in the grown-ups' menu, and the sliders need
  nothing set up.
- **Tests**: Vitest unit tests, and a Playwright spec on a Pixel 7 viewport that waits for the
  page's `data-view="ready"` hook.
- **CI** (GitHub Actions): typecheck, lint, format, unit tests, build, and e2e split across
  machines by measured time with [qc-kit](https://github.com/BDubDesigns/qc-kit)'s `e2e-shards`,
  on as many machines as the tests need (about 4 minutes each, at most 8). Nothing is
  protected in a new repo: `AGENTS.md` says when to require `check` and `e2e-passed` on `main`.
- **Deploys from CI**, once a game turns them on: when every check passes, CI uploads the build to
  Cloudflare Pages itself, so Cloudflare runs no builds and its free 500 a month aren't spent.
- **`AGENTS.md`**: how we work and the rules the code follows, for agents and people alike.
- **Brandon's list**: a Claude Code Stop hook and a skill (`.claude/`) and a push reminder
  (`.husky/pre-push`) that put every playtest, PR, decision and outside job that waits on him on his
  Action items in Notion. `tests/setup.test.ts` fails if a new game loses any of them.

## Use this template

1. Create the new game's repo from it, and install:

   ```bash
   gh repo create NAME --template BDubDesigns/game-starter --public --clone
   cd NAME
   npm ci          # Node version in .node-version
   ```

   **Already have a prototype? Still start here, then copy the prototype's code into the new repo**,
   never the starter's files into the prototype. The hidden folders (`.claude`, `.github`, `.husky`,
   `.vscode`) get left behind when files are copied by hand. _Why: that's how Snow Day lost the hook
   that puts playtests on Brandon's list (Dec 2026)._

2. Rename it: `name` in `package.json` (then `npm install` to update `package-lock.json`), the
   `<title>` in `index.html`, `dbName` and `filePrefix` in `src/data/logs.ts`, and `game` and
   `storageKey` in `src/data/tuning.ts`.
3. Turn on deploys (the owner does this: it needs their Cloudflare account). GitHub builds and
   tests, then uploads the result to Cloudflare Pages: `main` goes to production, and each pull
   request gets a preview, linked in a comment on it.

   ```bash
   npx wrangler login
   npx wrangler pages project create NAME --production-branch main
   gh secret set CLOUDFLARE_ACCOUNT_ID    # each asks for its value: paste it there
   gh secret set CLOUDFLARE_API_TOKEN     # permission: Account, Cloudflare Pages, Edit
   gh variable set CLOUDFLARE_PAGES_PROJECT --body NAME    # the switch: set it last
   ```

   Until that variable is set, CI only checks and the `deploy` job is skipped. Never put the token
   in a file, a chat or a note. A project made this way can't be connected to Git later (make a new
   project for that). For Send logs to work, bind a KV namespace as `LOGS` on the project, for
   preview and production both.

   Changing the numbers from away needs a database too, and **the owner says yes to that first, for each
   game**. Leave it out until then: the sliders still work. qc-kit's README, [Setting it up for a
   game](https://github.com/BDubDesigns/qc-kit#setting-it-up-for-a-game), has the steps.

   **Already connected to Git?** Keep the project. In its Settings → Build → Branch control, turn
   off automatic production deployments and set preview branches to None, or every push is deployed
   twice. Then set the two secrets and the variable as above.

   **Rather let Cloudflare build?** Leave the variable unset and connect the repo in Workers &
   Pages: build command `npm run build`, output directory `dist`, Node version from
   `.node-version`. Every push then counts toward the 500 builds.

4. Check it all runs:

   ```bash
   npx playwright install chromium   # once per machine, and after a Playwright update
   npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
   npm run test:e2e
   ```

5. Replace the demo (`src/data/demo.ts`, `src/core/state.ts`, `src/view/scene.ts`) with the game, and
   the demo's dial in `src/data/tuning.ts` with the numbers you'll want to feel out.

## Fill in

- [ ] Notion: make the game's pages (design, Progress & Current State, Build Plan with a page per
      milestone, the owner's checklist, Idea Inbox, Open Questions).
- [ ] Notion's Action items: add the game as an option under Project.
- [ ] `AGENTS.md`: replace every `<placeholder>` link with those pages, and the game's name.
- [ ] `README.md`: replace this file with the game's own.
- [ ] Cloudflare Pages: the production URL and preview URL pattern, and who builds (CI or
      Cloudflare), in `AGENTS.md`.
- [ ] If it uses assets: a `CREDITS.md` next to them, and the source packs' folder outside the
      repo.

## Commands

```bash
npm run dev            # local dev server
npm run typecheck      # tsc
npm run lint           # eslint (type-aware, strict)
npm run format         # prettier (format:check to check only)
npm test               # vitest unit tests
npm run build          # production build into dist/
npm run test:e2e       # playwright on a phone viewport (builds and serves dist/)
```
