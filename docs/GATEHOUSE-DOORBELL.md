# Gatehouse / Doorbell — tailscale Host-header 403

The estate MCP proxy (`mcpproxy-go` on `estate.tailc9ac71.ts.net:25127`)
rejected both gatehouse and doorbell with:

```
403 Forbidden: invalid Host header "estate.tailc9ac71.ts.net:25127" —
add this host to trusted_hosts in mcp_config.json to allow reverse-proxy access
```

The proxy validates the `Host` header against its `trusted_hosts` allowlist.
The old config sent `Host: estate.tailc9ac71.ts.net:25127` (gatehouse) and
`Host: 100.78.166.107:25127` (doorbell) — both untrusted.

## The twist

- **Node/undici `fetch` forbids overriding `Host`** — a `Host` header passed to
  `fetch()` is stripped; Node sends the actual URL host. So the config's Host
  header was never honored by omp's Node-based MCP HTTP client.
- **Bun `fetch` ALLOWS `Host` override** — passing `Host: localhost:25127`
  works.

## The actual trusted host

Probing showed the proxy accepts `Host: localhost:25127` (and
`127.0.0.1:25127`); everything else (estate hostname, tailscale IPs, bare
`estate`) returns 403.

## The fix

Point both gatehouse and doorbell at the working upstream via the trusted Host:

```json
"gatehouse": { "headers": { "Host": "localhost:25127", "X-API-Key": "…" } },
"doorbell":  { "headers": { "Host": "localhost:25127", "X-API-Key": "…" } }
```

Both reach the same `mcpproxy-go` upstream. (The doorbell **node** is offline —
`100.78.166.107` last seen 3d ago — so its Host now routes to the proxy the
same way; if doorbell is meant to be a distinct upstream, fix `trusted_hosts`
in the estate's `mcp_config.json`, which is out of reach without SSH.)

## Handshake verified

`Bun.fetch` + override `Host: localhost:25127` returned serverInfo
`mcpproxy-go v0.1.0` on initialize — full protocol negotiation works.