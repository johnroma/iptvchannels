---
name: iptvchannels-maintenance
description: Maintain the iptvchannels repo (johnroma/iptvchannels) per its repository-owned rules — verified dependency maintenance (pnpm verify:maintenance), the SemVer-on-every-merge hard rule, and running-release provenance including the Vercel-vs-local distinction. Use for any work in that repo, especially dependency upgrades, repair patches, and verification runs.
---

# IPTVChannels Maintenance

Applies to work in `/home/john/projects/iptvchannels.workspace/iptvchannels` (GitHub `johnroma/iptvchannels`, TanStack Start + Vite + Drizzle + Nitro, `packages/ui` workspace package). The repo owns durable guidance in `AGENTS.md` and `docs/dependency-maintenance.md`; this skill is the distilled operational version. **If this skill and the repo files conflict, the repo files win — update this skill to match.**

## Verified dependency maintenance

- Run `pnpm verify:maintenance` (the repo's maintenance verification script) from an isolated sibling worktree. It uses the pinned pnpm 10.33.0, a clean environment, a frozen strict-peer install, all unit regressions, zero-warning ESLint, both TypeScript projects, and a node-server build whose output stays inside the checkout.
- Never use dev hooks, real dotenv files, database/Kodi operations, or shared `srv/` as a dependency-verification shortcut.
- Use npm-check-updates for the root and `packages/ui/package.json`. Keep affected release versions and the owning lockfile in sync.
- John's no-PR exception covers *tested* dependency maintenance and necessary narrow compatibility repairs — not general production-restart or deployment permission. Preserve legitimate owned guidance files.

## Hard rule: SemVer on every merge to main

- Do not merge into `main` unless the same PR bumps `version` in the applicable app/release `package.json`. Patch = fixes and maintenance (including docs, tests, CI, internal changes); minor = backward-compatible features; major = breaking changes.
- Use the latest remote `main` as the baseline; recalculate if it advances. Keep affected lockfile metadata in sync; do not bump unrelated packages or runtime copies. No applicable manifest = no bump needed.
- If a separate release PR or post-merge workflow conflicts, stop the merge and reconcile with John. Don't bypass checks or bump twice. A bump authorizes no tagging, publishing, or deployment.
- Full workspace policy: `/home/john/projects/STRUCTURE.md`.

## Compatibility constraints (see `references/dependency-maintenance.md`)

- TypeScript 6.0.3 is the highest currently supported stable release in the typescript-eslint 8.73 peer range; raw latest TS7 is not compatible. Re-evaluate the parser's actual peer range on every maintenance run.
- The existing Nitro 3 beta is deliberately retained; revisit when a stable supported release or an evidence-backed required migration is available. Never override conflicting peers or weaken build/release-age security policy.
- Keep pnpm 10.33.0; package-manager updates are a separate toolchain decision.
- Vite 8 resolves TypeScript paths through `resolve.tsconfigPaths: true`; the old vite-tsconfig-paths/tsconfck chain and deprecated `baseUrl` are retired. Current TanStack server functions use `.validator()`, not the removed inputValidator chain.
- For native-bundler anomalies, check the native binding resolved from the bundler's actual entry point, not an unrelated parent-visible package; check a clean frozen install before blaming a Vite release or downgrading it.

## Vercel and local production are distinct

- A push to authoritative `main` **is production-deploying** through the existing Vercel Git integration. `vercel.json` builds with `NITRO_PRESET=vercel`; validate that preset in isolation *as well as* the local node-server build. Obtain applicable production-deployment authorization before landing, and verify the exact commit's Vercel deployment/check status afterward. Do not disable Vercel settings or claim a local build proves the cloud deployment succeeded.
- The VM service serves a separate wrapper `srv/` runtime: `iptvchannels.service` (port 3100, `EnvironmentFile=.../env-profiles/prod.env`, `Requires=palladium.service`), executing `srv/.output/server/index.mjs`. Updating source or a Vercel deployment does **not** update that local runtime; do not restart/rebuild it without its own authorization, and preserve its actual provenance and timestamps.

## Running release provenance

- The running version must be built from the released revision of authoritative remote `main` — never from dirty source or local-only commits — with provenance verified against the declared release.
- Deployment (Vercel deploy, local service rebuild/restart) requires **separate John authorization**. This skill never deploys; source merges leave the runtime intentionally pending until that authorization exists.
- The read-only `daily-project-production-convergence` cron (09:00) verifies main state, artifact provenance, and SemVer version vectors for this repo (production authority `johnroma/iptvchannels`; `sodium-elon` has write). A healthy audit is verification, not deployment permission.

## Skill sync

This skill is installed into skillshare from `github.com/johnroma/iptvchannels/skills/iptvchannels-maintenance` (commit-pinned). After repo changes, refresh with `skillshare install -u github.com/johnroma/iptvchannels/skills/iptvchannels-maintenance` (or `skillshare update`) so every synced target tracks main.
