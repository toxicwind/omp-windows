# TODO-VIII.md — omp-windows

## VIII-1. inception env (mostly done)
- [x] `INCEPTION_API_KEY` → `~/.secrets`; verified `/v1/models` 200.
- [ ] Confirm model-role `inception/mercury-3` resolves in a real omp session
      (not just env probe).

## VIII-2. mount estate MCPs into omp
- [ ] Add to `config/omp/config.yml` mcp servers (or agent mcp.json):
      trio, fluxling, arxiv-mcp-vendored, websearch-mcp, aesthetik, imugi.
- [ ] Verify each mounts + lists tools via gateway/thresher.

## VIII-3. monorepo map doc
- [ ] Inventory all 59 package.json files (engine/ohmy-pi/connector/mercury3).
- [ ] Document which packages the running agent actually imports.
- [ ] Document bin-detection patterns (codex = remote WS/SSE; local = resolveCommand,
      resolveCommandConfig, isAvailable) and where they live.
