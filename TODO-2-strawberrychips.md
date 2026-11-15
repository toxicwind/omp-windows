# TODO-2.md — strawberrychips stream/audio (QA proven, APPROVED)

## 2-1. Fix mediaflow token format (encodeUpstreamToken)  [APPROVED]
- [ ] Rewrite `src/utils/hls-token.ts` `encodeUpstreamToken` to the **colon-joined**
      form: `base64url(`${base}:${user}:${apiPassword}`)`.
- [ ] `decodeUpstreamToken` reads the same colon form.
- Current (wrong): `base64url(JSON.stringify([base,user,pass]))` → 403 "Invalid API password".

## 2-2. Route live streams through mediaflow-proxy
- [ ] Replace direct `xtreamLiveUrl(...)` (→ 407) with
      `http://127.0.0.1:8888/{token}/live/{streamId}.m3u8`.
- [ ] Wire into `player-pipeline.ts` `resolveHlsStreamUrl` so the preflight and
      hls.js use the proxy URL.

## 2-3. Verify end-to-end
- [ ] Live account `195.128.27.253:2095` cabtxNjD, stream 8102:
      manifest 200 + segments play (probed: colon token → 302 works).
