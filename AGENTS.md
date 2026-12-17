# AGENTS.md

## Commands

- Package manager is **Bun** (`bun@1.3.10`); Node 22+ required. Use `bun install`, not npm/yarn.
- `bun run lint` — ESLint (root). `bun run fix` — Biome format/write.
- Root unit test: `lib/interview-memory.test.ts` (not wired to a root script; run with `bun test lib/interview-memory.test.ts`).
- Typecheck Electron code: `bun run build:electron` (runs `tsc -p tsconfig.electron.json`).
- Dev app: `bun run electron:dev` (builds electron, starts Next dev on PORT=3000, waits for it, then launches Electron).
- Production package: `bun run electron:build` (must run in this order internally: `build:electron` → `next build` → `scripts/apply-app-constants.js` → `electron-builder`). `clean` removes `.next out dist electron/*.js`.

## Architecture

Single package: a Next.js 16 static-export UI (`output: "export"`, relative `assetPrefix: "./"` for Electron file:// loading) wrapped in an Electron desktop shell (macOS + Windows).

- **No backend, no sign-in.** `lib/ric-fetch.ts` answers every `/api/*` call locally via `lib/local-backend.ts` (notes and interview context in localStorage).
- **Auto-update is disabled** (`AUTO_UPDATE_ENABLED` in `electron/updater.ts`, `build.publish: null` in `package.json`).
- AI and speech-to-text calls go directly from the Electron main process to the user's own provider (BYOK, `electron/ipc/byok-*.ts`).

Key wiring:
- **Electron sources are TypeScript** in `electron/*.ts`; the compiled `*.js` files next to them are gitignored build artifacts. Always edit `.ts`, never `.js`.
- **CSP has a single source of truth**: `lib/csp.mjs` (plain JS so both TS and Electron can import). `lib/csp.ts` and `electron/security/csp.ts` re-import from it — edit `lib/csp.mjs` only.
- `scripts/apply-app-constants.js` reads `APP_DISPLAY_NAME` from `lib/constant.ts` and rewrites `productName` / macOS permission strings in `package.json`. Change display name in `lib/constant.ts`, not `package.json`.
- Adding a new host the renderer talks to directly requires updating `lib/csp.mjs` (dev + prod).

## Env & secrets

- `.env` holds optional public client config (`NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`, `NEXT_PUBLIC_POSTHOG_HOST`; see `.env.example`). Never commit real values.

## CI

`.github/workflows/ci.yml` runs lint, typecheck, unit tests and the Next build on pushes to `main` and on pull requests. There is no release workflow.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
