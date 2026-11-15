# TODO-VII.md — strawberrychips stream/audio (QA-approved)

## VII-1. mediaflow token format
- [ ] `src/utils/hls-token.ts` `encodeUpstreamToken` → colon-joined
      `base64url(`${base}:${user}:${apiPassword}`)` (current JSON-array → 403).
- [ ] `decodeUpstreamToken` reads the colon form.

## VII-2. route live streams through mediaflow-proxy
- [ ] Replace direct `xtreamLiveUrl` (→407) with
      `http://127.0.0.1:8888/{token}/live/{streamId}.m3u8`.
- [ ] Wire `resolveHlsStreamUrl`/`loadWithHls` so preflight + hls.js use proxy URL.

## VII-3. verify end-to-end
- [ ] Account 195.128.27.253:2095 (cabtxNjD), stream 8102: manifest 200 + segments
      play (colon token verified 302 earlier).

## VII-G. Gate
- [ ] Build passes (esbuild/tsc) + stream plays on Lenny.
- [ ] Commit.
