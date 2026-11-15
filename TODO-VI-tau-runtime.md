# TODO-VI.md — tau runtime/behavior gate

## VI-1. full agent+session suites
- [ ] `packages/agent`: `bun test --parallel` → 0 fail.
- [ ] `packages/coding-agent`: full suites → 0 fail.
- [ ] Re-run `queued-message-preparation` + `withdraw-undelivered` in the full run.

## VI-2. ai/catalog/tui/utils/wire suites
- [ ] `packages/ai`, `packages/catalog`, `packages/tui`, `packages/utils`,
      `packages/wire` each `bun test` → 0 fail.

## VI-3. no-skip audit
- [ ] Grep for `skip`/`todo`/`xfail`; every skipped test either has a ticket or
      is un-skipped/fixed.
- [ ] Re-run the full suite once more after V's gate; record counts.

## VI-G. Gate
- [ ] Full `bun test` across tau packages → 0 failures.
- [ ] Commit any test-only fixes.
