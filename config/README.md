# config/

Canonical, portable copies of the machine's configuration. Keys are redacted
(the live values live in `~/.omp/agent/`, the estate's kryptos, or
`~/.secrets`).

## `omp/`

Mirror of `~/.omp/agent/` control files for omp.

| file | source | notes |
|------|--------|-------|
| `config.yml` | `~/.omp/agent/config.yml` | shell, modelRoles, bash bans, bashInterceptor, nim provider — keys redacted |
| `mcp.json`   | `~/.omp/agent/mcp.json` | MCP servers (gatehouse/doorbell/ableton/desktop) — keys redacted |

Hard-won config facts to keep intact:
- **bash** `stripTrailingHeadTail: true` + `bashInterceptor` bans (see
  [docs/TOOL-BANS.md](../docs/TOOL-BANS.md)).
- **models.providers.nim** → the nim-omnibus local NIM endpoint (see
  [docs/NIM-PROVIDER.md](../docs/NIM-PROVIDER.md)).
- **mcp gatehouse/doorbell** must send `Host: localhost:25127` (see
  [docs/GATEHOUSE-DOORBELL.md](../docs/GATEHOUSE-DOORBELL.md)).

## `ssh/`

`~/.ssh/config` — the `estate` alias (root@100.72.199.93, ed25519 key),
plus the pre-existing `pc` / `awrawr-pc` / `yote` / `pc-ts` entries.
See [docs/ESTATESSH.md](../docs/ESTATESSH.md).

## `omp-home/`

A fuller mirror of `~/.omp/` that preserves the rest of the layout
(`agent/`, `bashrc.d/`) with the heavy/sensitive runtime data gitignored.
See [`omp-home/README.md`](../omp-home/README.md).