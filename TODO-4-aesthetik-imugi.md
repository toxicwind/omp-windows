# TODO-4.md — aesthetik · imugi · emergent

## 4-1. aesthetik fully-verbose logging  [DONE]
- [x] Per-request log (mint/render/error+stack) verified live on pc:25270.

## 4-2. aesthetik reactive-search core (design-approval)
- [ ] Multi-search fan-out before render (blackbird/trio/arxiv/websearch;
      quoted-triple seeds). No mermaid renderer needed.

## 4-3. imugi scaffold — finish GREEN
- [ ] tsc fixes: n1/n2 possibly-undefined; shared pkg name; index re-export.
- [ ] Land monorepo `pens/ranch/products/strawberrychips/`
      (mcp/{imugi,shared}/ + tools/).
- [ ] HARDEN fuzz gate (10k-seed) green.

## 4-4. fluxling query planner (emergent)
- [ ] `fluxling query` fan-out: arxiv-mcp (paper finder) + trio + blackbird +
      websearch-mcp → evidence → plan → transform.
