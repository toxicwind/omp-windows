# TODO-INDEX.md — phases V–X (hyper-meta, no-minimal)

Approved in full. Execute in order, no skipping, no waiting.

- **V — tau typecheck gate**: clear the 60 catalog/ai errors (dialect .md
  registration, compat/resolve, models.ts, provider drift, FileLock.isHeld,
  SessionAffinity) → `check:types` exit 0.
- **VI — tau runtime/behavior gate**: full test suites across all tau packages
  (agent, ai, catalog, coding-agent, tui, utils, wire); fix every failure; zero
  skip/xfail regressions. Then re-verify the 1-1 crash fix under the full suite.
- **VII — strawberrychips stream/audio fix** (QA-approved): mediaflow colon-token
  + route live streams through :8888; verify stream 8102 plays.
- **VIII — omp-windows**: inception env / (done) + mount estate MCPs into omp
  (trio, fluxling, arxiv, websearch, aesthetik, imugi) + monorepo map doc.
- **IX — aesthetik reactive core + imugi GREEN**: reactive multi-search fan-out
  before render; finish imugi tsc fixes; land `strawberrychips/` monorepo on
  estate (mcp/imugi, mcp/shared, tools).
- **X — fluxling query planner**: `fluxling query` fan-out (arxiv-mcp + trio +
  blackbird + websearch) → evidence → plan → transform; wire via gateway; skill.

Each phase gets its own numbered TODO file with itemized tasks. No phase is
"done" until its gate proves green.
