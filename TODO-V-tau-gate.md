# TODO-V.md — tau typecheck gate (60 errors -> 0)

## V-1. dialect `.md` registration reconcile
- [ ] `types/assets/index.d.ts` declares `*.md` (exists; mtime Nov14 00:51).
      Per-package `check:types` still says `Cannot find module './hermes.md'`.
      Reconcile typeRoots/composite so `ai`, `catalog`, `coding-agent` all
      resolve the ambient. Likely fix: ensure each package tsconfig picks up
      `../../types/assets` or the root typeRoots is honored from package dirs.
- [ ] Re-run `catalog check:types` → hermes/inception/kimi/minimax/qwen3/xml
      errors gone.

## V-2. `src/compat/resolve.ts` (18 errors)
- [ ] Inspect and fix the 18 TS errors (model-type drift).
- [ ] Confirm no behavioral change to resolve semantics.

## V-3. `src/models.ts` (6 errors) + model-manager/model-thinking
- [ ] Fix `ModelPricingStatus` export, `factoryDroidCredits`/`factoryDroidCreditCards`
      keys, `input` array typing, `{}` missing iterator, `unverified` on ThinkingConfig.

## V-4. provider type drift
- [ ] `transform-messages.ts`, `openai-codex-responses.ts`, `openai-responses.ts`,
      `cursor.ts`, `google-gemini-cli.ts`, `gitlab-duo-workflow.ts`, `glyph-codec.ts`.
- [ ] Type errors in each cleared.

## V-5. utils/auth surfaces
- [ ] `FileLock.isHeld` missing → add to FileLock type/impl.
- [ ] `SessionAffinity` missing restrict/unrestrict/permits → add to SessionsApi.

## V-G. Gate
- [ ] `cd packages/catalog && bun run check:types` → error count 0.
- [ ] `cd packages/ai && bun run check:types` → 0.
- [ ] `cd packages/coding-agent && bun run check:types` → 0.
- [ ] `cd packages/agent && bun run check:types` → 0.
- [ ] Commit when green.
