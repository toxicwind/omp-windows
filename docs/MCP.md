# MCP servers (whole machine)

Everything wired into `~/.omp/agent/mcp.json` (keys redacted in
`config/omp/mcp.json` here). Also what `gatehouse`/`doorbell` are.

| name     | transport | purpose | doc |
|----------|-----------|---------|-----|
| gatehouse | http → estate:25127 | estate MCP proxy (mcpproxy-go) | [GATEHOUSE-DOORBELL](GATEHOUSE-DOORBELL.md) |
| doorbell  | http → estate:25127 | same upstream, via trusted Host | [GATEHOUSE-DOORBELL](GATEHOUSE-DOORBELL.md) |
| ableton   | stdio (Go exe) | Ableton Live control, 104 tools | [ableton-recon](https://github.com/toxicwind/ableton-recon) (docs/ABLETON_MCP.md) |
| desktop   | stdio (python launcher) | Windows desktop (mouse/key/window) | [DESKTOP-MCP](DESKTOP-MCP.md) |

## Registration shape

All four live in one file. stdio servers use `type: "stdio"` + `command`
(+ `args`, `env`). http servers use `type: "http"` + `url` + `headers`.

`gatehouse`/`doorbell` both point at `https://estate.tailc9ac71.ts.net:25127/mcp`
but MUST send `Host: localhost:25127` (the proxy's trusted host). See the
[Host-header 403 fix](GATEHOUSE-DOORBELL.md) — Bun fetch allows Host override,
Node does not.

`desktop` and `ableton` are local stdio servers; `desktop` needs the banner
suppressed (see [DESKTOP-MCP](DESKTOP-MCP.md)), `ableton` needs no args.

## Adding a new server

1. Wire into `~/.omp/agent/mcp.json` (respect the transport shape above).
2. Copy the canonical entry into `config/omp/mcp.json` here (redact keys).
3. Mirror the oddity into a doc module (banner, Host fix, gating, …).
4. Add a row to the table above + a node in [docs/README](README.md).