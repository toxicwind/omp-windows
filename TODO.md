# TODO.md — master collect (agent-maintained; update on every accept/complete)

Rule: every approved fix is collected here immediately; statuses kept current.

## Approved fixes (waiting to be applied / in progress)

### 1. Stream/audio bug — strawberrychips-iptv-player (QA proven, APPROVED)
- [ ] Rewrite `src/utils/hls-token.ts` `encodeUpstreamToken` to the mediaflow
      **colon-joined** token: `base64url(`${base}:${user}:${apiPassword}`)`
      (current JSON-array form is wrong → 403 "Invalid API password").
- [ ] Route live streams through the mediaflow-proxy (`http://127.0.0.1:8888/{token}/live/{streamId}.m3u8`)
      instead of the direct upstream `{portal}/live/...` (which returns 407).
- [ ] Verify with the live account (`195.128.27.253:2095`, cabtxNjD, stream 8102):
      manifest 200 + segments play.
- Evidence: direct=407; mfp token-json=403; mfp colon=mfp token=302. All live-probed.

### 2. tau crash — `undefined is not an object (evaluating 'spec.write')` (IN PROGRESS)
- [ ] Locate the non-optional `spec.write.x` access in
      `pens/olympus/products/tau/packages/coding-agent/src/internal-urls/`.
- [ ] Fix (optional-chain or guard), typecheck + tests, commit.
- Note: router.ts fileWritable/writeTier are safe; url-filesystem #open uses
      `spec.write?.scope`. Crash must be elsewhere.

### 3. tau recent-bug survey (V) — collect all failed recent tau bugs
- [ ] Enumerate recent failures (tests, crash logs, session tails) in tau.
- [ ] Rank + fix next.

### 4. Monorepo map (Research)
- [ ] Inventory all 59 packages (+ engine/ohmy-pi/connector/mercury3).
- [ ] Estate MCPs mountable (trio, fluxling, arxiv, websearch, aesthetik, imugi).
- [ ] Bin-detection patterns (codex = remote WS/SSE; local bins = resolveCommand, isAvailable).
- [ ] One doc.

### 5. imugi scaffold — finish GREEN (was mid-fix)
- [ ] tsc: n1/n2 possibly-undefined; shared pkg name; source-span re-export.
- [ ] Land monorepo `pens/ranch/products/strawberrychips/` (mcp/{imugi,shared}/+tools/).

## Emergent (parked, needs design-approval)
- fluxling query planner (fan-out: arxiv-mcp + trio + blackbird + websearch; quoted-triple seeds).
- aesthetik reactive-search core (multi-search before render) — design first.
