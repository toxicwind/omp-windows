# TODO-3.md — omp-windows

## 3-1. inception provider key  [DONE]
- [x] `INCEPTION_API_KEY` added to `~/.secrets` (works: `/v1/models` 200,
      auth resolves via omp loadHomeSecrets). models.yml inline key is the source.

## 3-2. stencil (Stencil Labs / vibemon) — no action needed
- Verified healthy: `@stencil-hq/vibemon` used by ohmy-pi metaharness
  (tb/vmon.ts, tb/cli.ts). OAuth credential = stencil.so login (console thing).

## 3-3. monorepo map (research)
- [ ] Inventory all 59 packages (engine/ohmy-pi/connector/mercury3).
- [ ] Estate MCPs mountable: trio, fluxling, arxiv-mcp, websearch-mcp,
      aesthetik, imugi.
- [ ] Bin-detection patterns: codex = remote WS/SSE (no binary); local bins =
      resolveCommand (lsp/config), resolveCommandConfig (!cmd in model-registry),
      pythonBackend.isAvailable (eval.ts).
