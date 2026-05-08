# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repo Purpose

A two-part workshop scaffold for practicing AI-assisted development:

1. **Root project** — a Node.js (ESM, Node ≥ 20) sandbox for practising Agent Skills. [src/skills/](src/skills/) holds small example modules (currently `echo`) with matching Jest specs.
2. **[frontend/](frontend/)** — a self-contained React 19 + TypeScript + Vite + Tailwind + shadcn/ui MVP for a vehicle management system. Backend is mocked entirely with MSW.

The two are independent npm packages with their own `package.json` and lint configs. They are not built together.

## Commands

### Root (skills sandbox)
```bash
npm run lint          # eslint .
npm run lint:fix
npm test              # node --experimental-vm-modules .../jest
npm run test:watch
npx jest path/to/file.test.js   # run a single test file (must use the experimental flag if it imports ESM)
```
Jest runs ESM via `--experimental-vm-modules`; do not remove that flag from the test scripts.

### Frontend
```bash
cd frontend
npm install
npm run dev           # vite, http://localhost:5173, MSW auto-starts
npm run build         # tsc -b && vite build  (no MSW, will hit real network)
npm run preview       # preview built bundle (no MSW)
npm run lint
```

### Pre-commit
[.husky/pre-commit](.husky/pre-commit) runs `npm run lint` and `npm test` from the **root** in parallel and prints both outputs. The frontend has its own lint command that is not wired into the hook.

## Architecture

### Agent Skills layout
Skills live in [.agents/skills/](.agents/skills/) as the single source of truth. Each skill is a directory containing a `SKILL.md` (frontmatter + prompt). Many AI-tool config dirs at the repo root ([.claude/](.claude/), [.codex/](.codex/), [.cursor/](.cursor/), [.factory/](.factory/), [.gemini/](.gemini/), [.opencode/](.opencode/), [.github/](.github/)) are **symlinks** pointing back into [.agents/](.agents/) — e.g. `.claude/skills -> ../.agents/skills`. When editing a skill, edit the file under `.agents/`; do not duplicate into the per-tool dirs. Verify with `ls -la .claude/` before editing.

Built-in skills (see root [README.md](README.md)): `git-smart-commit`, `git-pr-description`, `gen-test-cases`, `git-branch-name`, plus the `openspec-*` family.

### Frontend architecture
- **Auth model** — pure client-side, no real backend. [frontend/src/lib/auth.ts](frontend/src/lib/auth.ts) reads/writes `token` / `role` / `name` in `localStorage`. Login as `admin` (any non-empty password) gets full access; any other non-empty username becomes a regular `user`.
- **Route guards** — [frontend/src/routes/ProtectedRoute.tsx](frontend/src/routes/ProtectedRoute.tsx) gates everything behind a token; [frontend/src/routes/AdminRoute.tsx](frontend/src/routes/AdminRoute.tsx) wraps admin-only routes (currently `/employees`). The route tree is composed in [frontend/src/App.tsx](frontend/src/App.tsx).
- **API layer** — domain modules in [frontend/src/api/](frontend/src/api/) call paths like `/api/...` via the [frontend/src/api/client.ts](frontend/src/api/client.ts) wrapper, which auto-attaches `Authorization: Bearer <token>` from `localStorage` and throws `ApiError` on non-2xx responses.
- **Mock backend** — MSW handlers in [frontend/src/mocks/](frontend/src/mocks/) (split per domain: `handlers.auth.ts`, `handlers.vehicles.ts`, …) read/write the in-memory store [frontend/src/mocks/db.ts](frontend/src/mocks/db.ts). Worker is registered in [frontend/public/mockServiceWorker.js](frontend/public/mockServiceWorker.js) and started conditionally in [frontend/src/main.tsx](frontend/src/main.tsx) — **only when `import.meta.env.DEV === true`**. `build` and `preview` will not have a backend; network errors there are expected.
- **Path alias** — `@/*` maps to `frontend/src/*` (configured in both [frontend/vite.config.ts](frontend/vite.config.ts) and `tsconfig.app.json`). Use `@/...` for cross-directory imports.
- **UI** — Tailwind v3 + shadcn/ui (components under [frontend/src/components/ui/](frontend/src/components/ui/)). Toasts via `sonner`, charts via `recharts` through shadcn's `chart` wrapper.

### OpenSpec
[openspec/](openspec/) holds spec-driven change docs (`changes/`) and finalized capability specs (`specs/`). Workflow is driven by the `openspec-*` skills (`explore`, `propose`, `apply-change`, `archive-change`); use them rather than editing files in `openspec/` by hand. Frontend features (`auth`, `dashboard`, `vehicle-management`, `employee-management`, `mock-api`) each have a corresponding spec under `openspec/specs/`.

## Conventions

- **Commits** — Conventional Commits, subject in **Traditional Chinese**, ≤ 50 chars, no trailing period, verb-first (新增/調整/修正/移除/重構). The `git-smart-commit` skill encodes the full grouping rules.
- **ESLint (root)** — `no-var`, `prefer-const`, `eqeqeq`, `no-console` (warn), `no-unused-vars`. The root config ignores `frontend/**`, `**/node_modules/**`, `**/dist/**`, and `coverage/`; the frontend has its own lint pipeline.
