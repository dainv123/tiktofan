<!-- feature-kit -->
# Feature profile — Ước tính sửa nhà (thin web)

Greenfield SPA under `apps/uoc-tinh-sua-nha`. Not ClipBridge. Public browser page for FTHB HN/HCM.

## Parts

| scope | git root | stack | source dirs |
|-------|----------|-------|-------------|
| FE | `.` (tiktofan repo) | Vite 6 + React 19 + TypeScript | `apps/uoc-tinh-sua-nha/` |

- Default scope: FE
- FULL order: FE
- Project root is a git root: yes (`/agent/repos/tiktofan`)
- App cwd for checks: `apps/uoc-tinh-sua-nha`

## Tickets

- Folder: `apps/uoc-tinh-sua-nha/docs/features/<TICKET>/`
- Input file: `requirement.md`
- Kit output: same folder

## Rules to read

- `/agent/repos/tiktofan/.cursor/feature-kit/standards.md`
- `/agent/repos/tiktofan/.cursor/skills/frontend-app/SKILL.md`
- `/agent/repos/tiktofan/.cursor/skills/ui-craft/SKILL.md`
- Strategy (product lock): `/cursor/stores/bc-c717e2e4-3021-43cf-8474-98506e1bb184/docs/vietnam-repair-estimator-best-strategy.md`

## Checks

| scope | check | cwd | command | blocks on |
|-------|-------|-----|---------|-----------|
| FE | types | apps/uoc-tinh-sua-nha | `npx tsc --noEmit` | red |
| FE | test | apps/uoc-tinh-sua-nha | `npx vitest run` | red |
| FE | build | apps/uoc-tinh-sua-nha | `npx vite build --outDir $TMPDIR/feat-build` | red |

- Never run: package installs after first scaffold unless missing; deploys; git commit (parent only)
- Format a file you write: keep existing style; no whole-repo prettier --write .

## Tests

- FE: co-located `*.test.ts` next to pure modules (`src/engine/`)
- Rule: estimate engine and legal-flag rules get unit tests. UI smoke is optional until Playwright is added.
- Test layers: unit (vitest, always), build (vite, always). No e2e layer yet.

## UI

- Design system: none (greenfield). Tokens live in `src/styles/tokens.css`.
- i18n: Vietnamese only (product copy in `src/copy/vi.ts`). Locale: vi.
- Neighbor screens: none — first screens.
- Layout: responsive (mobile-first; desktop max-width ~720px reading column)
- Run the app: `npm run dev` (cwd apps/uoc-tinh-sua-nha) → `http://127.0.0.1:5173`

## API

- None. Estimate is client-side. No generated client.

## Backend

- None.

## Data & privacy

- Do not collect email, SĐT, CCCD, địa chỉ căn, tên. Photos off in this ticket (EXIF/GPS risk).
- Do not log form answers. Share URL may encode severity choices only — no PII.
- Legal items 24–25 never become money.

## Git

- Parent may commit this app folder. `/feature` subagents never commit or push.
