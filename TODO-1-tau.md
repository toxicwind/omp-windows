# TODO-1.md — tau fixes

## 1-1. tau crash: `withdrawUndeliveredQueuedMessages is not a function`  [DONE]
- [x] Implemented `Agent.withdrawUndeliveredQueuedMessages()` in agent.ts
      (returns claimed in-flight steering+followUp; non-consuming of pending queues).
- [x] Unit test `test/withdraw-undelivered.test.ts` added; 21/21 queued-prep
      tests still pass; no new type errors.
- [x] Committed e680f1ede3.

## 1-2. tau recent-bug survey (V) — collected  [IN PROGRESS]
Known failures / regressions observed today:
1. **`withdrawUndeliveredQueuedMessages` missing → TypeError** (FIXED above).
2. **catalog/ai typecheck: 60 errors**, top clusters:
   - `../ai/src/dialect/*.ts: Cannot find module './hermes.md'` (and inception/
     kimi/minimax/qwen3/xml) — even though `types/assets/index.d.ts` declares
     `*.md` (dir mtime Nov 14 00:51 = just recreated). Likely typeRoots /
     composite / per-package tsconfig drift.
   - `src/compat/resolve.ts` (18 errors), `src/models.ts` (6) — model-type
     shape drift (ModelPricingStatus, factoryDroidCredits, input array).
   - `../ai/src/providers/transform-messages.ts`, `openai-codex-responses.ts`,
     `openai-responses.ts`, `cursor.ts`, `google-gemini-cli.ts`, `gitlab-duo..`
     — provider type drift.
   - `../utils/src/file-lock.ts` — `FileLock.isHeld` missing.
   - `../ai/src/auth-storage.ts` — `SessionAffinity` missing restrict/unrestrict/permits.
3. **Prior fix-commits mapping (context)**: 5543378e59 web-search exports;
   16f79e15bc 5 dangling session methods; d1dd5411 browser/routing/spec; 
   13a1fedcd2 + 823c980028 gate 157→0 (BodyInit shadow).

## 1-3. Next (per V)
- [ ] Reconcile `types/assets/index.d.ts` registration with the check:types
      invocation (per-package typeRoots) to clear the dialect .md errors.
- [ ] Fix `compat/resolve.ts` + `models.ts` type drift (18+6).
- [ ] Fix `FileLock.isHeld`, `SessionAffinity` surface, provider-type drift.
- [ ] Re-run `check:types` gate → 0.
