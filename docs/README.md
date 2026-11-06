# Docs index (modular + deeplinked)

Each doc is a self-contained module with explicit links to its dependencies.
Follow the spine, not `find . -name '*.md'`.

## Spine (start here)

1. **[README](../README.md)** — the whole-machine map, tools, MCP servers.
2. **[TOOLING.md](TOOLING.md)** — every binary + who owns it (ffs, estatessh,
   ast-grep/sg, hashline, uv, desktop-mcp, Ableton MCP).
3. **[AUTOSHIMS.md](AUTOSHIMS.md)** — why `.cmd` shims exist + the generator.
4. **[GITBASH-BOOTSTRAP.md](GITBASH-BOOTSTRAP.md)** — how omp runs bash, how
   the toolkit loads, `PI_SHELL_PREFIX`.

## Config modules (hard-won fixes)

5. **[MCP.md](MCP.md)** — all MCP servers + transports.
   - **[GATEHOUSE-DOORBELL.md](GATEHOUSE-DOORBELL.md)** ← tailscale Host 403.
   - **[DESKTOP-MCP.md](DESKTOP-MCP.md)** ← banner suppression + gates.
   - **Ableton MCP** → [ableton-recon](https://github.com/toxicwind/ableton-recon) (not here).
6. **[NIM-PROVIDER.md](NIM-PROVIDER.md)** ← nim → omp provider, real context.
7. **[TOOL-BANS.md](TOOL-BANS.md)** ← head/tail/grep interceptor.
8. **[HEADLESS.md](HEADLESS.md)** ← every command non-interactive.

## Ops

9. **[ESTATESSH.md](ESTATESSH.md)** ← estate SSH + kryptos.

## Cross-reference graph

```
AUTOSHIMS ──► GITBASH-BOOTSTRAP (PATH loading)
   ▲
   └── ESTATESSH (its .cmd is autoshimed)

GITBASH-BOOTSTRAP ──► TOOL-BANS (config.yml) ──► HEADLESS
                   └─► NIM-PROVIDER (config.yml models)
                   └─► MCP (config.yml + mcp.json)

MCP ──► GATEHOUSE-DOORBELL (Host fix)
     └► DESKTOP-MCP (banner, launcher)
     └► Ableton → ableton-recon (external repo, 104 tools)

ESTATESSH ──► NIM-PROVIDER (kryptos/keys lived on estate)
```

Nothing here is monolithic; each module answers one question and links out.
Copy the whole `docs/` + `config/` + `scripts/` + `tools/` to a fresh box and
you have a reproducible machine.