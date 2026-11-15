# TODO-IX.md — aesthetik reactive core + imugi

## IX-1. aesthetik reactive-search core
- [ ] Pre-render multi-search fan-out: seed quoted-triple queries
      (`"a" "b" "c"`) from input; fan out to blackbird/trio/arxiv/websearch;
      include hits as context in the mint payload.
- [ ] Keep Lua skin as final renderer; no mermaid renderer.
- [ ] Verify with a test mint that includes search hits in the log.

## IX-2. imugi GREEN finish
- [ ] tsc: n1/n2 possibly-undefined; `@strawberrychips-mcp/shared` valid name;
      index re-export dedupe.
- [ ] Run `bun test` (17) + `bun x tsc --noEmit` → 0.

## IX-3. land `strawberrychips/` monorepo
- [ ] Ship to `pens/ranch/products/strawberrychips/` with
      `mcp/{imugi,shared}/` + `tools/` + `targets/`.
- [ ] Own git; commit; run gates from root.
